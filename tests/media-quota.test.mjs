import assert from "node:assert/strict";
import { test } from "node:test";

const originalFetch = globalThis.fetch;
const originalEnv = {
  NODE_ENV: process.env.NODE_ENV,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
};

async function quota(caseName) {
  const module = await import(`../lib/media-quota.ts?case=${caseName}`);
  return module.mediaQuota();
}

test("global media quota fails closed before accessing GitHub", async () => {
  try {
    process.env.NODE_ENV = "production";
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    assert.deepEqual(await quota("no-credentials"), { status: 503 });

    process.env.UPSTASH_REDIS_REST_URL = "https://redis.test.invalid";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-placeholder";
    let calls = 0;
    globalThis.fetch = async (_url, options) => {
      assert.match(options.body, /brokerage:github-media:v1:all-requests/);
      calls++;
      return Response.json([{ result: calls === 1 ? 250 : 251 }]);
    };
    assert.deepEqual(await quota("at-limit"), { status: 200 });
    const blocked = await quota("over-limit");
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.retryAfter) > 0);
    assert.equal(calls, 2);

    globalThis.fetch = async () => { throw new Error("Redis unavailable"); };
    assert.deepEqual(await quota("redis-unavailable"), { status: 503 });

    globalThis.fetch = async () => new Promise(() => {});
    assert.deepEqual(await quota("redis-timeout"), { status: 503 });
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
