/* The private status board.

   Nothing here can open the board: no password, no digest of one. The board is
   AES-GCM ciphertext in status.payload.js, and the key is derived from the
   STATUS_PAYLOAD_KEY Pages secret together with the username and password the
   visitor types. A correct pair decrypts it; anything else fails the
   authentication tag and gets a 401. With the secret missing the function
   refuses to serve at all, so a deployment that forgets it fails closed. */

import sealed from './status.payload.js';

const HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, no-cache, must-revalidate, private',
  'x-robots-tag': 'noindex, nofollow'
};

function deny(status, body) {
  return new Response(JSON.stringify(body), { status: status, headers: HEADERS });
}

function b64ToBytes(text) {
  const bin = atob(String(text));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

const encoder = new TextEncoder();
let opened = null;

async function unlock(secret, credential) {
  if (opened) return opened;
  const material = encoder.encode(secret + credential);
  const base = await crypto.subtle.importKey('raw', material, 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64ToBytes(sealed.salt), iterations: sealed.iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(sealed.iv) }, key, b64ToBytes(sealed.ct));
  opened = new TextDecoder().decode(plain);
  return opened;
}

export async function onRequestPost(context) {
  const request = context.request;
  const secret = context.env && context.env.STATUS_PAYLOAD_KEY;
  if (!secret || !sealed || !sealed.ct) return deny(503, { error: 'unavailable' });

  let body = null;
  try { body = await request.json(); } catch (e) { return deny(400, { error: 'bad_request' }); }
  const user = String((body && body.user) || '').trim().toLowerCase();
  const pass = String((body && body.pass) || '');
  if (!user || !pass) return deny(400, { error: 'missing' });

  try {
    const board = await unlock(secret, user + ':' + pass);
    return new Response(board, { status: 200, headers: HEADERS });
  } catch (e) {
    // a wrong pair fails the tag; hold the answer a moment so guesses crawl
    await new Promise((resolve) => setTimeout(resolve, 400));
    return deny(401, { error: 'denied' });
  }
}

export function onRequestGet() {
  return deny(401, { error: 'locked' });
}
