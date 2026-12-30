import { useEffect, useRef, useState } from "react";
import {
  canStart,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/lib/game/room";
import { boardOf, duration } from "@/lib/game/board";
import type { Match, Player } from "@/lib/game/types";
import { Avatar, Island, Portrait } from "./art";
import { chronicle } from "./chronicle";
import { prepareCoup } from "./coup";
import { c, type Go } from "./copy";
import { Heading, Meter } from "./shared";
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
        <b className="tabular-nums">
          {c.count} {players.length} / {MAX_PLAYERS}
        </b>
        <Meter value={players.length} max={MAX_PLAYERS} />
      </div>
      <ul>
        {players.map((player) => (
          <li className="row" key={player.id}>
            <Avatar kind={player.kind} />
            <b className="font-semibold">{player.name}</b>
            {player.host ? (
              <span className="note ml-auto w-16 text-center">{c.host}</span>
            ) : (
              <button
                className="mini"
                aria-label={`${player.name} ${c.remove}`}
                onClick={() => remove(player.id)}
              >
                {c.remove}
              </button>
            )}
          </li>
        ))}
        {!full && <li className="row note">{c.empty}</li>}
      </ul>
      <div>
        <button disabled={full} onClick={fill}>
          {c.fill}
        </button>
        <p className="note mt-2">{c.demo}</p>
      </div>
      <footer>
        <p className="note mb-3 text-pretty">{c.lock}</p>
        <button className="primary" disabled={!canStart(match)} onClick={start}>
          {c.start}
        </button>
        <p className="note mt-2 text-center text-balance" aria-live="polite">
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
      <div className="px-1.5">
        <h2 id="question">
          {about === "end" ? c.endQ : about.name + c.confirm}
        </h2>
        {about !== "end" && (
          <>
            <p className="mt-2 whitespace-pre-line text-base">{c.warning}</p>
            <div className="mt-4 flex items-center gap-3">
              <Portrait kind={about.kind} size={72} />
              <p className="font-serif font-bold">{c.guts}</p>
            </div>
          </>
        )}
      </div>
      <div className="mt-6 flex gap-2">
        <button onClick={close}>{c.cancel}</button>
        <button className="danger" onClick={confirm}>
          {about === "end" ? c.end : c.begin}
        </button>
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
    <p className="note">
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
    <div className="screen">
      <section className="paper flex flex-col items-center p-4 text-center">
        <p className="font-semibold text-seal">{c.king}</p>
        <Portrait kind={ruler.kind} king size={168} label={ruler.kind} />
        <h1 className="ruler">{ruler.name}</h1>
        <p className="tabular-nums">
          {c.score} <b>{ruler.score}</b>
        </p>
        <Reign since={kingSince} />
      </section>
      <section>
        <h3>
          {c.challenge} {challengers.length}
        </h3>
        {challengers.map((player) => (
          <div className="row" key={player.id}>
            <Avatar kind={player.kind} label={player.kind} />
            <b className="font-semibold">{player.name}</b>
            <span className="note tabular-nums">
              {player.score}
              {c.point}
            </span>
            {!player.coupUsed && (
              <button
                className="mini coup"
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
            <Avatar kind={player.kind} label={player.kind} />
            <b className="font-semibold">{player.name}</b>
            {player.wasKing && (
              <span className="ml-auto text-right text-base">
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
        {exiles.length === 0 && <p className="note mt-1">{c.vacant}</p>}
        {exiles.map((player) => (
          <div className="row" key={player.id}>
            <Island size={56} />
            <div>
              <b className="font-semibold">{player.name}</b>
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
          className="plain note mx-auto px-3 underline underline-offset-4"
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
