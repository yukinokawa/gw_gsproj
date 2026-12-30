import type { Match } from "./types.ts";

/** 화면에 보인 문구를 사건에 남긴다. 이미 남긴 문구는 바꾸지 않는다. */
export function keepLine(match: Match, eventId: string, line: string): Match {
  return {
    ...match,
    events: match.events.map((event) =>
      event.id === eventId && event.line === null ? { ...event, line } : event,
    ),
  };
}
