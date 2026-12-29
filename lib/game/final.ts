import { crownings } from "./board.ts";
import { newId } from "./id.ts";
import type { GameEvent, Match } from "./types.ts";

const MAX_LINES = 6;
const MAX_UNUSED = 3;

/** 게임을 끝낸다. 이 순간의 왕이 승자다. */
export function endGame(match: Match, now: number): Match {
  const { game, players, events } = match;
  if (game.status !== "playing" || !game.kingId) return match;
  return {
    game: { ...game, status: "ended", endedAt: now },
    players,
    events: [
      ...events,
      {
        id: newId(),
        gameId: game.id,
        at: now,
        type: "ended",
        playerIds: [game.kingId],
        rolls: [],
        rerolls: [],
        line: null,
      },
    ],
  };
}

/**
 * 연표를 6줄 안으로 줄인다. 첫 왕과 종료, "외 N건"은 늘 쓰고,
 * 남은 3줄에 최근의 왕 교체부터 넣는다. 왕 교체가 모자라면 다른 최근 사건으로 채운다.
 */
export function shortTimeline(events: GameEvent[]) {
  if (events.length <= MAX_LINES) return { events, hidden: 0 };
  const middle = events.slice(1, -1).reverse();
  const isChange = (event: GameEvent) => event.type === "coup-won";
  const chosen = [
    ...middle.filter(isChange),
    ...middle.filter((event) => !isChange(event)),
  ].slice(0, MAX_LINES - 3);
  return {
    events: events.filter(
      (event, i) =>
        i === 0 || i === events.length - 1 || chosen.includes(event),
    ),
    hidden: middle.length - chosen.length,
  };
}

/** 최종 결과에 보여줄 승자, 가장 오래 왕이었던 사람, 연표, 역모를 쓰지 않은 사람 */
export function finalResult(match: Match) {
  const { game, players, events } = match;
  const find = (id: string) => players.find((player) => player.id === id)!;
  const crowned = crownings(match);
  // 한 사람이 왕인 기간은 한 판에 한 번뿐이다
  const reigns = crowned.map((event, i) => ({
    player: find(event.playerIds[0]),
    time: (crowned[i + 1]?.at ?? game.endedAt!) - event.at,
  }));
  const winner = reigns[reigns.length - 1];
  // 시간이 같으면 승자를 고른다
  const longest = reigns.reduce(
    (best, reign) => (reign.time > best.time ? reign : best),
    winner,
  );
  const unused = players.filter(
    (player) => player.state === "challenger" && !player.coupUsed,
  );
  return {
    winner,
    longest,
    /** 첫 왕이 끝까지 지켰는지 */
    neverFell: reigns.length === 1,
    timeline: shortTimeline(events),
    nameOf: (event: GameEvent) => find(event.playerIds[0]).name,
    unused: {
      names: unused.slice(0, MAX_UNUSED).map((player) => player.name),
      more: Math.max(0, unused.length - MAX_UNUSED),
    },
  };
}
