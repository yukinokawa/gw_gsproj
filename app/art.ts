import type { Kind } from "@/lib/game/cards";

// 카드 6종의 얼굴 그림 (화면기획서 2-4)
export const arts: Record<Kind, { face: string; art: string }> = {
  "밥때만 오는 대감": {
    face: "( ^q^ )",
    art: String.raw`   _____
  |     |
==============
  ( ^q^ )
 \_______/`,
  },
  "잠행 중인 암행어사": {
    face: "(#-_-#)",
    art: String.raw`    ___
   |   |
===========
  (#-_-#)   1
  /|   |\ `.trimEnd(),
  },
  "늦잠 자는 파발꾼": {
    face: "( u_u )",
    art: String.raw`          z
        z
  ( u_u )
/~~~~~~~~~\ `.trimEnd(),
  },
  "눈치 백단 내관": {
    face: "( <.< )",
    art: String.raw`   .---.
  _|___|_
  ( <.< )
  /|   |\ `.trimEnd(),
  },
  "말만 앞선 선비": {
    face: "( ^O^ )",
    art: String.raw`    ___
   |   |
===========
  ( ^O^ )  bla
  /|   |\  bla`,
  },
  "벼락치기 장원급제": {
    face: "( @_@ )",
    art: String.raw`    * *
  __\|/__
  ( @_@ )  D-0
  /|###|\ `.trimEnd(),
  },
};

/** 왕관을 쓴 얼굴. 종류를 주지 않으면 화면 1의 왕이다. 가슴의 글자는 네 칸이다. */
export const king = (kind?: Kind, chest = "KING") =>
  String.raw`     _   _
    ( \_/ )
   _|_____|_
  (  ${kind ? arts[kind].face.slice(1, -1) : "O   O"}  )
   \   ${kind ? " " : "o"}   /
  __|-----|__
 /  | ${chest} |  \ `.trimEnd();

/** 귀양지의 섬 */
export const island = String.raw`   ( T_T )
~~/_______\~~
 ~~~  ~~~~`;

/** 화면 1에서 답글을 다는 신하들 */
export const faces = ["( -_-)", "( ._.)", "( ^o^)"];

/** 돋보기를 든 관상쟁이 (화면기획서 2-2) */
export const appraiser = String.raw` .---.
( o.o )
 > ^ <Q`;

/** 얼굴을 찾지 못했을 때 (화면기획서 "예외 상황") */
export const nobody = String.raw`.---------.
|  ?   ?  |
|    ?    |
'---------'`;
