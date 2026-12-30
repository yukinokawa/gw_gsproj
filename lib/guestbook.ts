export const ENTRY_MAX = 100;

export type Entry = { id: string; body: string; at: number };

/** DB에 묻는 함수. 값은 문장에 끼워 넣지 않고 따로 보낸다. */
type Sql = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<Record<string, unknown>[]>;

/** 남길 글을 한 줄로 다듬는다. 비었거나 100자를 넘으면 null이다. */
export function cleanEntry(value: unknown) {
  if (typeof value !== "string") return null;
  const text = value
    .toWellFormed()
    .replace(/\s+/g, " ")
    .replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "") // 제어 문자와 글 방향을 뒤집는 문자
    .trim();
  const visible = /[\p{L}\p{N}\p{P}\p{S}]/u.test(text);
  return visible && [...text].length <= ENTRY_MAX ? text : null;
}

export async function createTable(sql: Sql) {
  await sql`
    create table if not exists guestbook (
      id bigint generated always as identity primary key,
      body text not null check (char_length(body) between 1 and 100),
      created_at timestamptz not null default now()
    )`;
  await sql`
    create index if not exists guestbook_created_at on guestbook (created_at)`;
}

/** 최신 글 50개. 새 글이 먼저다. */
export async function listEntries(sql: Sql) {
  return (await sql`
    select id::text, body, (extract(epoch from created_at) * 1000)::float8 as at
    from guestbook order by guestbook.id desc limit 50`) as Entry[];
}

/**
 * 글을 남긴다. 도배로 보이면 저장하지 않고 null이다.
 * 방문자를 알아보지 않으므로 모두 합쳐 1분에 10개, 같은 글은 10분에 한 번만 받는다.
 */
export async function addEntry(sql: Sql, body: string) {
  const [entry] = await sql`
    insert into guestbook (body)
    select ${body}::text
    where (
      select count(*) from guestbook
      where created_at > now() - interval '1 minute'
    ) < 10
    and not exists (
      select 1 from guestbook
      where body = ${body}::text and created_at > now() - interval '10 minutes'
    )
    returning id::text, body, (extract(epoch from created_at) * 1000)::float8 as at`;
  return (entry as Entry | undefined) ?? null;
}
