/**
 * Cyanotype sync — stores one JSON blob per sync key in Workers KV.
 *
 *   GET  /s/<key>  -> { rev, data }      rev 0 and data null when nothing is stored yet
 *   PUT  /s/<key>  <- { rev, data }      409 with the current blob if your rev is stale
 *
 * The key IS the credential, so it has to be long and random. There are no
 * accounts: whoever holds the key reads and writes that blob. The page
 * generates one with crypto.getRandomValues.
 */

const KEY_RE = /^[a-z0-9]{24,64}$/;
const MAX_BYTES = 262144;            // ~256 KB; real payloads are far smaller

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '*';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const key = new URL(request.url).pathname.replace(/^\/s\//, '');
    if (!KEY_RE.test(key)) return reply({ error: 'bad key' }, 400, cors);
    const id = 's:' + key;

    if (request.method === 'GET') {
      const stored = await env.FEED.get(id);
      return reply(stored ? JSON.parse(stored) : { rev: 0, data: null }, 200, cors);
    }

    if (request.method === 'PUT') {
      const body = await request.text();
      if (body.length > MAX_BYTES) return reply({ error: 'too large' }, 413, cors);

      let incoming;
      try { incoming = JSON.parse(body); }
      catch { return reply({ error: 'bad json' }, 400, cors); }

      const stored = await env.FEED.get(id);
      const current = stored ? JSON.parse(stored) : { rev: 0, data: null };

      // Someone else wrote since this client last read. Hand back what's there
      // so it can merge and try again, rather than clobbering their state.
      if ((incoming.rev || 0) < current.rev) {
        return reply({ error: 'stale', rev: current.rev, data: current.data }, 409, cors);
      }

      const next = { rev: current.rev + 1, data: incoming.data, at: Date.now() };
      await env.FEED.put(id, JSON.stringify(next));
      return reply({ rev: next.rev }, 200, cors);
    }

    return reply({ error: 'method not allowed' }, 405, cors);
  }
};

function reply(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' }
  });
}
