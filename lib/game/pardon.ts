import { newId } from "./id.ts";
import type { Match } from "./types.ts";

/** 귀양 간 사람을 구경꾼으로 돌려보낸다. 역모는 이미 썼으므로 다시 도전할 수 없다. */
export function pardon(match: Match, playerId: string, now: number): Match {
  const { game, players, events } = match;
  const exile = players.find((player) => player.id === playerId);
  if (game.status !== "playing" || exile?.state !== "exile") return match;
  return {
    game,
    players: players.map((player) =>
      player === exile ? { ...player, state: "watcher" } : player,
    ),
    events: [
      ...events,
      {
        id: newId(),
        gameId: game.id,
        at: now,
        type: "pardoned",
        playerIds: [playerId],
        rolls: [],
        rerolls: [],
        line: null,
      },
    ],
  };
}
