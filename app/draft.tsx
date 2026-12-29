import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { c, screens, type Go, type Screen } from "./copy";
export function Draft({ go }: { go: Go }) {
  const [open, set] = useState(false);
  return (
    <aside
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <button
        className="trigger"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {c.draft}
        {open ? <X size={15} /> : <ChevronDown size={15} />}
      </button>
      {open && (
        <nav>
          {(Object.keys(screens) as Screen[]).map((key) => (
            <button
              key={key}
              onClick={() => {
                go(key);
                set(false);
              }}
            >
              {screens[key]}
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}
