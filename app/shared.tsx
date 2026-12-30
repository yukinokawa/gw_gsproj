import { ChevronLeft } from "lucide-react";
import { c } from "./copy";

/** 일하는 화면의 제목. 뒤로 버튼은 제목 위에 둔다. */
export function Heading({
  children,
  back,
}: {
  children: string;
  back?: () => void;
}) {
  return (
    <header>
      {back && (
        <button
          type="button"
          aria-label={c.back}
          className="plain -ml-3 w-11"
          onClick={back}
        >
          <ChevronLeft />
        </button>
      )}
      <h1>{children}</h1>
    </header>
  );
}
export function Meter({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="flex flex-1 gap-1" aria-hidden>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={
            "h-2 flex-1 rounded-full " +
            (i < value ? "bg-foreground" : "bg-fill")
          }
        />
      ))}
    </div>
  );
}
/** 13:05처럼 쓴 시각 */
export function clock(at: number) {
  const time = new Date(at);
  return [time.getHours(), time.getMinutes()]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}
