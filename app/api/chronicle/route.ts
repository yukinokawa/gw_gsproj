import { parseDeeds, writeChronicle } from "@/lib/ai/chronicle";
import { respond } from "@/lib/ai/respond";

/** 사건의 종류, 시각, 관련된 카드 종류만 받는다. 자유롭게 쓴 글은 받지 않는다. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const deeds = parseDeeds(body?.deeds);
  if (!deeds) return Response.json({ error: "bad-request" }, { status: 400 });
  return respond("실록", request, (signal) => writeChronicle(deeds, signal));
}
