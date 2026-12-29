import { useEffect, useRef, useState } from "react";
import { c, type Go, type Screen } from "./copy";
import { people, initial, king, clock, island } from "./mock";
import { Art, Heading, Meter } from "./shared";
export function Lobby({
  go,
  locked,
  start,
}: {
  go: Go;
  locked: boolean;
  start: (ids: number[]) => void;
}) {
  const [ids, set] = useState(locked ? [1, 3] : initial),
    [text, input] = useState("");
  function add() {
    const remaining = people.map((_, i) => i).filter((i) => !ids.includes(i)),
      matches = remaining.filter((i) => text.includes(people[i].name));
    set([...ids, ...(matches.length ? matches : remaining.slice(0, 1))]);
    input("");
  }
  return (
    <div className="screen">
      <Heading back={() => go("card")}>{c.room}</Heading>
      <div className="flex items-center gap-4">
        <b>
          {c.count} {ids.length} / 8
        </b>
        <Meter value={ids.length} max={8} />
      </div>
      <ul>
        {ids.map((i) => (
          <li className="row" key={i}>
            <Art>{people[i].face}</Art>
            <b>{people[i].name}</b>
            {i === 3 ? (
              <span className="ml-auto px-3">{c.host}</span>
            ) : (
              <button
                className="plain ml-auto px-3"
                onClick={() => set(ids.filter((id) => id !== i))}
              >
                {c.remove}
              </button>
            )}
          </li>
        ))}
        {ids.length < 8 && <li className="note py-3">{c.empty}</li>}
      </ul>
      <div className="flex gap-1">
        <textarea
          aria-label={c.paste}
          placeholder={c.paste}
          value={text}
          onChange={(e) => input(e.target.value)}
        />
        <button
          className="!w-16"
          disabled={!text.trim() || ids.length === 8}
          onClick={add}
        >
          {c.add}
        </button>
      </div>
      <div>
        <button
          onClick={() =>
            set(ids.length === 5 ? people.map((_, i) => i) : initial)
          }
        >
          {c.fill}
        </button>
        <p className="note mt-2">{c.demo}</p>
      </div>
      <p className="note text-balance">{c.lock}</p>
      <footer>
        <button
          className="primary"
          disabled={ids.length < 3}
          onClick={() => start(ids)}
        >
          {c.start}
        </button>
        <p className="mt-2">{c.hint}</p>
      </footer>
    </div>
  );
}
function Confirm({ id, close, go }: { id: number; close: () => void; go: Go }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-labelledby="question">
      <div className="stack">
        <h2 id="question">{id < 0 ? c.endQ : people[id].name + c.confirm}</h2>
        {id >= 0 && (
          <>
            <p>{c.warning}</p>
            <Art size={25}>{String.raw`(>_<)9`}</Art>
            <p>{c.guts}</p>
          </>
        )}
        <button
          className="primary"
          onClick={() => go(id < 0 ? "final" : id === 3 ? "host" : "ghost")}
        >
          {id < 0 ? c.end : c.begin}
        </button>
        <button onClick={close}>{c.cancel}</button>
      </div>
    </dialog>
  );
}
export function Board({ go, screen }: { go: Go; screen: Screen }) {
  const [modal, show] = useState<number | null>(
      screen === "confirm" ? 3 : screen === "end" ? -1 : null,
    ),
    [free, pardon] = useState(false),
    [toast, notify] = useState(false);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => notify(false), 2300);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div className="screen board">
      <div className="flex items-center justify-between border-b border-muted pb-3">
        <b>
          {c.clock} {clock}
        </b>
        <span className="note">{c.mood}</span>
      </div>
      <section className="scene">
        <div className="bubble">{c.menu}</div>
        <Art size={19}>{king(0)}</Art>
        <h1>{people[0].name}</h1>
        <b>
          {c.score} {people[0].score}
        </b>
        <p>{c.reign}</p>
      </section>
      <section>
        <h3>{c.challenge} 2</h3>
        {[3, 4].map((i) => (
          <div className="row" key={i}>
            <Art label={people[i].role}>{people[i].face}</Art>
            <b>{people[i].name}</b>
            <span>
              {people[i].score}
              {c.point}
            </span>
            <button className="mini" onClick={() => show(i)}>
              {c.coup}
            </button>
          </div>
        ))}
      </section>
      <section>
        <h3>
          {c.watch} {free ? 2 : 1}
        </h3>
        <div className="row">
          <b>{people[1].name}</b>
          <span className="note">{c.past}</span>
          <span>“{c.old}”</span>
        </div>
        {free && (
          <div className="row">
            <Art>{people[2].face}</Art>
            {people[2].name}
          </div>
        )}
      </section>
      {!free && (
        <section>
          <h3>{c.island} 1</h3>
          <div className="row py-2">
            <Art size={15}>{island}</Art>
            <div>
              {people[2].name}
              <p className="note">{c.wifi}</p>
            </div>
            <button
              className="mini"
              onClick={() => {
                pardon(true);
                notify(true);
              }}
            >
              {c.free}
            </button>
          </div>
        </section>
      )}
      <footer>
        <p className="border-y border-muted py-2 tracking-tight">
          <b className="text-primary">{c.news}</b> {c.flash}
        </p>
        <button
          className="plain w-full note underline"
          onClick={() => show(-1)}
        >
          {c.end}
        </button>
      </footer>
      {toast && (
        <p className="toast" role="status">
          {c.thanks}
        </p>
      )}
      {modal !== null && (
        <Confirm id={modal} close={() => show(null)} go={go} />
      )}
    </div>
  );
}
