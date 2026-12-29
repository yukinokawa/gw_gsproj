// 앱과 같은 코드로 제미나이에 그림 한 장을 보내 본다. 내 PC에서만 실행한다.
// 실행: pnpm check:gemini [이미지 경로] (JPEG만. 실제 사람 사진은 넣지 않는다)
import { readFile } from "node:fs/promises";
import { readPhoto } from "../lib/ai/photo.ts";

async function main() {
  const file = process.argv[2] ?? "scripts/test-images/smile-v-spoon.jpg";
  const started = performance.now();
  const seen = await readPhoto(await readFile(file), AbortSignal.timeout(30_000));
  console.log(file, `${((performance.now() - started) / 1000).toFixed(1)}초`);
  console.log(seen ?? "한 명이 아님");
}

main();
