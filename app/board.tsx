import { useEffect, useRef, useState } from "react";
import {
  canStart,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/lib/game/room";
import type { Match } from "@/lib/game/types";
import { arts, king } from "./art";
import { c, type Go } from "./copy";
import { people, clock, island } from "./mock";
import { Art, Heading, Meter } from "./shared";
export function Lobby({
  go,
  match,
  fill,
  remove,
  start,
}: {
  go: Go;
  match: Match;
  fill: () => void;
  remove: (id: string) => void;
  start: () => void;
}) {
  const { players } = match,
    full = players.length === MAX_PLAYERS;
  return (
    <div className="screen">
      <Heading back={() => go("card")}>{c.room}</Heading>
      <div className="flex items-center gap-4">
        <b>
          {c.count} {players.length} / {MAX_PLAYERS}
        </b>
        <Meter value={players.length} max={MAX_PLAYERS} />
      </div>
      <ul>
        {players.map((player) => (
          <li className="row" key={player.id}>
            <Art>{arts[player.kind].face}</Art>
            <b>{player.name}</b>
            {player.host ? (
              <span className="ml-auto px-3">{c.host}</span>
            ) : (
              <button
                className="plain ml-auto px-3"
                aria-label={`${player.name} ${c.remove}`}
                onClick={() => remove(player.id)}
              >
                {c.remove}
              </button>
            )}
          </li>
        ))}
        {!full && <li className="note py-3">{c.empty}</li>}
      </ul>
      <div>
        <button disabled={full} onClick={fill}>
          {c.fill}
        </button>
        <p className="note mt-2">{c.demo}</p>
      </div>
      <p className="note text-balance">{c.lock}</p>
      <footer>
        <button className="primary" disabled={!canStart(match)} onClick={start}>
          {c.start}
        </button>
        <p className="mt-2 text-balance" aria-live="polite">
          {players.length < MIN_PLAYERS ? c.few : full ? c.full : c.hint}
        </p>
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
export function Board({ go }: { go: Go }) {
  const [modal, show] = useState<number | null>(null),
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
        <Art size={19}>{king(people[0].role)}</Art>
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
