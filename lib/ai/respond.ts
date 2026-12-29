const WAIT = 9_000; // 화면은 10초까지 기다린다

/** 제미나이에 물은 결과를 돌려준다. 실패한 원인은 서버 로그에만 남긴다. */
export async function respond(
  name: string,
  request: Request,
  work: (signal: AbortSignal) => Promise<object>,
) {
  const started = Date.now();
  const took = () => `${((Date.now() - started) / 1000).toFixed(1)}초`;
  try {
    const result = await work(
      AbortSignal.any([request.signal, AbortSignal.timeout(WAIT)]),
    );
    console.log(`[제미나이] ${name} 성공 (${took()})`, JSON.stringify(result));
    return Response.json(result);
  } catch (error) {
    console.error(`[제미나이] ${name} 실패 (${took()})`, String(error));
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
