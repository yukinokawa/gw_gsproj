import type { Card } from "./types.ts";

// PRD "확정한 값"의 점수표
export const points = {
  expression: { "활짝 웃음": 5, 놀람: 4, 찡그림: 3, 무표정: 1 },
  pose: { "턱 괴기": 5, "엄지 척": 4, 브이: 3, 없음: 2, 팔짱: 1 },
  prop: { 이불: 5, 숟가락: 4, 커피: 3, 없음: 2, 안경: 1 },
} as const;

export const kinds = [
  "눈치 백단 내관",
  "말만 앞선 선비",
  "잠행 중인 암행어사",
  "늦잠 자는 파발꾼",
  "벼락치기 장원급제",
  "밥때만 오는 대감",
] as const;

export type Expression = keyof typeof points.expression;
export type Pose = keyof typeof points.pose;
export type Prop = keyof typeof points.prop;
export type Kind = (typeof kinds)[number];
export type Traits = { expression: Expression; pose: Pose; prop: Prop };
/** 사진에서 읽은 것 */
export type Seen = Traits & { kind: Kind };

export const NAME_MAX = 8;

export function traitPoints(traits: Traits) {
  return [
    points.expression[traits.expression],
    points.pose[traits.pose],
    points.prop[traits.prop],
  ];
}

export function cardScore(traits: Traits) {
  return traitPoints(traits).reduce((sum, point) => sum + point, 0);
}

function pick<T>(list: readonly T[], random: () => number) {
  return list[Math.floor(random() * list.length)];
}

/** AI의 답에서 보기에 있는 값만 받아들인다. 하나라도 다르면 null이다. */
export function parseSeen(answer: unknown): Seen | null {
  if (typeof answer !== "object" || answer === null) return null;
  const { expression, pose, prop, kind } = answer as Record<string, unknown>;
  const listed = (list: readonly string[], value: unknown) =>
    typeof value === "string" && list.includes(value);
  return listed(Object.keys(points.expression), expression) &&
    listed(Object.keys(points.pose), pose) &&
    listed(Object.keys(points.prop), prop) &&
    listed(kinds, kind)
    ? ({ expression, pose, prop, kind } as Seen)
    : null;
}

/** 읽은 것으로 카드를 만든다. 점수는 언제나 앱의 점수표로 매긴다. */
export function makeCard(
  name: string,
  seen: Seen,
  readings: Record<Kind, string>,
  random = false,
): Card {
  return {
    name: name.trim(),
    ...seen,
    score: cardScore(seen),
    reading: readings[seen.kind],
    random,
  };
}

/** 표정, 포즈, 소품, 카드 종류를 모두 무작위로 뽑는다 (F-04의 "하늘이 뽑은 카드") */
export function drawCard(
  name: string,
  readings: Record<Kind, string>,
  random: () => number = Math.random,
): Card {
  const seen: Seen = {
    expression: pick(Object.keys(points.expression) as Expression[], random),
    pose: pick(Object.keys(points.pose) as Pose[], random),
    prop: pick(Object.keys(points.prop) as Prop[], random),
    kind: pick(kinds, random),
  };
  return makeCard(name, seen, readings, true);
}
