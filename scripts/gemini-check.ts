// 제미나이 시험 요청. 내 PC에서만 실행하고 배포한 앱에는 들어가지 않는다.
// 실행: pnpm check:gemini [이미지 경로] (실제 사람 사진은 넣지 않는다)
import { readFile } from "node:fs/promises";
import { kinds, points } from "../lib/game/cards.ts";
import { readings } from "../app/copy.ts";

const key = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const file = process.argv[2] ?? "scripts/test-images/smile-v-spoon.jpg";

const choice = (list: readonly string[], description: string) => ({
  type: "string",
  enum: list,
  description,
});
const fields = {
  people: choice(["없음", "한 명", "여러 명"], "그림 속 사람 수"),
  expression: choice(Object.keys(points.expression), "가장 가까운 표정"),
  pose: choice(Object.keys(points.pose), "손이나 팔의 포즈. 보기에 없으면 없음"),
  prop: choice(
    Object.keys(points.prop),
    "가장 눈에 띄는 소품 하나. 보기에 없으면 없음",
  ),
  kind: choice(kinds, "표정, 포즈, 소품, 분위기에 어울리는 카드 종류"),
  reading: { type: "string", description: "관상 풀이 한 문장" },
};
const prompt = `너는 조선 시대 관상쟁이다. 그림 속 인물의 표정, 포즈, 소품을 보기에서 고르고 카드 종류와 풀이를 정해라.
풀이는 40자 이내 한 문장이고 반드시 "상이로다"로 끝난다. 성격, 습관, 상황만 놀리고 외모, 나이, 성별, 인종은 말하지 않는다.
말투 예시:
${Object.values(readings).join("\n")}`;

type Step = { type: string; content?: { type: string; text?: string }[] };

async function main() {
  if (!key) throw new Error(".env에 GEMINI_API_KEY가 없습니다");
  const started = performance.now();
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": key,
        "Content-Type": "application/json",
        "Api-Revision": "2026-05-20",
      },
      body: JSON.stringify({
        model,
        store: false, // 켜 두면 구글이 요청을 보관한다 (무료 등급 1일)
        input: [
          { type: "text", text: prompt },
          {
            type: "image",
            data: (await readFile(file)).toString("base64"),
            mime_type: "image/jpeg",
          },
        ],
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
      signal: AbortSignal.timeout(30_000),
    },
  );
  const body = await response.json();
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  console.log(`${file}\n${model} → ${response.status} (${seconds}초)`);
  if (!response.ok) {
    console.error(JSON.stringify(body, null, 2));
    process.exit(1);
  }
  const text = (body.steps as Step[] | undefined)
    ?.filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .map((part) => part.text ?? "")
    .join("");
  if (!text) {
    console.error("답을 찾지 못했습니다:", Object.keys(body), JSON.stringify(body).slice(0, 800));
    process.exit(1);
  }
  console.log(JSON.parse(text));
}

main();
