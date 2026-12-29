import assert from "node:assert/strict";
import { test } from "node:test";
import { coupLines, readings } from "../../app/copy.ts";
import { boardOf } from "./board.ts";
import { drawCard, kinds } from "./cards.ts";
import { coup, firstDuel, lastCoup, luckLevel, startGame } from "./duel.ts";
import { pardon } from "./pardon.ts";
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

/** 총무(15점)가 왕이고 밥도둑(12점), 읽씹러(11점), 지각왕(10점)이 도전자인 판 */
const reigned = () => startGame(room(3), 0, lucks(20, 1, 1, 1));

test("역모에 성공하면 도전자가 왕이 되고 이전 왕은 구경꾼이 된다", () => {
  const before = reigned();
  const [host, rice] = before.players;
  const match = coup(before, rice.id, 900_000, lucks(17, 4));
  const board = boardOf(match);
  assert.equal(board.king.id, rice.id);
  assert.equal(board.kingSince, 900_000);
  assert.deepEqual(board.watchers.map((p) => [p.id, p.wasKing]), [[host.id, true]]);
  assert.equal(board.exiles.length, 0);
  const result = lastCoup(match);
  assert.deepEqual(
    [result.won, result.tied, result.challenger.total, result.king.total, result.reign],
    [true, false, 29, 19, 900_000],
  );
});

test("역모에 실패하거나 비기면 왕은 그대로고 도전자는 귀양 간다", () => {
  for (const [luck, tied] of [[6, false], [7, true]] as const) {
    const before = reigned();
    const [host, rice] = before.players;
    const match = coup(before, rice.id, 1000, lucks(luck, 4)); // 왕은 19
    const board = boardOf(match);
    assert.equal(board.king.id, host.id);
    assert.equal(board.kingSince, 0);
    assert.deepEqual(board.exiles.map((p) => p.id), [rice.id]);
    assert.equal(lastCoup(match).won, false);
    assert.equal(lastCoup(match).tied, tied);
  }
});

test("역모는 도전자만 한 번 쓸 수 있다", () => {
  const before = reigned();
  const [host, rice, reader] = before.players;
  assert.equal(coup(before, host.id, 1), before);
  const lost = coup(before, rice.id, 1, lucks(1, 20));
  assert.equal(coup(lost, rice.id, 2), lost);
  const won = coup(before, reader.id, 1, lucks(20, 1));
  assert.equal(coup(won, reader.id, 2), won); // 새 왕
  assert.equal(coup(won, host.id, 2), won); // 쫓겨난 왕
});

test("모두 역모를 써도 왕은 한 명이고 인원은 그대로다", () => {
  for (let i = 0; i < 200; i++) {
    let match = startGame(room(7), 0);
    for (const { id } of boardOf(match).challengers) match = coup(match, id, i);
    const board = boardOf(match);
    assert.equal(board.challengers.length, 0);
    assert.equal(1 + board.watchers.length + board.exiles.length, 8);
    assert.equal(match.players.filter((p) => p.state === "king").length, 1);
    assert.ok(board.watchers.every((p) => p.wasKing));
  }
});

test("준비된 도발과 속보는 30자 이내다", () => {
  for (const kind of kinds)
    for (const line of Object.values(coupLines[kind]))
      assert.ok(line.length > 0 && line.length <= 30, line);
});

test("사면하면 귀양지에서 구경꾼으로 가고 역모는 다시 쓸 수 없다", () => {
  const before = reigned();
  const [host, rice, reader] = before.players;
  const lost = coup(before, rice.id, 1, lucks(1, 20));
  const match = pardon(lost, rice.id, 2);
  const board = boardOf(match);
  assert.equal(board.exiles.length, 0);
  assert.deepEqual(board.watchers.map((p) => [p.id, p.wasKing]), [[rice.id, false]]);
  assert.equal(board.king.id, host.id);
  assert.equal(board.kingSince, 0);
  const last = match.events[match.events.length - 1];
  assert.deepEqual([last.type, last.at, last.playerIds], ["pardoned", 2, [rice.id]]);
  assert.equal(coup(match, rice.id, 3), match);
  // 귀양 간 사람이 아니면 바뀌지 않는다
  for (const { id } of [host, rice, reader])
    assert.equal(pardon(match, id, 3), match);
});
