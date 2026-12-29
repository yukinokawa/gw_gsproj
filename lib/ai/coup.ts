import type { Seen } from "../game/cards.ts";
import { ask } from "./gemini.ts";
import { oneLine } from "./text.ts";

/** 형식이 어긋난 문구는 null이다. 화면이 준비된 문구로 바꾼다. */
export type CoupText = {
  taunt: string | null;
  won: string | null;
  lost: string | null;
};

const LINE_MAX = 30;
const line = (description: string) => ({ type: "string", description });
const fields = {
  taunt: line("역적이 전하에게 하는 도발 한마디"),
  won: line("역모가 성공했을 때의 속보 제목"),
  lost: line("역모가 실패해 역적이 귀양 갈 때의 속보 제목"),
};
const describe = ({ kind, expression, pose, prop }: Seen) =>
  `${kind} (표정: ${expression}, 포즈: ${pose}, 소품: ${prop})`;

const prompt = (challenger: Seen, king: Seen) =>
  `너는 조선 시대 단톡방의 속보 기자다. 역적이 전하의 왕 자리를 노리고 역모를 일으켰다. 문구 세 개를 써라.
역적: ${describe(challenger)}
전하: ${describe(king)}

조건
- 문구마다 띄어쓰기를 포함해 25자 이내의 한 줄이다.
- 사극 말투에 단톡방 유행어를 섞는다.
- 두 사람의 카드 종류나 표정, 포즈, 소품에서 떠오르는 습관과 상황으로 놀린다.
- 이름은 짓지 말고 "역적", "전하"나 카드 종류로 부른다.
- 도발은 역적이 전하에게 직접 하는 말이다. 속보는 신문 제목처럼 쓰고 "[속보]"는 붙이지 않는다.
- 성공 속보에는 역적이 왕이 된 것, 실패 속보에는 역적이 귀양 간 것이 드러나야 한다.
- 외모, 나이, 성별, 인종은 말하지 않는다.
- 아래는 말투의 예시다. 베끼지 말고 새로 쓴다.
  도발 "전하, 읽으셨으면 비키시지요" / 성공 "늦잠 잔 파발꾼, 왕좌엔 안 늦었다" / 실패 "벼락치기로 준비한 역모, 결과는 재수강"`;

export function cleanCoup(answer: unknown): CoupText {
  const { taunt, won, lost } = (answer ?? {}) as Record<string, unknown>;
  const clean = (value: unknown) =>
    oneLine(
      typeof value === "string" ? value.replace(/^\s*\[속보\]/, "") : value,
      LINE_MAX,
    );
  return { taunt: clean(taunt), won: clean(won), lost: clean(lost) };
}

export async function writeCoup(
  challenger: Seen,
  king: Seen,
  signal: AbortSignal,
) {
  return cleanCoup(await ask(prompt(challenger, king), fields, signal));
}
