import type { Kind } from "@/lib/game/cards";
import { arts } from "./art";

// 첫 대결부터는 아직 시안이다. 1-3부터 실제 데이터로 바꾸면서 지운다.
const person = (name: string, role: Kind, score: number) => ({
  name,
  role,
  score,
  ...arts[role],
});
export const people = [
  person("밥도둑", "밥때만 오는 대감", 12),
  person("읽씹러", "잠행 중인 암행어사", 11),
  person("지각왕", "늦잠 자는 파발꾼", 10),
  person("총무", "눈치 백단 내관", 9),
  person("팀플유령", "말만 앞선 선비", 8),
  person("과탑", "벼락치기 장원급제", 7),
  person("새내기", "말만 앞선 선비", 6),
  person("야행성", "늦잠 자는 파발꾼", 5),
];
export const king = (i?: number) =>
  String.raw`     _   _
    ( \_/ )
   _|_____|_
  (  ${i === undefined ? "O   O" : people[i].face.slice(1, -1)}  )
   \   ${i === undefined ? "o" : " "}   /
  __|-----|__
 /  | KING |  \ `.trimEnd();
export const faces = ["( -_-)", "( ._.)", "( ^o^)"];
export const island = String.raw`   ( T_T )
~~/_______\~~
 ~~~  ~~~~`;
export const initial = [0, 1, 2, 3, 4],
  clock = "05:25:00";
export const ranks = [
  [1, 18, 29],
  [0, 14, 26],
  [3, 15, 24],
  [2, 7, 17],
  [4, 3, 11],
  [5, 3, 10],
  [6, 2, 8],
  [7, 1, 6],
];
export const fights = {
  host: {
    a: [3, 13, 22],
    b: [0, 2, 14],
    won: true,
    line: "밥도둑, 15분 천하로 막 내려",
  },
  ghost: { a: [4, 6, 14], b: [0, 9, 21], won: false },
} as const;
export const timeline = [
    ["13:00", "읽씹러 첫 왕이 됨"],
    ["15:30", "지각왕 역모 실패, 귀양"],
    ["18:20", "밥도둑 역모 성공, 새 왕"],
    ["19:00", "지각왕 사면, 구경꾼으로"],
    ["23:50", "총무 역모 성공, 새 왕"],
    ["24:00", "왕조 멸망"],
  ],
  longest = "밥도둑 5시간 30분";
