/** AI가 쓴 한 줄을 다듬는다. 비었거나, 여러 줄이거나, 너무 길면 null이다. */
export function oneLine(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const text = value
    .trim()
    .replace(/^["“](.*)["”]$/, "$1") // 문장 전체를 감싼 따옴표
    .replace(/[.!\s]+$/, "");
  return text && !text.includes("\n") && [...text].length <= max ? text : null;
}
