import { neon } from "@neondatabase/serverless";
import { addEntry, cleanEntry, listEntries } from "@/lib/guestbook";

const WAIT = 9_000; // 화면은 10초까지 기다린다
const SIZE_MAX = 4_000;

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL이 없다");
  return neon(url, { fetchOptions: { signal: AbortSignal.timeout(WAIT) } });
}

/** 실패한 원인은 서버 로그에만 남긴다. 남기려던 글은 적지 않는다. */
function failed(name: string, error: unknown) {
  console.error(`[방명록] ${name} 실패`, String(error));
  return Response.json({ error: "failed" }, { status: 502 });
}

export async function GET() {
  try {
    return Response.json({ entries: await listEntries(connect()) });
  } catch (error) {
    return failed("읽기", error);
  }
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > SIZE_MAX)
    return Response.json({ error: "too-large" }, { status: 413 });
  const body = cleanEntry((await request.json().catch(() => null))?.body);
  if (!body) return Response.json({ error: "bad-request" }, { status: 400 });
  try {
    const entry = await addEntry(connect(), body);
    return entry
      ? Response.json({ entry }, { status: 201 })
      : Response.json({ error: "too-many" }, { status: 429 });
  } catch (error) {
    return failed("남기기", error);
  }
}
