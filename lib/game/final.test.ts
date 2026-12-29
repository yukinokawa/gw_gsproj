import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { fullDuration } from "./board.ts";
import { drawCard } from "./cards.ts";
import { coup, startGame } from "./duel.ts";
import { endGame, finalResult } from "./final.ts";
import { pardon } from "./pardon.ts";
import { addExample, openRoom } from "./room.ts";
import type { Match } from "./types.ts";

const MIN = 60_000;
const lucks = (...list: number[]) => () => (list.shift()! - 1) / 20;

/** 0분에 총무(15점)가 왕이 된 판 */
function reigned(friends: number) {
  const host = { ...drawCard("총무", readings), score: 15 };
  let match = openRoom(null, host);
  for (let i = 0; i < friends; i++) match = addExample(match, readings);
  return startGame(match, 0, lucks(20, ...Array(friends).fill(1)));
}
const idOf = (match: Match, name: string) =>
  match.players.find((player) => player.name === name)!.id;
const win = (match: Match, name: string, at: number) =>
  coup(match, idOf(match, name), at, lucks(20, 1));
const lose = (match: Match, name: string, at: number) =>
  coup(match, idOf(match, name), at, lucks(1, 20));
const summary = (match: Match) =>
  finalResult(match).timeline.events.map((e) => [
    e.at / MIN,
    e.type,
    finalResult(match).nameOf(e),
  ]);

test("첫 왕이 끝까지 지키면 승자이고 가장 오래 왕이었던 사람이다", () => {
  const match = endGame(lose(reigned(2), "밥도둑", MIN), 10 * MIN);
  const result = finalResult(match);
  assert.equal(match.game.status, "ended");
  assert.equal(result.winner.player.name, "총무");
  assert.equal(result.winner.time, 10 * MIN);
  assert.equal(result.longest, result.winner);
  assert.equal(result.neverFell, true);
  assert.deepEqual(result.unused, { names: ["읽씹러"], more: 0 });
  assert.deepEqual(summary(match), [
    [0, "crowned", "총무"],
    [1, "coup-lost", "밥도둑"],
    [10, "ended", "총무"],
  ]);
});

test("왕이었던 시간은 다음 왕이 즉위할 때까지, 마지막 왕은 종료할 때까지다", () => {
  let match = win(reigned(3), "밥도둑", 5 * MIN);
  match = win(match, "지각왕", 30 * MIN);
  const result = finalResult(endGame(match, 32 * MIN));
  assert.deepEqual([result.winner.player.name, result.winner.time], ["지각왕", 2 * MIN]);
  assert.deepEqual([result.longest.player.name, result.longest.time], ["밥도둑", 25 * MIN]);
  assert.equal(result.neverFell, false);
});

test("사건이 6줄을 넘으면 첫 왕, 최근의 왕 교체 3건, 외 N건, 종료만 남긴다", () => {
  let match = reigned(7);
  match = win(match, "밥도둑", MIN);
  match = win(match, "읽씹러", 2 * MIN);
  match = lose(match, "지각왕", 3 * MIN);
  match = win(match, "팀플유령", 4 * MIN);
  match = win(match, "마감요정", 5 * MIN);
  match = pardon(match, idOf(match, "지각왕"), 6 * MIN);
  match = endGame(match, 7 * MIN);
  assert.deepEqual(summary(match), [
    [0, "crowned", "총무"],
    [2, "coup-won", "읽씹러"],
    [4, "coup-won", "팀플유령"],
    [5, "coup-won", "마감요정"],
    [7, "ended", "마감요정"],
  ]);
  assert.equal(finalResult(match).timeline.hidden, 3);
});

test("왕 교체가 모자라면 다른 최근 사건으로 채우고, 6줄까지는 그대로 둔다", () => {
  let match = win(reigned(7), "밥도둑", MIN);
  match = lose(match, "읽씹러", 2 * MIN);
  match = lose(match, "지각왕", 3 * MIN);
  match = lose(match, "팀플유령", 4 * MIN);
  const six = endGame(match, 9 * MIN);
  assert.equal(summary(six).length, 6);
  assert.equal(finalResult(six).timeline.hidden, 0);
  const seven = endGame(lose(match, "마감요정", 5 * MIN), 9 * MIN);
  assert.deepEqual(summary(seven).map(([at]) => at), [0, 1, 4, 5, 9]);
  assert.equal(finalResult(seven).timeline.hidden, 2);
});

test("역모를 쓰지 않은 사람은 3명까지 쓰고 나머지는 센다", () => {
  const { unused } = finalResult(endGame(reigned(7), MIN));
  assert.deepEqual(unused, { names: ["밥도둑", "읽씹러", "지각왕"], more: 4 });
});

test("끝난 뒤에는 역모, 사면, 종료가 되지 않는다", () => {
  const lost = lose(reigned(3), "밥도둑", MIN);
  const match = endGame(lost, 2 * MIN);
  assert.equal(win(match, "읽씹러", 3 * MIN), match);
  assert.equal(pardon(match, idOf(match, "밥도둑"), 3 * MIN), match);
  assert.equal(endGame(match, 3 * MIN), match);
});

test("오래 왕이었던 시간은 시간과 분을 함께 쓴다", () => {
  assert.deepEqual(
    [42_000, 12 * MIN, 60 * MIN, 330 * MIN].map(fullDuration),
    ["42초", "12분", "1시간", "5시간 30분"],
  );
});
