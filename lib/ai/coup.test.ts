import assert from "node:assert/strict";
import { test } from "node:test";
import { coupLines } from "../../app/copy.ts";
import { cleanCoup } from "./coup.ts";

test("준비된 역모 문구는 모두 형식에 맞는다", () => {
  for (const lines of Object.values(coupLines))
    assert.deepEqual(cleanCoup(lines), lines);
});

test("어긋난 문구만 버리고 나머지는 쓴다", () => {
  assert.deepEqual(
    cleanCoup({ taunt: '"전하, 비키시지요."', won: "[속보] 왕 교체", lost: "가".repeat(31) }),
    { taunt: "전하, 비키시지요", won: "왕 교체", lost: null },
  );
  const none = { taunt: null, won: null, lost: null };
  assert.deepEqual(cleanCoup(null), none);
  assert.deepEqual(cleanCoup({ taunt: "", won: 3, lost: "두\n줄" }), none);
});
