import { useEffect, useRef, useState } from "react";
import {
  canStart,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/lib/game/room";
import { boardOf, duration } from "@/lib/game/board";
import type { Match, Player } from "@/lib/game/types";
import { arts, island, king } from "./art";
import { chronicle } from "./chronicle";
import { prepareCoup } from "./coup";
import { c, type Go } from "./copy";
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
function Confirm({
  about,
  close,
  confirm,
}: {
  about: Player | "end";
  close: () => void;
  confirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-labelledby="question">
      <div className="stack">
        <h2 id="question">{about === "end" ? c.endQ : about.name + c.confirm}</h2>
        {about !== "end" && (
          <>
            <p>{c.warning}</p>
            <Art size={25}>{String.raw`(>_<)9`}</Art>
            <p>{c.guts}</p>
          </>
        )}
        <button
          className="primary"
          onClick={confirm}
        >
          {about === "end" ? c.end : c.begin}
        </button>
        <button onClick={close}>{c.cancel}</button>
      </div>
    </dialog>
  );
}
/** 즉위한 뒤 지난 시간. 화면을 켜 두어도 바뀌도록 10초마다 다시 센다. */
function Reign({ since }: { since: number }) {
  const [now, tick] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 10_000);
    return () => clearInterval(t);
  }, []);
  const passed = now - since;
  return (
    <p>
      {passed < 60_000
        ? c.enthroned
        : `${c.reign} ${duration(passed)}${c.reigning}`}
    </p>
  );
}
export function Board({
  match,
  coup,
  pardon,
  end,
}: {
  match: Match;
  coup: (challengerId: string) => void;
  pardon: (playerId: string) => void;
  end: () => void;
}) {
  const { king: ruler, kingSince, challengers, watchers, exiles } =
    boardOf(match);
  const [modal, show] = useState<Player | "end" | null>(null),
    [thanks, thank] = useState(0); // 사면한 횟수. 0이면 인사말이 없다
  useEffect(() => {
    if (!thanks) return;
    const t = setTimeout(() => thank(0), 2300);
    return () => clearTimeout(t);
  }, [thanks]);
  return (
    <div className="screen board">
      <section className="scene">
        <Art size={19} label={ruler.kind}>
          {king(ruler.kind)}
        </Art>
        <h1>{ruler.name}</h1>
        <b>
          {c.score} {ruler.score}
        </b>
        <Reign since={kingSince} />
      </section>
      <section>
        <h3>
          {c.challenge} {challengers.length}
        </h3>
        {challengers.map((player) => (
          <div className="row" key={player.id}>
            <Art label={player.kind}>{arts[player.kind].face}</Art>
            <b>{player.name}</b>
            <span>
              {player.score}
              {c.point}
            </span>
            {!player.coupUsed && (
              <button
                className="mini"
                aria-label={`${player.name} ${c.coup}`}
                onClick={() => {
                  prepareCoup(player, ruler);
                  show(player);
                }}
              >
                {c.coup}
              </button>
            )}
          </div>
        ))}
      </section>
      <section>
        <h3>
          {c.watch} {watchers.length}
        </h3>
        {watchers.map((player) => (
          <div className="row" key={player.id}>
            <Art label={player.kind}>{arts[player.kind].face}</Art>
            <b>{player.name}</b>
            {player.wasKing && (
              <span className="ml-auto text-right">
                <span className="note block">{c.past}</span>“{c.old}”
              </span>
            )}
          </div>
        ))}
      </section>
      <section>
        <h3>
          {c.island} {exiles.length}
        </h3>
        {exiles.map((player) => (
          <div className="row py-2" key={player.id}>
            <Art size={15}>{island}</Art>
            <div>
              {player.name}
              <p className="note">{c.wifi}</p>
            </div>
            <button
              className="mini"
              aria-label={`${player.name} ${c.free}`}
              onClick={() => {
                pardon(player.id);
                thank(thanks + 1);
              }}
            >
              {c.free}
            </button>
          </div>
        ))}
      </section>
      <footer>
        <button
          className="plain note mx-auto underline"
          onClick={() => {
            chronicle(match);
            show("end");
          }}
        >
          {c.end}
        </button>
      </footer>
      {thanks > 0 && (
        <p className="toast" role="status">
          {c.thanks}
        </p>
      )}
      {modal && (
        <Confirm
          about={modal}
          close={() => show(null)}
          confirm={() => (modal === "end" ? end() : coup(modal.id))}
        />
      )}
    </div>
  );
}
