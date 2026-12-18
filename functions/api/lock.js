/* Ends the unlock for this browser: the cookie is dropped, so the next request
   for any page comes back as the lock screen. Called by the site when it opens
   in a new browser session. */
export async function onRequestPost() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'set-cookie': 'ph_gate=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax'
    }
  });
}
export async function onRequestGet() {
  return new Response(JSON.stringify({ ok: false }), {
    status: 405,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}
