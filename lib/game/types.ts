import type { Expression, Kind, Pose, Prop } from "./cards.ts";

// PRD "저장되는 것"의 판, 참가자, 사건 표와 같은 모양이다. 3차에 그대로 DB의 표가 된다.
export type Card = {
  name: string;
  kind: Kind;
  expression: Expression;
  pose: Pose;
  prop: Prop;
  score: number;
  reading: string;
  /** "하늘이 뽑은 카드"인지 */
  random: boolean;
};

export type PlayerState = "king" | "challenger" | "watcher" | "exile";

export type Player = Card & {
  id: string;
  gameId: string;
  host: boolean;
  example: boolean;
  /** 첫 대결 전에는 아직 상태가 없다 */
  state: PlayerState | null;
  coupUsed: boolean;
};

export type Game = {
  id: string;
  status: "gathering" | "playing" | "ended";
  startedAt: number | null;
  endedAt: number | null;
  /** 예시 친구가 있는 연습용 판인지 */
  demo: boolean;
  kingId: string | null;
};

export type Luck = { playerId: string; luck: number };

export type GameEvent = {
  id: string;
  gameId: string;
  at: number;
  type: "crowned" | "coup-won" | "coup-lost" | "pardoned" | "ended";
  playerIds: string[];
  rolls: (Luck & { total: number })[];
  /** 첫 대결이 동점일 때 다시 뽑은 운. 한 번에 한 묶음이다 */
  rerolls: Luck[][];
  /** 화면에 보인 문구. 역모는 도발과 속보를 줄바꿈으로 잇고, 종료는 실록이다. 나머지는 null이다 */
  line: string | null;
};

/** 저장 창구가 한 번에 읽고 쓰는 단위 */
export type Match = { game: Game; players: Player[]; events: GameEvent[] };
