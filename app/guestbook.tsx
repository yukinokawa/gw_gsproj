import { useCallback, useEffect, useState, type FormEvent } from "react";
import { cleanEntry, ENTRY_MAX, type Entry } from "@/lib/guestbook";
import { c, type Go } from "./copy";
import { clock, Heading } from "./shared";

const PATH = "/api/guestbook";
const WAIT = 10_000;

function day(at: number) {
  const time = new Date(at);
  return `${time.getMonth() + 1}월 ${time.getDate()}일 ${clock(at)}`;
}

export function Guestbook({ go }: { go: Go }) {
  const [entries, show] = useState<Entry[] | null>(null),
    [lost, lose] = useState(false),
    [text, write] = useState(""),
    [busy, wait] = useState(false),
    [problem, warn] = useState("");

  const load = useCallback(async () => {
    lose(false);
    try {
      const response = await fetch(PATH, {
        cache: "no-store",
        signal: AbortSignal.timeout(WAIT),
      });
      if (!response.ok) throw new Error();
      const { entries: loaded }: { entries: Entry[] } = await response.json();
      show(loaded);
    } catch {
      lose(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    wait(true);
    warn("");
    try {
      const response = await fetch(PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
        signal: AbortSignal.timeout(WAIT),
      });
      if (response.ok) {
        write("");
        await load();
      } else warn(response.status === 429 ? c.bookBusy : c.bookFailed);
    } catch {
      warn(c.bookFailed);
    }
    wait(false);
  }

  const length = [...text.trim()].length;
  return (
    <div className="screen">
      <div>
        <Heading back={() => go("home")}>{c.bookTitle}</Heading>
        <p className="mt-1 text-muted">{c.bookSub}</p>
      </div>
      <form className="stack" onSubmit={send}>
        <textarea
          className="field block resize-none"
          rows={3}
          aria-label={c.bookHint}
          aria-describedby="book-note"
          aria-invalid={length > ENTRY_MAX}
          placeholder={c.bookHint}
          value={text}
          readOnly={busy}
          onChange={(event) => write(event.target.value)}
        />
        <p className="note text-right tabular-nums">
          {length} / {ENTRY_MAX}
        </p>
        <p id="book-note" className="note">
          {c.bookNote}
        </p>
        <p role="alert" className="text-seal empty:hidden">
          {problem}
        </p>
        <button className="primary" disabled={busy || !cleanEntry(text)}>
          {busy ? c.bookSending : c.bookSend}
        </button>
      </form>
      <section className="stack">
        <h3>{c.bookList}</h3>
        {lost && (
          <div className="stack" role="alert">
            <p>{c.bookLost}</p>
            <button onClick={load}>{c.bookReload}</button>
          </div>
        )}
        {!entries && !lost && <p className="note">{c.bookLoading}</p>}
        {entries?.length === 0 && <p className="note">{c.bookEmpty}</p>}
        <ul className="stack">
          {entries?.map((entry) => (
            <li key={entry.id}>
              <p className="bubble max-w-full rounded-tl-[4px] [overflow-wrap:anywhere]">
                {entry.body}
              </p>
              <time
                className="note ml-1 tabular-nums"
                dateTime={new Date(entry.at).toISOString()}
              >
                {day(entry.at)}
              </time>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
