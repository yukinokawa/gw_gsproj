import { kinds, parseSeen, points, type Seen } from "../game/cards.ts";
import { ask, choice } from "./gemini.ts";

const ONE = "한 명";
const fields = {
  people: choice(["없음", ONE, "여러 명"], "그림 속 사람 수"),
  expression: choice(Object.keys(points.expression), "가장 가까운 표정"),
  pose: choice(Object.keys(points.pose), "손이나 팔의 포즈. 보기에 없으면 없음"),
  prop: choice(
    Object.keys(points.prop),
    "가장 눈에 띄는 소품 하나. 보기에 없으면 없음",
  ),
  kind: choice(kinds, "표정, 포즈, 소품, 분위기에 어울리는 카드 종류"),
  reading: { type: "string", description: "관상 풀이 한 문장" },
};
const prompt = `너는 조선 시대 관상쟁이다. 그림 속 인물의 표정, 포즈, 소품을 보기에서 고르고, 어울리는 카드 종류와 관상 풀이를 정해라.

풀이의 조건
- 띄어쓰기를 포함해 35자 이내의 한 문장이고, 반드시 "상이로다"로 끝난다.
- 그림에서 읽은 표정, 포즈, 소품에서 떠오르는 습관이나 상황을 친구끼리 놀리듯 쓴다. 단톡방, 과제, 약속, 밥처럼 요즘 일상에서 고른다.
- 외모, 나이, 성별, 인종은 말하지 않는다.
- 아래는 말투의 예시다. 문장도 소재도 베끼지 말고 새로 쓴다.
  "단톡방이 조용해지면 제일 먼저 이모티콘을 보낼 상이로다"
  "과제를 마감 전날 밤에야 처음 열어볼 상이로다"`;

export type PhotoResult = {
  /** 사람이 한 명이 아니면 null */
  seen: Seen | null;
  /** 형식이 어긋나면 null. 화면이 준비된 풀이로 바꾼다 */
  reading: string | null;
};

/** 40자 이내의 한 문장이고 "상이로다"로 끝나는 풀이만 받는다 */
export function cleanReading(value: unknown) {
  if (typeof value !== "string") return null;
  const text = value
    .trim()
    .replace(/^["“](.*)["”]$/, "$1") // 문장 전체를 감싼 따옴표
    .replace(/[.!\s]+$/, "");
  return text.endsWith("상이로다") &&
    [...text].length <= 40 &&
    !/[\n.!?](?=.)/.test(text)
    ? text
    : null;
}

export async function readPhoto(
  jpeg: Uint8Array,
  signal: AbortSignal,
): Promise<PhotoResult> {
  const answer = await ask(prompt, fields, signal, jpeg);
  const { people, reading } = (answer ?? {}) as Record<string, unknown>;
  if (people !== ONE) return { seen: null, reading: null };
  const seen = parseSeen(answer);
  if (!seen) throw new Error("보기에 없는 값이 왔습니다");
  return { seen, reading: cleanReading(reading) };
}
