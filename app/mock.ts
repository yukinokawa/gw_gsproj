export const people = [
  {
    name: "밥도둑",
    role: "밥때만 오는 대감",
    score: 12,
    face: "( ^q^ )",
    art: String.raw`   _____
  |     |
==============
  ( ^q^ )
 \_______/`,
  },
  {
    name: "읽씹러",
    role: "잠행 중인 암행어사",
    score: 11,
    face: "(#-_-#)",
    art: String.raw`    ___
   |   |
===========
  (#-_-#)   1
  /|   |\ `.trimEnd(),
  },
  {
    name: "지각왕",
    role: "늦잠 자는 파발꾼",
    score: 10,
    face: "( u_u )",
    art: String.raw`          z
        z
  ( u_u )
/~~~~~~~~~\ `.trimEnd(),
  },
  {
    name: "총무",
    role: "눈치 백단 내관",
    score: 9,
    face: "( <.< )",
    art: String.raw`   .---.
  _|___|_
  ( <.< )
  /|   |\ `.trimEnd(),
  },
  {
    name: "팀플유령",
    role: "말만 앞선 선비",
    score: 8,
    face: "( ^O^ )",
    art: String.raw`    ___
   |   |
===========
  ( ^O^ )  bla
  /|   |\  bla`,
  },
  {
    name: "과탑",
    role: "벼락치기 장원급제",
    score: 7,
    face: "( @_@ )",
    art: String.raw`    * *
  __\|/__
  ( @_@ )  D-0
  /|###|\ `.trimEnd(),
  },
];
people.push(
  { ...people[4], name: "새내기", score: 6 },
  { ...people[2], name: "야행성", score: 5 },
);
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
export const scores = [5, 3, 4],
  initial = [0, 1, 2, 3, 4],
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
  win: {
    a: [0, 17, 29],
    b: [1, 4, 15],
    won: true,
    line: "읽씹러, 5시간 20분 천하로 막 내려",
  },
  lose: { a: [2, 6, 16], b: [1, 9, 20], won: false },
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
