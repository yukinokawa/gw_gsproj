import { writeCoup } from "@/lib/ai/coup";
import { respond } from "@/lib/ai/respond";
import { parseSeen } from "@/lib/game/cards";

/** 두 카드의 종류, 표정, 포즈, 소품만 받는다. 보기에 없는 글은 받지 않는다. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const challenger = parseSeen(body?.challenger),
    king = parseSeen(body?.king);
  if (!challenger || !king)
    return Response.json({ error: "bad-request" }, { status: 400 });
  return respond("역모 문구", request, (signal) =>
    writeCoup(challenger, king, signal),
  );
}
