/* How many times the site has been opened.

   There is no database on this project, so the number lives in Cloudflare's
   edge cache: one counter per edge location, written when a visit comes in and
   read when someone asks. For a batch in one country that is one number, but it
   is honest to say it is kept at the edge and not in a database: a cache eviction
   can reset it, and two far-apart regions can drift. */

const KEY = '/__pharma_hub_visits';

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const cache = caches.default;
  const key = new Request(new URL(KEY, url.origin).toString(), { method: 'GET' });

  let count = 0;
  const hit = await cache.match(key);
  if (hit) count = Number(await hit.text()) || 0;

  if (request.method === 'POST') {
    count += 1;
    await cache.put(key, new Response(String(count), {
      headers: { 'content-type': 'text/plain', 'cache-control': 'max-age=31536000' }
    }));
  } else if (request.method !== 'GET') {
    return new Response(JSON.stringify({ ok: false }), {
      status: 405,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  }

  return new Response(JSON.stringify({ count }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}
