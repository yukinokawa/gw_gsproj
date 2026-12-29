const WAIT = 10_000;

/** 이 앱의 서버에 묻는다. 실패하면 null이고, 화면은 준비된 문구를 쓴다. */
export async function askServer<T>(
  path: string,
  body: object,
): Promise<T | null> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(WAIT),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
