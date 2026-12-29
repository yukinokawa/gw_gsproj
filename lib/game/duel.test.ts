import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { drawCard } from "./cards.ts";
import { firstDuel, luckLevel, startGame } from "./duel.ts";
import { addExample, openRoom } from "./room.ts";

/** 방장은 15점(활짝 웃음, 턱 괴기, 이불). 뒤로 밥도둑 12점, 읽씹러 11점, 지각왕 10점... */
function room(friends: number) {
  const card = {
    ...drawCard("총무", readings),
    expression: "활짝 웃음" as const,
    pose: "턱 괴기" as const,
    prop: "이불" as const,
    score: 15,
  };
  let match = openRoom(null, card);
  for (let i = 0; i < friends; i++) match = addExample(match, readings);
  return match;
}
/** 정해 둔 운이 차례로 나오게 한다. */
const lucks = (...list: number[]) => () => (list.shift()! - 1) / 20;

test("합계가 가장 높은 사람이 왕이고 나머지는 도전자다", () => {
  const match = startGame(room(2), 1000, lucks(1, 3, 20));
  const { king, rows, rerolls } = firstDuel(match);
  assert.equal(king.name, "읽씹러");
  assert.deepEqual(
    rows.map((row) => [row.rank, row.player.name, row.player.score, row.luck, row.total]),
    [[1, "읽씹러", 11, 20, 31], [2, "총무", 15, 1, 16], [3, "밥도둑", 12, 3, 15]],
  );
  assert.deepEqual(rerolls, []);
  assert.deepEqual(match.players.map((p) => p.state), ["challenger", "challenger", "king"]);
  assert.equal(match.game.kingId, king.id);
  assert.equal(match.game.status, "playing");
  assert.equal(match.game.startedAt, 1000);
});

test("동점이면 동점자끼리 한 명이 남을 때까지 운만 다시 뽑고 합계는 그대로 둔다", () => {
  // 합계 20, 20, 20, 11 → 재추첨 7, 9, 9 → 밥도둑 대 읽씹러 2, 15
  const match = startGame(room(3), 0, lucks(5, 8, 9, 1, 7, 9, 9, 2, 15));
  const { king, rows, rerolls } = firstDuel(match);
  assert.equal(king.name, "읽씹러");
  assert.deepEqual(rerolls, [[9, 9, 7], [15, 2]]);
  assert.deepEqual(rows.map((row) => row.total), [20, 20, 20, 11]);
  assert.deepEqual(rows.map((row) => row.rank), [1, 2, 2, 4]);
});

test("무작위로 여러 판을 해도 왕은 한 명이고 합계가 맞는다", () => {
  const kings = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const match = startGame(room(7), 0);
    const { king, rows } = firstDuel(match);
    kings.add(king.name);
    assert.equal(match.players.filter((p) => p.state === "king").length, 1);
    assert.equal(rows.filter((row) => row.king).length, 1);
    assert.equal(rows[0].king, true);
    for (const { player, luck, total } of rows) {
      assert.ok(luck >= 1 && luck <= 20);
      assert.equal(player.score + luck, total);
      assert.ok(total <= rows[0].total);
    }
  }
  assert.ok(kings.size > 1);
});

test("인원이 모자라거나 이미 시작했으면 바뀌지 않는다", () => {
  const few = room(1);
  assert.equal(startGame(few, 0), few);
  const started = startGame(room(2), 0);
  assert.equal(startGame(started, 1), started);
});

test("운의 등급은 5와 6, 15와 16 사이에서 바뀐다", () => {
  assert.deepEqual([1, 5, 6, 15, 16, 20].map(luckLevel), [0, 0, 1, 1, 2, 2]);
});
