import { ChevronLeft } from "lucide-react";
import { c } from "./copy";
export function Art({
  children,
  size = 18,
  label,
}: {
  children: string;
  /** 픽셀 수, 또는 화면 높이에 맞춰 바뀌는 CSS 값 */
  size?: number | string;
  label?: string;
}) {
  return (
    <>
      <pre aria-hidden="true" className="font-mono" style={{ fontSize: size }}>
        {children}
      </pre>
      {label && <span className="sr-only">{label}</span>}
    </>
  );
}
export function Rule() {
  return (
    <div className="rule" aria-hidden>
      <i />
    </div>
  );
}
export function Heading({
  children,
  back,
}: {
  children: string;
  back?: () => void;
}) {
  return (
    <header className="relative">
      {back && (
        <button
          aria-label={c.back}
          className="plain absolute left-0 top-0 w-10"
          onClick={back}
        >
          <ChevronLeft />
        </button>
      )}
      <h1>{children}</h1>
      <Rule />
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
            "h-3 flex-1 border border-muted " +
            (i < value ? "bg-foreground" : "")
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
