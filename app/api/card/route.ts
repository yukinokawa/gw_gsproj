import { readPhoto } from "@/lib/ai/photo";
import { respond } from "@/lib/ai/respond";

const SIZE_MAX = 2_000_000; // 긴 변 1024픽셀의 JPEG는 이보다 훨씬 작다

/** 줄인 JPEG를 받아 제미나이가 읽은 결과만 돌려준다. 이미지는 저장하지도 로그에 남기지도 않는다. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > SIZE_MAX)
    return Response.json({ error: "too-large" }, { status: 413 });
  const jpeg = new Uint8Array(await request.arrayBuffer());
  if (jpeg.length > SIZE_MAX)
    return Response.json({ error: "too-large" }, { status: 413 });
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8)
    return Response.json({ error: "not-jpeg" }, { status: 400 });
  return respond("사진 분석", request, (signal) => readPhoto(jpeg, signal));
}
