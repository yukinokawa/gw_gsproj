import type { ReactNode } from "react";
import type { Kind } from "@/lib/game/cards";

// 얼굴 그림. 모양의 규칙은 docs/DESIGN.md의 "그림"에 있다.
const ink = "#1F1B16",
  paper = "#FFFBF1",
  red = "#B3261E",
  gold = "#C4922E",
  blue = "#4F7396";

type Size = number | string;
type Drawn = { size?: Size; label?: string };

function Svg({
  size = 44,
  label,
  view = "0 0 120 120",
  children,
}: Drawn & { view?: string; children: ReactNode }) {
  const [, , w, h] = view.split(" ").map(Number);
  return (
    <svg
      viewBox={view}
      className="art"
      style={{ height: size, aspectRatio: `${w} / ${h}` }}
      fill="none"
      stroke={ink}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {children}
    </svg>
  );
}

const head = <ellipse cx="60" cy="66" rx="27" ry="26" fill={paper} />;
const robe = (color: string) => (
  <>
    <path d="M14 121C16 100 34 92 60 92s44 8 46 29Z" fill={color} />
    <path d="M48 92l12 14 12-14" fill={paper} />
  </>
);
const dot = (x: number, y: number, r = 2.6) => (
  <circle cx={x} cy={y} r={r} fill={ink} stroke="none" />
);
/** 갓. y를 키우면 눌러쓴 모양이 된다 */
const gat = (y: number) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M42 42l4-25q14-5 28 0l4 25Z" fill={ink} />
    <ellipse cx="60" cy="43" rx="48" ry="7.5" fill={ink} />
  </g>
);
/** 사모. 뒤의 날개까지 그린다 */
const samo = (
  <>
    <path d="M34 42H10M86 42h24" strokeWidth={8} />
    <path d="M33 54c-1-14 4-19 11-20 1-10 7-14 16-14s15 4 16 14c7 1 12 6 11 20-17-8-37-8-54 0Z" fill={ink} />
  </>
);

