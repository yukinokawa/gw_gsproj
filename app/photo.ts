import type { PhotoResult } from "@/lib/ai/photo"; // 모양만 가져온다. 서버 코드는 들어오지 않는다

const SIDE = 1024;
const WAIT = 10_000;

/** 긴 변을 1024픽셀로 줄인 JPEG. 다시 그리므로 촬영 위치 같은 정보도 빠진다. */
async function shrink(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image;
    const ratio = Math.min(1, SIDE / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * ratio));
    canvas.height = Math.max(1, Math.round(h * ratio));
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#fff"; // 투명한 PNG의 바탕이 검게 되지 않게 한다
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((done, fail) =>
      canvas.toBlob(
        (blob) => (blob ? done(blob) : fail(new Error("줄이지 못함"))),
        "image/jpeg",
        0.85,
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 사진을 서버로 보내 읽은 결과를 받는다. 답을 받지 못했으면 null이다. 별명은 보내지 않는다. */
export async function analyze(file: File): Promise<PhotoResult | null> {
  try {
    const signal = AbortSignal.timeout(WAIT); // 줄이는 시간도 함께 잰다
    const response = await fetch("/api/card", {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: await shrink(file),
      signal,
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
