import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ask } from "./gemini.ts";

const real = globalThis.fetch;
const key = process.env.GEMINI_API_KEY;
afterEach(() => {
  globalThis.fetch = real;
  if (key === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = key;
});

/** 정한 순서대로 답하는 가짜 제미나이. 부른 모델을 돌려준다. */
function fake(...statuses: number[]) {
  process.env.GEMINI_API_KEY = "test";
  const models: string[] = [];
  globalThis.fetch = async (_, options) => {
    const status = statuses[models.length];
    models.push(JSON.parse(String(options?.body)).model);
    return Response.json(
      status === 200
        ? { steps: [{ type: "model_output", content: [{ type: "text", text: '{"a":1}' }] }] }
        : { error: { message: "문제" } },
      { status },
    );
  };
  return models;
}
const go = () => ask("질문", {}, AbortSignal.timeout(5_000));
const first = "gemini-3.1-flash-lite";
const second = "gemini-3.5-flash-lite";

test("첫 모델이 답하면 다음 모델에는 묻지 않는다", async () => {
  const models = fake(200);
  assert.deepEqual(await go(), { a: 1 });
  assert.deepEqual(models, [first]);
});

test("첫 모델이 붐비거나 한도를 넘으면 다음 모델에 묻는다", async () => {
  for (const status of [503, 429]) {
    const models = fake(status, 200);
    assert.deepEqual(await go(), { a: 1 });
    assert.deepEqual(models, [first, second]);
  }
});

test("두 모델이 모두 실패하면 마지막 원인을 알린다", async () => {
  fake(503, 429);
  await assert.rejects(go(), /429/);
});

test("시간이 다 되면 다음 모델에 묻지 않는다", async () => {
  const models = fake(503, 200);
  await assert.rejects(ask("질문", {}, AbortSignal.abort()));
  assert.deepEqual(models, [first]);
});

test("첫 모델이 늦으면 다음 모델에도 묻고 먼저 온 답을 쓴다", async () => {
  const models = fake(200, 200);
  const quick = globalThis.fetch;
  let cut = false;
  globalThis.fetch = (address, options) => {
    const answer = quick(address, options);
    if (models.length > 1) return answer;
    return new Promise((_, fail) =>
      options?.signal?.addEventListener("abort", () => {
        cut = true;
        fail(new Error("끊김"));
      }),
    );
  };
  assert.deepEqual(await go(), { a: 1 });
  assert.deepEqual(models, [first, second]);
  assert.ok(cut);
});
