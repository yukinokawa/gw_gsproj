import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { cleanReading } from "./photo.ts";

test("풀이는 40자 이내의 한 문장이고 상이로다로 끝나야 한다", () => {
  for (const reading of Object.values(readings))
    assert.equal(cleanReading(reading), reading);
  assert.equal(cleanReading(' "밥을 먹을 상이로다." '), "밥을 먹을 상이로다");
  assert.equal(cleanReading("가".repeat(36) + "상이로다")?.length, 40);
  for (const wrong of [
    "가".repeat(37) + "상이로다",
    "밥을 먹을 상이다",
    "웃는구나. 밥을 먹을 상이로다",
    "웃는구나\n밥을 먹을 상이로다",
    "",
    null,
    3,
  ])
    assert.equal(cleanReading(wrong), null, String(wrong));
});
