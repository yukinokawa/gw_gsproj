import { canStart } from "./room.ts";
import type { GameEvent, Luck, Match, Player } from "./types.ts";
import { newId } from "./id.ts";

export const LUCK_MAX = 20;

type Random = () => number;

function rollLuck(random: Random) {
  return 1 + Math.floor(random() * LUCK_MAX);
}

/** 운 1~5는 0(억까), 6~15는 1(무난), 16~20은 2(떡상) */
export function luckLevel(luck: number) {
  return luck <= 5 ? 0 : luck <= 15 ? 1 : 2;
}

/** 가장 높은 값을 가진 것들만 남긴다. */
function highest<T>(list: T[], value: (item: T) => number) {
  const top = Math.max(...list.map(value));
  return list.filter((item) => value(item) === top);
}

/** 첫 대결로 왕을 정하고 게임을 시작한다. 동점이면 한 명이 남을 때까지 운만 다시 뽑는다. */
export function startGame(
  match: Match,
  now: number,
  random: Random = Math.random,
): Match {
  if (!canStart(match)) return match;
  const rolls = match.players.map(({ id, score }) => {
    const luck = rollLuck(random);
    return { playerId: id, luck, total: score + luck };
  });
  const rerolls: Luck[][] = [];
  let tied: { playerId: string }[] = highest(rolls, (roll) => roll.total);
  while (tied.length > 1) {
    const round = tied.map(({ playerId }) => ({
      playerId,
      luck: rollLuck(random),
    }));
    rerolls.push(round);
    tied = highest(round, (roll) => roll.luck);
  }
  const kingId = tied[0].playerId;
  const crowned: GameEvent = {
    id: newId(),
    gameId: match.game.id,
    at: now,
    type: "crowned",
    playerIds: [kingId],
    rolls,
    rerolls,
    line: null,
  };
  return {
    game: { ...match.game, status: "playing", startedAt: now, kingId },
    players: match.players.map((player) => ({
      ...player,
      state: player.id === kingId ? "king" : "challenger",
    })),
    events: [crowned],
  };
}

export type RankRow = {
  rank: number;
  player: Player;
  luck: number;
  total: number;
  king: boolean;
};

/** 첫 대결의 순위표. 왕이 1위이고, 나머지는 합계 순서다. 합계가 같으면 순위도 같다. */
export function firstDuel(match: Match) {
  const crowned = match.events.find((event) => event.type === "crowned")!;
  const rows: RankRow[] = crowned.rolls
    .map(({ playerId, luck, total }) => ({
      rank: 0,
      player: match.players.find((player) => player.id === playerId)!,
      luck,
      total,
      king: playerId === crowned.playerIds[0],
    }))
    .sort((a, b) => b.total - a.total || Number(b.king) - Number(a.king));
  rows.forEach((row, i) => {
    row.rank = i > 1 && row.total === rows[i - 1].total ? rows[i - 1].rank : i + 1;
  });
  // 재추첨은 한 번마다 높은 운부터 적는다
  const rerolls = crowned.rerolls.map((round) =>
    round.map((roll) => roll.luck).sort((a, b) => b - a),
  );
  return { king: rows[0].player, rows, rerolls };
}
