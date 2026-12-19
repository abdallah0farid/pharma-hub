/* How many times the site has been opened.

   The number lives in one row of a D1 table: one number for everyone, and it
   survives a cache eviction or a restart. The increment is a single statement
   with RETURNING, so two visits landing at the same moment cannot overwrite
   each other's count. */

const INC = 'UPDATE visits SET n = n + 1 WHERE id = 1 RETURNING n';
const READ = 'SELECT n FROM visits WHERE id = 1';

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const db = env.VISITS;

  /* No binding means no number: say so instead of inventing one. */
  if (!db) return json({ ok: false, count: null }, 503);

  try {
    if (request.method === 'POST') {
      const row = await db.prepare(INC).first();
      if (!row || typeof row.n !== 'number') return json({ ok: false, count: null }, 500);
      return json({ count: row.n }, 200);
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      const row = await db.prepare(READ).first();
      return json({ count: row && typeof row.n === 'number' ? row.n : 0 }, 200);
    }
    return json({ ok: false }, 405);
  } catch (e) {
    return json({ ok: false, count: null }, 500);
  }
}
