// Run with node --experimental-strip-types --test scripts/verify-card-tears.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../api/card-tears.ts';

const origin = 'https://example.test';
const request = (method = 'GET', headers = {}) => api.fetch(
  new Request(origin + '/api/card-tears', { method, headers })
);

test('card counter validates requests and keeps credentials on the server', async t => {
  for (const key of [
    'ZACKWEB_COUNTER_KV_REST_API_URL', 'ZACKWEB_COUNTER_KV_REST_API_TOKEN',
    'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN',
  ]) {
    delete process.env[key];
  }
  const headers = { Origin: origin, 'X-Card-Tear': crypto.randomUUID() };
  assert.equal((await request()).status, 503);
  assert.equal((await request('PUT')).status, 405);
  assert.equal((await request('POST', { Origin: origin })).status, 400);
  assert.equal((await request('POST', { ...headers, Origin: 'https://elsewhere.test' })).status, 403);

  process.env.VERCEL_ENV = 'preview';
  process.env.KV_REST_API_URL = 'https://storage.test';
  process.env.KV_REST_API_TOKEN = 'test-only';
  const commands = [];
  const redis = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, process.env.KV_REST_API_URL);
    assert.equal(init.headers.Authorization, 'Bearer test-only');
    const command = JSON.parse(init.body);
    commands.push(command);
    return Response.json({ result: command[0] === 'GET' ? null : 1 });
  });
  const first = await request();
  assert.equal(first.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await first.json(), { count: 0 });
  assert.deepEqual(commands[0], ['GET', 'portfolio:{card-tears-preview}']);
  assert.deepEqual(await (await request('POST', headers)).json(), { count: 1 });
  await request('POST', headers);
  assert.equal(commands[1][0], 'EVAL');
  assert.equal(commands[1][3], commands[0][1]);
  assert.deepEqual(commands[1], commands[2]);
  await request('POST', { ...headers, 'X-Card-Tear': crypto.randomUUID() });
  assert.notEqual(commands[3][4], commands[2][4]);

  process.env.ZACKWEB_COUNTER_KV_REST_API_URL = 'https://counter.test';
  assert.equal((await request()).status, 503);
  assert.equal(redis.mock.callCount(), 4);
  process.env.ZACKWEB_COUNTER_KV_REST_API_TOKEN = 'counter-test';
  redis.mock.mockImplementation(async (url, init) => {
    assert.equal(url, 'https://counter.test');
    assert.equal(init.headers.Authorization, 'Bearer counter-test');
    return Response.json({ result: JSON.parse(init.body)[0] === 'GET' ? 7 : 8 });
  });
  assert.deepEqual(await (await request()).json(), { count: 7 });
  assert.deepEqual(await (await request('POST', headers)).json(), { count: 8 });

  redis.mock.mockImplementation(async () => Response.json({ error: 'storage unavailable' }));
  const missing = await request();
  assert.equal(missing.status, 503);
  assert.deepEqual(await missing.json(), { count: null });
  redis.mock.mockImplementation(async () => { throw new Error('network error'); });
  assert.equal((await request('POST', headers)).status, 503);
});
