import type { Match } from "./types.ts";

/** 저장 창구. DB는 답이 늦게 오므로 1차부터 비동기로 쓴다. */
export type Store = {
  load(): Promise<Match | null>;
  save(match: Match): Promise<void>;
  clear(): Promise<void>;
};

/** 1차: 메모리. 새로고침하면 사라진다. */
export function memoryStore(): Store {
  let saved: Match | null = null;
  return {
    async load() {
      return structuredClone(saved);
    },
    async save(match) {
      saved = structuredClone(match);
    },
    async clear() {
      saved = null;
    },
  };
}