type Look = {
  color: string;
  hat: ReactNode;
  face: ReactNode;
  /** 몸 앞에 드는 것 */
  prop?: ReactNode;
};
const looks: Record<Kind, Look> = {
  "눈치 백단 내관": {
    color: "#6F8F72",
    hat: (
      <>
        <path d="M32 55l3-23q3-10 25-10t25 10l3 23q-28-12-56 0Z" fill={ink} />
        <path d="M35 41q25-10 50 0" stroke={paper} strokeWidth={2} />
      </>
    ),
    face: (
      <>
        <ellipse cx="49" cy="65" rx="7" ry="6" fill="#fff" />
        <ellipse cx="71" cy="65" rx="7" ry="6" fill="#fff" />
        {dot(45.5, 65, 3)}
        {dot(67.5, 65, 3)}
        <path d="M55 81h9" />
      </>
    ),
  },
  "말만 앞선 선비": {
    color: "#C9D6DE",
    hat: gat(5),
    face: (
      <>
        <path d="M44 64q5-5 10 0M66 64q5-5 10 0" />
        <path d="M50 73h20q-1 14-10 14t-10-14Z" fill={red} />
      </>
    ),
    prop: <path d="M96 66l10-5M98 75h12M96 84l10 5" />,
  },
  "잠행 중인 암행어사": {
    color: "#4B5568",
    hat: gat(16),
    face: <path d="M44 71h10M66 71h10M54 82h12" />,
    prop: (
      <>
        <circle cx="86" cy="107" r="10" fill={gold} />
        <path d="M81 109q1-7 6-7l4 3-4 1v4" strokeWidth={2} />
        <text x="104" y="84" fontSize="20" fontWeight="700" fill={blue} stroke="none" textAnchor="middle">
          1
        </text>
      </>
    ),
  },
  "늦잠 자는 파발꾼": {
    color: "#B98E62",
    hat: (
      <>
        <path d="M53 36q-2-13 7-15 10 2 7 15" fill={ink} />
        <path d="M33 62c-1-17 9-26 27-26s28 9 27 26c-4-9-9-13-14-14-9 3-20 3-27 0-5 1-10 5-13 14Z" fill={ink} />
      </>
    ),
    face: (
      <>
        <path d="M43 67q5.5 5 11 0M66 67q5.5 5 11 0" />
        <ellipse cx="60" cy="79" rx="3.5" ry="3" fill={ink} />
      </>
    ),
    prop: (
      <>
        <path d="M6 121V98q0-9 9-9 11 5 22 0t23 0 23 0 22 0q9 0 9 9v23Z" fill="#8FA9CF" />
        <path d="M6 103h108" stroke={paper} strokeWidth={5} />
        <path d="M95 50h9l-9 10h9M105 28h11l-11 13h11" />
      </>
    ),
  },
  "벼락치기 장원급제": {
    color: "#5E86A8",
    hat: (
      <>
        {samo}
        <path d="M77 28q12-14 22-12" />
        <g strokeWidth={2} fill={red}>
          <circle cx="82" cy="21" r="5" />
          <circle cx="99" cy="15" r="6" />
          <circle cx="92" cy="28" r="4" />
        </g>
      </>
    ),
    face: (
      <>
        <circle cx="49" cy="66" r="7.5" fill="#fff" />
        <circle cx="71" cy="66" r="7.5" fill="#fff" />
        <path d="M43 64l3 1M43 69l3-1M77 64l-3 1M77 69l-3-1" stroke={red} strokeWidth={1.6} />
        {dot(49, 66, 2.2)}
        {dot(71, 66, 2.2)}
        <path d="M45 77.5q4 2 8 0M67 77.5q4 2 8 0" strokeWidth={2} />
        <path d="M52 84q2-3 4 0t4 0 4 0 4 0" strokeWidth={2.5} />
      </>
    ),
    prop: (
      <>
        <rect x="26" y="108" width="68" height="13" fill="#D9A441" />
        <rect x="32" y="97" width="58" height="11" fill={paper} />
        <path d="M38 97v11M34 108v13" strokeWidth={2} />
      </>
    ),
  },
  "밥때만 오는 대감": {
    color: "#8A6FA0",
    hat: (
      <>
        <path d="M42 34l-1-19 11 6 8-11 8 11 11-6-1 19Z" fill={ink} />
        <path d="M31 55l-5-25q10 6 19 2 8-5 15-12 7 7 15 12 9 4 19-2l-5 25q-29-13-58 0Z" fill={ink} />
        <path d="M31 38q10 3 17-2 7-4 12-9 5 5 12 9 7 5 17 2" stroke={paper} strokeWidth={2} />
      </>
    ),
    face: (
      <>
        <path d="M43 65q5.5-6 11 0M66 65q5.5-6 11 0" />
        <path d="M50 75q10 7 20 0" />
        <path d="M61 78v5q4 5 7 0v-6" fill="#E08A86" strokeWidth={2.5} />
      </>
    ),
    prop: (
      <>
        <path d="M38 105q4-15 22-15t22 15Z" fill="#fff" />
        <path d="M33 105h54q-3 16-14 16H47q-11 0-14-16Z" fill="#7FA39A" />
        <path d="M94 97q-5-6 0-11t0-11M105 97q-5-6 0-11" strokeWidth={2.5} />
      </>
    ),
  },
};

/** 면류관. 왕만 쓴다. 앞에 구슬 줄이 늘어진다 */
const crown = (
  <>
    <path d="M34 55l3-28h46l3 28q-26-9-52 0Z" fill={ink} />
    <path d="M36 47q24-8 48 0" stroke={gold} />
    <path d="M22 15h76l8 13H14Z" fill={ink} />
    <path d="M16 28h88" stroke={gold} strokeWidth={4} />
    <g stroke={gold} strokeWidth={4.5} strokeDasharray="0.1 6.5">
      <path d="M21 35v20M31 35v14M89 35v14M99 35v20" />
    </g>
  </>
);

