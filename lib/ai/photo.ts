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
};
const prompt = `너는 조선 시대 관상쟁이다. 그림 속 인물의 표정, 포즈, 소품을 보기에서 고르고, 어울리는 카드 종류를 하나 정해라.
외모, 나이, 성별, 인종은 판단에 쓰지 않는다.`;

/** 사진에서 읽은 것. 사람이 한 명이 아니면 null이다. */
export async function readPhoto(
  jpeg: Uint8Array,
  signal: AbortSignal,
): Promise<Seen | null> {
  const answer = await ask(prompt, fields, signal, jpeg);
  if ((answer as { people?: unknown } | null)?.people !== ONE) return null;
  const seen = parseSeen(answer);
  if (!seen) throw new Error("보기에 없는 값이 왔습니다");
  return seen;
}
