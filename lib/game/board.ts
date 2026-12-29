import type { Match, PlayerState } from "./types.ts";

/** 왕이 바뀐 사건들. 첫 번째 참가자 번호가 새 왕이다. */
function crownings(match: Match) {
  return match.events.filter(
    ({ type }) => type === "crowned" || type === "coup-won",
  );
}

/** 게임판에 보여줄 왕, 도전자, 구경꾼, 귀양 간 사람 */
export function boardOf(match: Match) {
  const inState = (state: PlayerState) =>
    match.players.filter((player) => player.state === state);
  const crowned = crownings(match);
  return {
    king: match.players.find((player) => player.id === match.game.kingId)!,
    kingSince: crowned[crowned.length - 1].at,
    challengers: inState("challenger"),
    watchers: inState("watcher").map((player) => ({
      ...player,
      wasKing: crowned.some((event) => event.playerIds[0] === player.id),
    })),
    exiles: inState("exile"),
  };
}

/** 1시간이 넘으면 "N시간", 1분이 안 되면 "1분 미만" */
export function duration(ms: number) {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "1분 미만";
  return minutes < 60 ? `${minutes}분` : `${Math.floor(minutes / 60)}시간`;
}
