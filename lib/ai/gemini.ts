// 서버에서만 쓴다. API 키를 읽으므로 화면 코드에서 가져오지 않는다.
import { setTimeout } from "node:timers/promises";

const ADDRESS = "https://generativelanguage.googleapis.com/v1beta/interactions";
// 앞의 모델이 실패하거나 늦으면 다음 모델에도 묻고, 먼저 온 답을 쓴다. 한도는 모델마다 따로 있다.
const MODELS = "gemini-3.1-flash-lite,gemini-3.5-flash-lite";
const LATE = 2_500; // 이만큼 답이 없으면 다음 모델에도 묻는다

type Step = { type: string; content?: { type: string; text?: string }[] };

/** 보기 목록에서 하나만 고르게 한다 */
export const choice = (list: readonly string[], description: string) => ({
  type: "string",
  enum: list,
  description,
});

async function askModel(
  model: string,
  key: string,
  input: object[],
  fields: Record<string, object>,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(ADDRESS, {
    method: "POST",
    headers: {
      "x-goog-api-key": key,
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({
      model,
      store: false, // 켜 두면 구글이 요청을 보관한다 (무료 등급 1일)
      input,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: fields,
          required: Object.keys(fields),
        },
      },
    }),
    signal,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      `응답 ${response.status}: ${String(body?.error?.message ?? "").slice(0, 300)}`,
    );
  const text = ((body?.steps ?? []) as Step[])
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .map((part) => part.text ?? "")
    .join("");
  if (!text) throw new Error("답이 비어 있습니다");
  return JSON.parse(text);
}

/** 제미나이에 묻고 JSON 답을 받는다. 값이 맞는지는 부른 쪽에서 다시 검사한다. */
export async function ask(
  prompt: string,
  fields: Record<string, object>,
  signal: AbortSignal,
  jpeg?: Uint8Array,
): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY가 없습니다");
  const input: object[] = [{ type: "text", text: prompt }];
  if (jpeg)
    input.push({
      type: "image",
      data: Buffer.from(jpeg).toString("base64"),
      mime_type: "image/jpeg",
    });
  const done = new AbortController();
  const limit = AbortSignal.any([signal, done.signal]);
  async function attempt(model: string, before?: Promise<unknown>) {
    if (before) {
      const failed = before.then(
        () => Promise.reject(new Error("앞의 모델이 답했습니다")),
        () => {},
      );
      await Promise.race([failed, setTimeout(LATE, null, { signal: limit })]);
      limit.throwIfAborted();
    }
    try {
      return await askModel(model, key!, input, fields, limit);
    } catch (error) {
      if (!done.signal.aborted)
        console.warn(`[제미나이] ${model} 실패`, String(error));
      throw error;
    }
  }
  const attempts: Promise<unknown>[] = [];
  for (const model of (process.env.GEMINI_MODELS || MODELS).split(","))
    attempts.push(attempt(model, attempts.at(-1)));
  try {
    return await Promise.any(attempts);
  } catch (error) {
    throw (error as AggregateError).errors.at(-1);
  } finally {
    done.abort(); // 늦은 요청은 끊는다
  }
}
