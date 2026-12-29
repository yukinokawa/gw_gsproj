import { readPhoto } from "@/lib/ai/photo";

const SIZE_MAX = 2_000_000; // 긴 변 1024픽셀의 JPEG는 이보다 훨씬 작다
const WAIT = 9_000; // 화면은 10초까지 기다린다

/** 줄인 JPEG를 받아 제미나이가 읽은 결과만 돌려준다. 이미지는 저장하지도 로그에 남기지도 않는다. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > SIZE_MAX)
    return Response.json({ error: "too-large" }, { status: 413 });
  const jpeg = new Uint8Array(await request.arrayBuffer());
  if (jpeg.length > SIZE_MAX)
    return Response.json({ error: "too-large" }, { status: 413 });
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8)
    return Response.json({ error: "not-jpeg" }, { status: 400 });
  const started = Date.now();
  const took = () => `${((Date.now() - started) / 1000).toFixed(1)}초`;
  try {
    const result = await readPhoto(
      jpeg,
      AbortSignal.any([request.signal, AbortSignal.timeout(WAIT)]),
    );
    console.log(`[제미나이] 사진 분석 성공 (${took()})`, JSON.stringify(result));
    return Response.json(result);
  } catch (error) {
    console.error(`[제미나이] 사진 분석 실패 (${took()})`, String(error));
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