/** 카드 종류의 상반신. king이면 같은 얼굴에 왕의 옷을 입는다. */
export function Portrait({
  kind,
  king = false,
  ...drawn
}: Drawn & { kind: Kind; king?: boolean }) {
  const { color, hat, face, prop } = looks[kind];
  return (
    <Svg {...drawn}>
      {robe(king ? red : color)}
      {king && (
        <>
          <circle cx="60" cy="112" r="8" fill={gold} />
          <path d="M57 113q3-6 6-1" strokeWidth={2} />
        </>
      )}
      {head}
      {face}
      {king ? crown : hat}
      {!king && prop}
    </Svg>
  );
}

/** 목록에 쓰는 작은 얼굴 */
export function Avatar({ kind, ...drawn }: Drawn & { kind: Kind }) {
  return (
    <span className="avatar">
      <Portrait kind={kind} {...drawn} />
    </span>
  );
}

/** 화면 1의 왕. 아직 누구도 아니다. */
export function AnyKing(drawn: Drawn) {
  return (
    <Svg {...drawn}>
      {robe(red)}
      <circle cx="60" cy="112" r="8" fill={gold} />
      {head}
      <path d="M43 61l10 2M77 61l-10 2" />
      {dot(49, 69, 3)}
      {dot(71, 69, 3)}
      <path d="M50 80q5-4 10 0 5-4 10 0" />
      <path d="M57 86l3 7 3-7Z" fill={ink} />
      {crown}
    </Svg>
  );
}

/** 귀양지의 섬 */
export function Island(drawn: Drawn) {
  return (
    <Svg {...drawn}>
      <path d="M96 84V50" strokeWidth={5} />
      <path d="M80 54q2-12 16-13 14 1 17 13Z" fill="#6F8F72" />
      <path d="M12 102q12-23 48-23t50 23Z" fill="#D8BE8A" />
      <path d="M34 92q2-20 20-20t20 20Z" fill={paper} />
      <path d="M48 32q-1-9 6-10 8 1 6 10" fill={ink} />
      <ellipse cx="54" cy="54" rx="22" ry="21" fill={paper} />
      <path d="M33 47q3-16 21-16t21 16q-9-8-21-8t-21 8Z" fill={ink} />
      <path d="M40 54h9M59 54h9M48 68q6-5 12 0" />
      <path d="M44 57v9M64 57v9" stroke="#5E86C8" strokeWidth={4} />
      <path d="M4 104q7-6 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0M18 114q7-6 14 0t14 0 14 0 14 0 14 0 14 0" stroke={blue} />
    </Svg>
  );
}

/** 돋보기를 든 관상쟁이 */
export function Appraiser(drawn: Drawn) {
  return (
    <Svg {...drawn}>
      {robe("#A89B86")}
      {head}
      <path d="M36 52l5-24q19-8 38 0l5 24q-24-8-48 0Z" fill={ink} />
      <path d="M42 60q5-4 10-1" />
      {dot(48, 67)}
      <path d="M47 80q6-5 13 0 6-5 13 0l-4 9q-2 14-9 18-7-4-9-18Z" fill="#fff" />
      <circle cx="75" cy="67" r="14" fill="#E3EDF2" strokeWidth={4} />
      {dot(75, 67, 5)}
      <path d="M85 78l14 18" strokeWidth={6} />
    </Svg>
  );
}

/** 얼굴을 찾지 못했을 때의 빈 족자 */
export function Nobody(drawn: Drawn) {
  return (
    <Svg {...drawn}>
      <rect x="24" y="16" width="72" height="88" fill={paper} />
      <path d="M16 16h88M16 104h88" strokeWidth={7} />
      <ellipse cx="60" cy="60" rx="19" ry="19" strokeDasharray="5 7" />
      <path d="M36 92q4-11 24-11t24 11" strokeDasharray="5 7" />
      <path d="M55 56q0-6 5.5-6t5.5 5q0 4-5.5 6v3" />
      {dot(60.5, 70, 2)}
    </Svg>
  );
}
