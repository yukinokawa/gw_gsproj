import type { CoupText } from "@/lib/ai/coup"; // 모양만 가져온다. 서버 코드는 들어오지 않는다
import type { Player } from "@/lib/game/types";

const WAIT = 10_000;
/** 받아 둔 문구. 왕이 그대로면 다시 요청하지 않는다. 기다리는 중이면 null이다. */
const texts = new Map<string, CoupText | null>();

const keyOf = (challenger: Player, king: Player) =>
  `${challenger.id} ${king.id}`;
/** 별명은 보내지 않는다 */
const traits = ({ kind, expression, pose, prop }: Player) => ({
  kind,
  expression,
  pose,
  prop,
});

/** 확인 창이 열릴 때 미리 요청한다. 실패하면 다음에 열 때 다시 요청한다. */
export async function prepareCoup(challenger: Player, king: Player) {
  const key = keyOf(challenger, king);
  if (texts.has(key)) return;
  texts.set(key, null);
  try {
    const response = await fetch("/api/coup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challenger: traits(challenger),
        king: traits(king),
      }),
      signal: AbortSignal.timeout(WAIT),
    });
    if (!response.ok) throw new Error(String(response.status));
    texts.set(key, await response.json());
  } catch {
    texts.delete(key);
  }
}

/** 지금까지 받은 문구. 아직 없으면 null이고, 화면은 기다리지 않는다. */
export function coupText(challenger: Player, king: Player) {
  return texts.get(keyOf(challenger, king)) ?? null;
}
