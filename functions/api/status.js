/* The private status board.

   Nothing here can open the board: no password, no digest of one. The board is
   AES-GCM ciphertext in status.payload.js, and the key is derived from the
   STATUS_PAYLOAD_KEY Pages secret together with the username and password the
   visitor types. A correct pair decrypts it; anything else fails the
   authentication tag and gets a 401. With the secret missing the function
   refuses to serve at all, so a deployment that forgets it fails closed.

   Guessing is throttled per client: three wrong pairs lock that client out for
   a minute, and every further wrong pair doubles the wait up to fifteen
   minutes. The counter lives in the colo's cache (and in memory as a fallback),
   so a locked client gets a 429 before any key derivation happens. */

import sealed from './status.payload.js';

const HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, no-cache, must-revalidate, private',
  'x-robots-tag': 'noindex, nofollow'
};

const FREE_TRIES = 3;          // wrong pairs allowed before the first lockout
const FIRST_WAIT_MS = 60 * 1000;
const MAX_WAIT_MS = 15 * 60 * 1000;
const FAIL_DELAY_MS = 400;

function deny(status, body, extra) {
  return new Response(JSON.stringify(body), { status: status, headers: { ...HEADERS, ...(extra || {}) } });
}

function b64ToBytes(text) {
  const bin = atob(String(text));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

const encoder = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

/* The plaintext is cached for the one credential that opened it, keyed by a
   fingerprint of that credential, so a different password can never be served
   the cached board. */
let openedFor = null;
let opened = null;

async function unlock(secret, credential) {
  const fp = hex(await crypto.subtle.digest('SHA-256', encoder.encode(credential)));
  if (opened && openedFor === fp) return opened;
  const material = encoder.encode(secret + credential);
  const base = await crypto.subtle.importKey('raw', material, 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64ToBytes(sealed.salt), iterations: sealed.iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(sealed.iv) }, key, b64ToBytes(sealed.ct));
  const text = new TextDecoder().decode(plain);
  openedFor = fp;
  opened = text;
  return text;
}


/* ------------------------------- lockout store ------------------------------ */

const memory = new Map();   // fallback, and the fast path inside one isolate

function clientKey(request) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
  return ip.split(',')[0].trim();
}

function cacheRequest(host, id) {
  return new Request('https://' + host + '/__status_lock/' + encodeURIComponent(id));
}

async function readState(host, id) {
  const mem = memory.get(id);
  if (mem && mem.until > Date.now()) return mem;
  try {
    const hit = await caches.default.match(cacheRequest(host, id));
    if (hit) {
      const data = await hit.json();
      if (data && typeof data.until === 'number') {
        memory.set(id, data);
        return data;
      }
    }
  } catch (e) { /* cache unavailable: memory only */ }
  return mem || null;
}

async function writeState(host, id, state) {
  memory.set(id, state);
  try {
    const ttl = Math.max(60, Math.ceil((state.until - Date.now()) / 1000));
    await caches.default.put(cacheRequest(host, id), new Response(JSON.stringify(state), {
      headers: { 'content-type': 'application/json', 'cache-control': 'max-age=' + ttl }
    }));
    return 'cache';
  } catch (e) {
    return 'memory';
  }
}

async function clearState(host, id) {
  memory.delete(id);
  try { await caches.default.delete(cacheRequest(host, id)); } catch (e) { /* ignore */ }
}

/* ------------------------------- the endpoint ------------------------------ */

export async function onRequestPost(context) {
  const request = context.request;
  const secret = context.env && context.env.STATUS_PAYLOAD_KEY;
  if (!secret || !sealed || !sealed.ct) return deny(503, { error: 'unavailable' });

  const host = new URL(request.url).hostname;
  const id = clientKey(request);
  const state = await readState(host, id);
  const now = Date.now();
  if (state && state.until > now) {
    const wait = Math.ceil((state.until - now) / 1000);
    return deny(429, { error: 'throttled', retry_after: wait }, {
      'retry-after': String(wait),
      'x-lock-store': state.store || 'memory'
    });
  }

  let body = null;
  try { body = await request.json(); } catch (e) { return deny(400, { error: 'bad_request' }); }
  const user = String((body && body.user) || '').trim().toLowerCase();
  const pass = String((body && body.pass) || '');
  if (!user || !pass) return deny(400, { error: 'missing' });

  try {
    const board = await unlock(secret, user + ':' + pass);
    if (state) await clearState(host, id);
    /* No cookie and no session: the answer is the board, once. Every reload
       starts locked again, which is what he asked for. */
    return new Response(board, { status: 200, headers: HEADERS });
  } catch (e) {
    const fails = ((state && state.fails) || 0) + 1;
    let until = 0;
    if (fails >= FREE_TRIES) {
      const wait = Math.min(FIRST_WAIT_MS * Math.pow(2, fails - FREE_TRIES), MAX_WAIT_MS);
      until = Date.now() + wait;
    }
    const store = await writeState(host, id, { fails: fails, until: until });
    // a wrong pair fails the tag; hold the answer a moment so guesses crawl
    await new Promise((resolve) => setTimeout(resolve, FAIL_DELAY_MS));
    if (until > Date.now()) {
      const wait = Math.ceil((until - Date.now()) / 1000);
      return deny(429, { error: 'throttled', retry_after: wait }, {
        'retry-after': String(wait),
        'x-lock-store': store
      });
    }
    return deny(401, { error: 'denied', tries_left: FREE_TRIES - fails }, { 'x-lock-store': store });
  }
}

/* There is no session to check: the board opens only inside the request that
   carries the right password, and a reload asks again. */
export function onRequestGet() {
  return deny(401, { error: 'locked' });
}

export function onRequestDelete() {
  return deny(401, { error: 'locked' });
}
