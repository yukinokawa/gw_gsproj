import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanEntry } from "./guestbook.ts";

test("방명록은 한 줄로 다듬고 1~100자만 받는다", () => {
  assert.equal(cleanEntry("  왕  한 번\n\n해 봄 "), "왕 한 번 해 봄");
  assert.equal(cleanEntry("가".repeat(100)), "가".repeat(100));
  assert.equal(cleanEntry("👑".repeat(100)), "👑".repeat(100));
  assert.equal(cleanEntry("a\u0000b\u202ec"), "abc");
  assert.equal(cleanEntry("<b>'; drop table"), "<b>'; drop table");
  for (const wrong of ["", " \n ", "\u200b", "가".repeat(101), null, 3, {}])
    assert.equal(cleanEntry(wrong), null, String(wrong));
});
