import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanChronicle, parseDeeds, tell } from "./chronicle.ts";

const first = { type: "crowned", time: "13:00", kinds: ["잠행 중인 암행어사"] };
const won = {
  type: "coup-won",
  time: "18:20",
  kinds: ["밥때만 오는 대감", "잠행 중인 암행어사"],
};

test("정한 모양의 사건 목록만 받는다", () => {
  const deeds = parseDeeds([first, won]);
  assert.ok(deeds);
  assert.match(tell(deeds[1]), /^18:20 <밥때만 오는 대감>의 역모 성공/);
  for (const wrong of [
    null,
    [],
    [won],
    [first, null],
    [first, { ...won, type: "ended" }],
    [first, { ...won, time: "지금" }],
    [first, { ...won, kinds: ["밥때만 오는 대감"] }],
    [first, { ...won, kinds: ["총무", "밥도둑"] }],
    Array(21).fill(first),
  ])
    assert.equal(parseDeeds(wrong), null, JSON.stringify(wrong));
});

test("실록은 60자 이내의 한 문장만 쓴다", () => {
  assert.equal(cleanChronicle("<늦잠 자는 파발꾼>이 왕이 되었다."), "늦잠 자는 파발꾼이 왕이 되었다");
  assert.equal(cleanChronicle("가".repeat(61)), null);
  assert.equal(cleanChronicle("왕이 되었다. 끝났다."), null);
  assert.equal(cleanChronicle(undefined), null);
});
