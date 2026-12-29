import type { Store } from "./store.ts";
import type { Match } from "./types.ts";

type Rule = (match: Match | null) => Match;

/**
 * 화면이 게임 규칙을 부르는 곳. 판을 불러와 규칙을 적용하고 저장한 뒤 새 판을 돌려준다.
 * 빠르게 두 번 눌러도 앞의 저장이 끝난 다음에 처리한다.
 */
export function createSession(store: Store) {
  let last: Promise<unknown> = Promise.resolve();
  return function play(rule: Rule): Promise<Match> {
    const turn = last.then(async () => {
      const next = rule(await store.load());
      await store.save(next);
      return next;
    });
    last = turn.catch(() => {});
    return turn;
  };
}
