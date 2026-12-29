import { cardScore, type Kind, type Traits } from "./cards.ts";
import type { Card, Match, Player } from "./types.ts";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;

// PRD "확정한 값"의 예시 친구. 이 순서대로 들어온다.
const examples: ({ name: string; kind: Kind } & Traits)[] = [
  { name: "밥도둑", kind: "밥때만 오는 대감", expression: "활짝 웃음", pose: "브이", prop: "숟가락" },
  { name: "읽씹러", kind: "잠행 중인 암행어사", expression: "무표정", pose: "턱 괴기", prop: "이불" },
  { name: "지각왕", kind: "늦잠 자는 파발꾼", expression: "찡그림", pose: "없음", prop: "이불" },
  { name: "팀플유령", kind: "말만 앞선 선비", expression: "놀람", pose: "없음", prop: "없음" },
  { name: "마감요정", kind: "벼락치기 장원급제", expression: "놀람", pose: "턱 괴기", prop: "커피" },
  { name: "이모티콘", kind: "눈치 백단 내관", expression: "활짝 웃음", pose: "엄지 척", prop: "안경" },
  { name: "언제밥", kind: "말만 앞선 선비", expression: "무표정", pose: "팔짱", prop: "안경" },
];

/** 겹치지 않는 번호. crypto.randomUUID는 https가 아닌 주소에서 쓸 수 없어 직접 만든다. */
function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function join(
  card: Card,
  gameId: string,
  role: { host: boolean; example: boolean },
): Player {
  return { ...card, ...role, id: newId(), gameId, state: null, coupUsed: false };
}

/** 예시 친구가 쓰는 별명인지. 별명은 겹칠 수 없어서 방장이 쓰지 못하게 막는다. */
export function isExampleName(name: string) {
  return examples.some((example) => example.name === name.trim());
}

/** 참가자를 바꾸고 발표용 판인지 다시 정한다. */
function withPlayers(match: Match, players: Player[]): Match {
  const demo = players.some((player) => player.example);
  return { ...match, game: { ...match.game, demo }, players };
}

/** 방을 연다. 모으던 방이 있으면 방장의 카드만 바꾸고 목록은 남긴다. */
export function openRoom(match: Match | null, card: Card): Match {
  if (match?.game.status === "gathering") {
    const [host, ...others] = match.players;
    return withPlayers(match, [{ ...host, ...card }, ...others]);
  }
  const id = newId();
  return {
    game: {
      id,
      status: "gathering",
      startedAt: null,
      endedAt: null,
      demo: false,
      kingId: null,
    },
    players: [join(card, id, { host: true, example: false })],
    events: [],
  };
}

/** 아직 없는 예시 친구를 순서대로 한 명 넣는다. */
export function addExample(match: Match, readings: Record<Kind, string>): Match {
  const { game, players } = match;
  if (game.status !== "gathering" || players.length >= MAX_PLAYERS) return match;
  const next = examples.find(
    (example) => !players.some((player) => player.name === example.name),
  );
  if (!next) return match;
  const card: Card = {
    ...next,
    score: cardScore(next),
    reading: readings[next.kind],
    random: false,
  };
  return withPlayers(match, [
    ...players,
    join(card, game.id, { host: false, example: true }),
  ]);
}

/** 방장이 아닌 참가자를 뺀다. */
export function removePlayer(match: Match, id: string): Match {
  if (match.game.status !== "gathering") return match;
  return withPlayers(
    match,
    match.players.filter((player) => player.host || player.id !== id),
  );
}

export function canStart({ game, players }: Match) {
  return (
    game.status === "gathering" &&
    players.length >= MIN_PLAYERS &&
    players.length <= MAX_PLAYERS
  );
}
