import type { Store } from "./store.ts";
import type { Match } from "./types.ts";

type Rule = (match: Match | null) => Match;

/**
 * 화면이 게임 규칙을 부르는 곳.
 * 빠르게 두 번 눌러도 앞의 저장이 끝난 다음에 처리한다.
 */
export function createSession(store: Store) {
  let last: Promise<unknown> = Promise.resolve();
  function queue<T>(work: () => Promise<T>): Promise<T> {
    const turn = last.then(work);
    last = turn.catch(() => {});
    return turn;
  }
  return {
    /** 판을 불러와 규칙을 적용하고 저장한 뒤 새 판을 돌려준다. */
    play: (rule: Rule) =>
      queue(async () => {
        const next = rule(await store.load());
        await store.save(next);
        return next;
      }),
    /** 새 판을 시작할 수 있게 지난 판을 지운다. */
    reset: () => queue(() => store.clear()),
  };
}
