import { kinds, type Kind } from "../game/cards.ts";
import { ask } from "./gemini.ts";
import { oneLine } from "./text.ts";

const types = ["crowned", "coup-won", "coup-lost", "pardoned"] as const;
/** 사건 하나. 별명 대신 카드 종류만 있다. 역모는 [역적, 전하] 순서다. */
export type Deed = {
  type: (typeof types)[number];
  time: string;
  kinds: Kind[];
};

const DEEDS_MAX = 20; // 8명이면 최대 15건이다

/** 정한 모양의 사건 목록만 받는다. 하나라도 어긋나면 null이다. */
export function parseDeeds(value: unknown): Deed[] | null {
  if (!Array.isArray(value) || value.length > DEEDS_MAX) return null;
  const valid = value.every((deed) => {
    const people = deed?.type?.startsWith?.("coup-") ? 2 : 1;
    return (
      types.includes(deed?.type) &&
      typeof deed.time === "string" &&
      /^\d\d:\d\d$/.test(deed.time) &&
      Array.isArray(deed.kinds) &&
      deed.kinds.length === people &&
      deed.kinds.every((kind: unknown) => kinds.includes(kind as Kind))
    );
  });
  return valid && value[0]?.type === "crowned" ? value : null;
}

/** 사건을 사실 문장으로 적는다 */
export function tell({ type, time, kinds: [a, b] }: Deed) {
  const deeds = {
    crowned: `첫 대결에서 이긴 <${a}>, 첫 왕이 됨`,
    "coup-won": `<${a}>의 역모 성공. 왕이던 <${b}>, 쫓겨나 구경꾼이 됨`,
    "coup-lost": `<${a}>의 역모 실패, 귀양 감. <${b}>, 왕 자리를 지킴`,
    pardoned: `귀양 갔던 <${a}>, 사면되어 구경꾼이 됨`,
  };
  return `${time} ${deeds[type]}`;
}

// 역모는 한 사람에 한 번이라 많아야 일곱 번이다
const numbers = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱"];

function prompt(deeds: Deed[]) {
  const last = deeds.findLast(
    ({ type }) => type === "crowned" || type === "coup-won",
  )!;
  const count = (type: Deed["type"]) =>
    numbers[deeds.filter((deed) => deed.type === type).length];
  // 세는 일은 앱이 한다. AI가 세면 자주 틀린다
  const facts = [
    count("coup-won") && `왕이 ${count("coup-won")} 번 바뀜`,
    count("coup-lost") && `역적 ${count("coup-lost")} 명이 귀양 감`,
  ].filter(Boolean);
  return `너는 단톡방 왕조의 사관이다. 오늘 하루의 사건을 엮어 실록 한 문장을 써라.

오늘의 사건
${deeds.map(tell).join("\n")}
최후의 왕: <${last.kinds[0]}>
요약: ${facts.join(", ") || "역모가 한 번도 없었음"}

조건
- 띄어쓰기를 포함해 40자 이내의 짧은 한 문장이다. 중간에 마침표를 찍지 않는다.
- 이름은 최후의 왕 한 명만 쓴다. 다른 사람은 "역적들", "옛 왕"처럼 줄이고, 사건을 차례로 늘어놓지 않는다.
- 위에 적힌 사건만 쓴다. 없는 사건이나 없는 사람을 지어내지 않는다.
- 직접 세지 않는다. 횟수나 사람 수를 쓰려면 요약에 적힌 표현을 그대로 쓴다.
- 근엄한 실록 말투로 시작해 단톡방 말투로 끝낸다.
- 사람은 꺾쇠 안의 이름으로 부르고 꺾쇠는 쓰지 않는다. "카드"라는 말도 쓰지 않는다.
- 외모, 나이, 성별, 인종은 말하지 않는다.
- 아래는 길이와 말투의 예시다. 베끼지 말고 새로 쓴다.
  "옥좌의 주인이 자꾸 바뀌더니 결국 눈치 백단 내관이 앉았다 하더라 ㅋㅋ"
  "역적들이 귀양 가는 동안 말만 앞선 선비는 꿈쩍도 안 했다 실화냐"`;
}

export function cleanChronicle(value: unknown) {
  const text = oneLine(value, 60);
  return text && !/[.!?](?=\s)/.test(text) ? text.replace(/[<>]/g, "") : null;
}

export async function writeChronicle(deeds: Deed[], signal: AbortSignal) {
  const answer = await ask(
    prompt(deeds),
    { chronicle: { type: "string", description: "실록 한 문장" } },
    signal,
  );
  const written = (answer as { chronicle?: unknown })?.chronicle;
  const chronicle = cleanChronicle(written);
  if (!chronicle) console.warn("[제미나이] 형식에 맞지 않는 실록", written);
  return { chronicle };
}
