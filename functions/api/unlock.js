/* Checks the batch password and, when it matches, hands back a signed cookie.

   The password itself lives in the project's environment variables, so it is
   never in the page, never in the repository and never sent anywhere except
   into this function. */

const COOKIE = 'ph_gate';
const enc = new TextEncoder();

/* ten wrong tries per ten minutes, per instance: enough to stop someone
   guessing by hand, and honest that it is not a real rate limiter */
const tries = new Map();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 10;

function tooMany(ip) {
  const now = Date.now();
  const rec = tries.get(ip);
  if (!rec || now - rec.first > WINDOW) { tries.set(ip, { first: now, n: 1 }); return 0; }
  rec.n += 1;
  if (rec.n <= LIMIT) return 0;
  return Math.ceil((WINDOW - (now - rec.first)) / 1000);
}

function b64url(bytes) {
  let s = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i += 1) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sign(secret, payload) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return b64url(sig);
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function json(body, status, extra) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: Object.assign({
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }, extra || {})
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const wait = tooMany(ip);
  if (wait) return json({ ok: false, retryAfter: wait }, 429);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }
  const u = String(body.u || '').trim().toLowerCase();
  const p = String(body.p || '');

  const wantUser = String(env.GATE_USER || '').toLowerCase();
  const wantPass = String(env.GATE_PASS || '');
  const secret = String(env.GATE_SECRET || '');
  if (!wantUser || !wantPass || !secret) return json({ ok: false }, 500);

  if (!same(u, wantUser) || !same(p, wantPass)) return json({ ok: false }, 401);

  /* 45 days on that device, the same life the middleware documents. A session
     cookie would drop the login when Chrome is closed, and the installed app
     would open on the lock page instead of the library. */
  const life = 60 * 60 * 24 * 45;
  const exp = Math.floor(Date.now() / 1000) + life;
  const sig = await sign(secret, 'v1.' + exp);
  const cookie = `${COOKIE}=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${life}`;
  return json({ ok: true }, 200, { 'set-cookie': cookie });
}

export async function onRequestGet() {
  return json({ ok: false }, 405);
}
