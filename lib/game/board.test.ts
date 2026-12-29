import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { boardOf, duration } from "./board.ts";
import { drawCard } from "./cards.ts";
import { startGame } from "./duel.ts";
import { addExample, openRoom } from "./room.ts";
import type { Match, PlayerState } from "./types.ts";

function started(friends: number) {
  let match = openRoom(null, drawCard("총무", readings));
  for (let i = 0; i < friends; i++) match = addExample(match, readings);
  return startGame(match, 5000);
}

test("시작하면 첫 대결의 왕이 왕이고 나머지는 모두 도전자다", () => {
  const match = started(7);
  const board = boardOf(match);
  assert.equal(board.king.id, match.events[0].playerIds[0]);
  assert.equal(board.kingSince, 5000);
  assert.equal(board.challengers.length, 7);
  assert.ok(!board.challengers.some((player) => player.id === board.king.id));
  assert.deepEqual([board.watchers, board.exiles], [[], []]);
});

test("왕이었던 구경꾼과 사면된 구경꾼을 구분한다", () => {
  const match = started(3);
  const [oldKing] = match.events[0].playerIds;
  const [newKing, pardoned, exile] = match.players.filter((p) => p.id !== oldKing);
  const states: Record<string, PlayerState> = {
    [oldKing]: "watcher",
    [newKing.id]: "king",
    [pardoned.id]: "watcher",
    [exile.id]: "exile",
  };
  const later: Match = {
    game: { ...match.game, kingId: newKing.id },
    players: match.players.map((p) => ({ ...p, state: states[p.id] })),
    events: [
      ...match.events,
      { ...match.events[0], at: 9000, type: "coup-won", playerIds: [newKing.id, oldKing] },
    ],
  };
  const board = boardOf(later);
  assert.equal(board.king.id, newKing.id);
  assert.equal(board.kingSince, 9000);
  assert.deepEqual(board.challengers, []);
  assert.deepEqual(board.exiles.map((p) => p.id), [exile.id]);
  const wasKing = Object.fromEntries(board.watchers.map((p) => [p.id, p.wasKing]));
  assert.deepEqual(wasKing, { [oldKing]: true, [pardoned.id]: false });
});

test("시간은 1분 미만, 분, 시간으로 쓴다", () => {
  assert.deepEqual(
    [0, 59_999, 60_000, 3_599_999, 3_600_000, 7_300_000].map(duration),
    ["1분 미만", "1분 미만", "1분", "59분", "1시간", "2시간"],
  );
});
