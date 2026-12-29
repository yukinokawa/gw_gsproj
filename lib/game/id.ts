/** 겹치지 않는 번호. crypto.randomUUID는 https가 아닌 주소에서 쓸 수 없어 직접 만든다. */
export function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
