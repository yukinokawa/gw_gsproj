import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import {
  cardScore,
  drawCard,
  kinds,
  makeCard,
  parseSeen,
  points,
} from "./cards.ts";
import { memoryStore } from "./store.ts";
import type { Match } from "./types.ts";

test("점수가 PRD의 예시 친구 합계와 같다", () => {
  const friends = [
    ["활짝 웃음", "브이", "숟가락", 12],
    ["무표정", "턱 괴기", "이불", 11],
    ["찡그림", "없음", "이불", 10],
    ["놀람", "없음", "없음", 8],
    ["놀람", "턱 괴기", "커피", 12],
    ["활짝 웃음", "엄지 척", "안경", 10],
    ["무표정", "팔짱", "안경", 3],
  ] as const;
  for (const [expression, pose, prop, total] of friends)
    assert.equal(cardScore({ expression, pose, prop }), total);
});

test("여러 번 뽑으면 모든 종류와 보기가 나온다", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const card = drawCard(" 밥도둑 ", readings);
    assert.equal(card.name, "밥도둑");
    assert.equal(card.random, true);
    assert.equal(card.score, cardScore(card));
    assert.ok(card.score >= 3 && card.score <= 15);
    assert.equal(card.reading, readings[card.kind]);
    seen.add(card.kind);
    seen.add("표정 " + card.expression);
    seen.add("포즈 " + card.pose);
    seen.add("소품 " + card.prop);
  }
  const choices = Object.values(points).flatMap((table) => Object.keys(table));
  assert.equal(seen.size, kinds.length + choices.length);
});

test("준비된 풀이는 40자 이내이고 '상이로다'로 끝난다", () => {
  for (const kind of kinds) {
    assert.ok(readings[kind].length <= 40);
    assert.ok(readings[kind].endsWith("상이로다"));
  }
});

test("저장 창구는 저장한 판을 돌려주고 지우면 비운다", async () => {
  const store = memoryStore();
  assert.equal(await store.load(), null);
  const match: Match = {
    game: {
      id: "g",
      status: "gathering",
      startedAt: null,
      endedAt: null,
      demo: false,
      kingId: null,
    },
    players: [],
    events: [],
  };
  await store.save(match);
  match.game.status = "ended"; // 저장한 뒤에 바꿔도 저장된 판은 그대로다
  assert.equal((await store.load())?.game.status, "gathering");
  await store.clear();
  assert.equal(await store.load(), null);
});

test("사진에서 읽은 것으로 카드를 만들고 점수는 점수표로 매긴다", () => {
  const seen = parseSeen({
    people: "한 명",
    expression: "활짝 웃음",
    pose: "브이",
    prop: "숟가락",
    kind: "밥때만 오는 대감",
    score: 99,
  });
  assert.ok(seen);
  const card = makeCard(" 총무 ", seen, "아무 데서나 웃을 상이로다");
  assert.deepEqual(card, {
    name: "총무",
    expression: "활짝 웃음",
    pose: "브이",
    prop: "숟가락",
    kind: "밥때만 오는 대감",
    score: 12,
    reading: "아무 데서나 웃을 상이로다",
    random: false,
  });
});

test("보기에 없는 값이 하나라도 있으면 받지 않는다", () => {
  const good = {
    expression: "놀람",
    pose: "없음",
    prop: "커피",
    kind: "말만 앞선 선비",
  };
  assert.ok(parseSeen(good));
  for (const field of Object.keys(good)) {
    assert.equal(parseSeen({ ...good, [field]: "toString" }), null);
    assert.equal(parseSeen({ ...good, [field]: undefined }), null);
  }
  for (const answer of [null, "글", [], {}]) assert.equal(parseSeen(answer), null);
});
