/* The private status board.

   Nothing in this repository can open the board. The login is checked against a
   PBKDF2 hash that lives in the STATUS_HASH Pages secret, and the board itself
   is sealed in status.payload.js with AES-GCM under the STATUS_PAYLOAD_KEY
   secret. If either secret is missing this function serves nothing, so a
   deployment that forgets them fails closed instead of opening up. */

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

function equalBytes(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function derive(secretText, saltBytes, iterations) {
  const base = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secretText), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: iterations, hash: 'SHA-256' }, base, 256);
  return new Uint8Array(bits);
}

let opened = null;

async function openBoard(secret) {
  if (opened && opened.secret === secret) return opened.board;
  const kek = await derive(secret, new TextEncoder().encode('pharma-hub-status-payload-v1'),
    sealed.iterations || 150000);
  const key = await crypto.subtle.importKey('raw', kek, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(sealed.iv) }, key, b64ToBytes(sealed.ct));
  const board = new TextDecoder().decode(plain);
  opened = { secret: secret, board: board };
  return board;
}

export async function onRequestPost(context) {
  const request = context.request;
  const env = context.env || {};
  const spec = env.STATUS_HASH;
  const secret = env.STATUS_PAYLOAD_KEY;
  if (!spec || !secret) return deny(503, { error: 'unavailable' });

  const parts = String(spec).split('$');
  const iterations = Number(parts[1]);
  if (parts.length !== 4 || parts[0] !== 'pbkdf2sha256' ||
      !Number.isFinite(iterations) || iterations < 100000) {
    return deny(503, { error: 'unavailable' });
  }

  let body = null;
  try { body = await request.json(); } catch (e) { return deny(400, { error: 'bad_request' }); }
  const user = String((body && body.user) || '').trim().toLowerCase();
  const pass = String((body && body.pass) || '');
  if (!user || !pass) return deny(400, { error: 'missing' });

  let salt;
  let expected;
  try {
    salt = b64ToBytes(parts[2]);
    expected = b64ToBytes(parts[3]);
  } catch (e) {
    return deny(503, { error: 'unavailable' });
  }

  const got = await derive(user + ':' + pass, salt, iterations);
  if (!equalBytes(got, expected)) return deny(401, { error: 'denied' });

  try {
    const board = await openBoard(secret);
    return new Response(board, { status: 200, headers: HEADERS });
  } catch (e) {
    return deny(503, { error: 'unavailable' });
  }
}

export function onRequestGet() {
  return deny(401, { error: 'locked' });
}
