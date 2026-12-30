<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 프로젝트 문서

- PRD, 기획, 작업 로그는 `docs/`에서 관리한다. 작업 전에 `docs/README.md`와 `docs/logs/`의 최신 로그를 읽는다.
- 문서끼리 다르면 `docs/PRD.md`를 따른다.
- 화면, 색, 글꼴, 그림, 문구를 만들거나 고치기 전에 `docs/DESIGN.md`를 읽고 따른다. 모양을 바꿀 때는 `DESIGN.md`를 먼저 고친다. `docs/REF_DESIGN.md`(토스)는 참고 자료일 뿐 기준이 아니다.
- 의미 있는 작업을 마치면 `docs/logs/YYYY-MM-DD.md`에 한 일, 결정과 이유, 확인 결과, 남은 일을 적는다.
- 기능이나 규칙이 바뀌면 PRD도 함께 고친다.
- 개발 중 사용자의 선택이 필요한 부분(PRD에 없거나 여러 방법이 있고 결과가 달라지는 것)은 임의로 정하지 말고, 진행하기 전에 선택지와 추천안을 알린다. 정해진 내용은 그날 로그의 "결정과 이유"에 적는다.
