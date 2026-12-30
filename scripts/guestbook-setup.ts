// 방명록 표를 만든다. 이미 있으면 그대로 둔다: pnpm setup:guestbook
import { neon } from "@neondatabase/serverless";
import { createTable, listEntries } from "../lib/guestbook.ts";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error(".env.local에 DATABASE_URL이 없다");
  const sql = neon(url);
  await createTable(sql);
  console.log(`방명록 표 준비됨. 보이는 글 ${(await listEntries(sql)).length}개`);
}

void main();
