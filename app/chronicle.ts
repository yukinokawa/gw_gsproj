import type { Match } from "@/lib/game/types";
import { askServer } from "./ask";
import { clock } from "./shared";

/** 받아 둔 실록. 그 뒤로 사건이 없었으면 다시 요청하지 않는다. */
const texts = new Map<string, Promise<string | null>>();

/** 하루의 실록. 종료 확인 창이 열릴 때 미리 부르고, 최종 결과에서 다시 부른다. */
export function chronicle({ events, players }: Match) {
  const deeds = events.filter((event) => event.type !== "ended");
  const key = deeds[deeds.length - 1].id;
  const known = texts.get(key);
  if (known) return known;
  const kindOf = (id: string) =>
    players.find((player) => player.id === id)!.kind;
  const text = askServer<{ chronicle: string | null }>("/api/chronicle", {
    // 별명은 보내지 않는다
    deeds: deeds.map(({ type, at, playerIds }) => ({
      type,
      time: clock(at),
      kinds: playerIds.map(kindOf),
    })),
  }).then((answer) => {
    if (!answer?.chronicle) texts.delete(key); // 다음에 다시 요청한다
    return answer?.chronicle ?? null;
  });
  texts.set(key, text);
  return text;
}
