// A retried request must not count the same tear twice.
const increment = `
  if redis.call("SET", KEYS[2], "1", "NX", "EX", 600) then
    return redis.call("INCR", KEYS[1])
  end
  return tonumber(redis.call("GET", KEYS[1]) or "0")
`;

function reply(count: number | null, status = 200) {
  return Response.json({ count }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request: Request) {
    const { method, headers } = request;
    if (method !== 'GET' && method !== 'POST') return reply(null, 405);
    const id = headers.get('X-Card-Tear');
    if (method === 'POST') {
      if (headers.get('Origin') !== new URL(request.url).origin) return reply(null, 403);
      if (!id || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return reply(null, 400);
    }

    // Keep each token paired with its own endpoint when several stores are connected.
    const [url, token] = [
      [process.env.ZACKWEB_COUNTER_KV_REST_API_URL, process.env.ZACKWEB_COUNTER_KV_REST_API_TOKEN],
      [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
      [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    ].find(([endpoint, secret]) => endpoint || secret) ?? [];
    if (!url || !token) return reply(null, 503);

    const key = `portfolio:{card-tears-${process.env.VERCEL_ENV || 'development'}}`;
    const command = method === 'GET' ? ['GET', key] : ['EVAL', increment, 2, key, `${key}:${id}`];
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
        signal: AbortSignal.timeout(4500),
      });
      if (!response.ok) return reply(null, 503);
      const { result, error } = await response.json() as { result?: string | number | null; error?: string };
      const count = Number(result);
      if (error || !Number.isSafeInteger(count) || count < 0) return reply(null, 503);
      return reply(count);
    } catch {
      return reply(null, 503);
    }
  },
};

