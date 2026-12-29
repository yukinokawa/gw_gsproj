import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { drawCard } from "./cards.ts";
import {
  addExample,
  canStart,
  isExampleName,
  openRoom,
  removePlayer,
} from "./room.ts";
import { createSession } from "./session.ts";
import { memoryStore } from "./store.ts";
import type { Match } from "./types.ts";

const open = (name = "총무") => openRoom(null, drawCard(name, readings));
const fill = (match: Match, count: number) => {
  for (let i = 0; i < count; i++) match = addExample(match, readings);
  return match;
};
const names = (match: Match) => match.players.map((player) => player.name);

test("방을 열면 방장이 첫 줄에 있다", () => {
  const match = open();
  assert.deepEqual(names(match), ["총무"]);
  assert.equal(match.players[0].host, true);
  assert.equal(match.game.demo, false);
});

test("예시 친구는 PRD 순서와 점수로 한 명씩, 최대 7명까지 들어온다", () => {
  const match = fill(open(), 10);
  assert.deepEqual(names(match), [
    "총무", "밥도둑", "읽씹러", "지각왕", "팀플유령", "마감요정", "이모티콘", "언제밥",
  ]);
  assert.deepEqual(
    match.players.slice(1).map((player) => player.score),
    [12, 11, 10, 8, 12, 10, 3],
  );
  assert.equal(new Set(match.players.map((player) => player.id)).size, 8);
  assert.equal(match.game.demo, true);
});

test("3명부터 8명까지 시작할 수 있다", () => {
  const counts = [0, 1, 2, 7].map((count) => canStart(fill(open(), count)));
  assert.deepEqual(counts, [false, false, true, true]);
});

test("빼기는 방장에게 듣지 않고, 뺀 예시 친구는 다시 들어온다", () => {
  let match = fill(open(), 3);
  assert.equal(removePlayer(match, match.players[0].id).players.length, 4);
  match = removePlayer(match, match.players[1].id);
  assert.deepEqual(names(match), ["총무", "읽씹러", "지각왕"]);
  assert.deepEqual(names(fill(match, 1)), ["총무", "읽씹러", "지각왕", "밥도둑"]);
});

test("예시 친구의 별명은 방장이 쓸 수 없다", () => {
  assert.equal(isExampleName(" 밥도둑 "), true);
  assert.equal(isExampleName("총무"), false);
});

test("카드를 다시 뽑고 방을 열면 방장의 카드만 바뀌고 목록은 남는다", () => {
  const match = fill(open(), 2);
  const again = openRoom(match, drawCard("영의정", readings));
  assert.deepEqual(names(again), ["영의정", "밥도둑", "읽씹러"]);
  assert.equal(again.players[0].id, match.players[0].id);
  assert.equal(again.players[0].host, true);
});

test("빠르게 연달아 눌러도 한 명도 빠지지 않는다", async () => {
  const { play } = createSession(memoryStore());
  play(() => open());
  const results = await Promise.all(
    [1, 2, 3].map(() => play((match) => addExample(match!, readings))),
  );
  assert.deepEqual(results.map((match) => match.players.length), [2, 3, 4]);
});

test("새 판을 시작하면 지난 판의 참가자가 남지 않는다", async () => {
  const { play, reset } = createSession(memoryStore());
  const old = await play(() => fill(open(), 3));
  await reset();
  const match = await play((saved) => {
    assert.equal(saved, null);
    return openRoom(saved, drawCard("영의정", readings));
  });
  assert.deepEqual(names(match), ["영의정"]);
  assert.notEqual(match.game.id, old.game.id);
  assert.equal(match.game.demo, false);
});
