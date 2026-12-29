import { useEffect, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { firstDuel, luckLevel } from "@/lib/game/duel";
import type { Match } from "@/lib/game/types";
import { king } from "./art";
import { c, type Go } from "./copy";
import { fights, longest, people, timeline } from "./mock";
import { Art, Heading, Rule } from "./shared";

function Return({ go }: { go: Go }) {
  return (
    <footer>
      <button className="primary" onClick={() => go("board")}>
        {c.return}
      </button>
      <p className="note mt-2">{c.capture}</p>
    </footer>
  );
}
function Fighter({
  data,
  cut,
  royal,
}: {
  data: readonly number[];
  cut: number;
  royal: boolean;
}) {
  const [id, luck, total] = data,
    p = people[id];
  return (
    <section className="fighter">
      <p className="note tracking-widest">{royal ? c.king : c.challenge}</p>
      <h2>{p.name}</h2>
      <div className="h-32 grid place-content-center">
        {royal ? (
          <Art size={16}>{king(p.role)}</Art>
        ) : (
          <Art size={17} label={p.role}>
            {p.art}
          </Art>
        )}
      </div>
      <div className="scoreline">
        {c.base}
        <b>{p.score}</b>
      </div>
      <div className={cut < 1 ? "invisible" : ""}>
        <div className="scoreline">
          {c.luck}
          <b className={cut === 1 ? "rolling" : ""}>
            {cut === 1 ? "[ ?? ]" : `+${luck}`}
          </b>
        </div>
        <div className="note">
          {cut > 1 ? c.levels[luckLevel(luck)] : " "}
        </div>
      </div>
      <div
        className={
          "mt-2 border-t border-muted pt-1 " + (cut < 3 ? "invisible" : "")
        }
      >
        {c.sum}
        <strong className="block text-4xl">{total}</strong>
      </div>
    </section>
  );
}
export function Duel({ go, kind }: { go: Go; kind: keyof typeof fights }) {
  const [cut, set] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 3 : 0,
  );
  const fight = fights[kind];
  useEffect(() => {
    if (cut === 3) return;
    const t = setTimeout(() => set(cut + 1), cut === 1 ? 2000 : 1000);
    return () => clearTimeout(t);
  }, [cut]);
  return (
    <div className="screen result">
      <Heading>{c.duel}</Heading>
      <div className="relative grid grid-cols-2 gap-3">
        <Fighter data={fight.a} cut={cut} royal={false} />
        <span className="vs font-serif">VS</span>
        <Fighter data={fight.b} cut={cut} royal />
      </div>
      <div className="grid min-h-36 place-content-center" aria-live="polite">
        {cut === 3 ? (
          <>
            <h2 className="stamp">{fight.won ? c.success : c.fail}</h2>
            {!fight.won && (
              <b>
                {people[fight.b[0]].name} “{c.no}”
              </b>
            )}
            <p>
              {fight.won ? fight.line : people[fight.a[0]].name + c.banished}
            </p>
          </>
        ) : (
          <h2>{cut === 1 ? c.roll : cut === 2 ? c.luck : c.score}</h2>
        )}
      </div>
      {cut === 3 ? (
        <Return go={go} />
      ) : (
        <>
          <MeterSteps cut={cut} />
          <button
            className="plain absolute inset-0 w-full"
            aria-label={c.next}
            onClick={() => set(cut + 1)}
          />
        </>
      )}
    </div>
  );
}
function MeterSteps({ cut }: { cut: number }) {
  return (
    <div className="flex h-[80px] items-center justify-center gap-3">
      {[0, 1, 2, 3].map((i) => (
        <i
          key={i}
          className={
            "size-2 rotate-45 border " + (i <= cut ? "bg-foreground" : "")
          }
        />
      ))}
    </div>
  );
}
export function First({ go, match }: { go: Go; match: Match }) {
  const { king: winner, rows, rerolls } = firstDuel(match);
  return (
    <div className="screen result">
      <div>
        <b className="text-primary">{c.news}</b>
        <h1>{c.first}</h1>
        <Rule />
      </div>
      <div>
        <Art size={18}>{king(winner.kind)}</Art>
        <h2 className="mt-2">
          {c.founder} {winner.name}
        </h2>
        <p>{c.reply}</p>
      </div>
      {rerolls.length > 0 && (
        <p>
          <b>{c.tie}</b>
          <br />
          {c.reroll}{" "}
          {rerolls.map((round) => round.join(` ${c.versus} `)).join(" → ")}
        </p>
      )}
      <table className="w-full bg-card">
        <thead>
          <tr>
            {[c.rank, c.name, c.base, c.luck, c.sum].map((s) => (
              <th key={s}>{s}</th>
            ))}
            <th aria-hidden />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ rank, player, luck, total, king }) => (
            <tr key={player.id}>
              <td>{rank}</td>
              <td className="break-all">{player.name}</td>
              <td>{player.score}</td>
              <td>+{luck}</td>
              <td>
                <b>{total}</b>
              </td>
              <td className="whitespace-nowrap text-xs">
                {king && <b className="text-primary">{c.crown} </b>}
                {luckLevel(luck) !== 1 && c.levels[luckLevel(luck)]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note text-balance">{c.timing}</p>
      <Return go={go} />
    </div>
  );
}
export function Final() {
  return (
    <div className="screen result">
      <Heading>{c.final}</Heading>
      <section className="scene">
        <div className="bubble">{c.innocent}</div>
        <Art size={19}>{king(people[3].role)}</Art>
        <h2 className="mt-2">
          {c.last} {people[3].name}
        </h2>
        <p>{c.short}</p>
      </section>
      <section className="border-y border-border py-2">
        <p className="note">{c.long}</p>
        <h2>{longest}</h2>
        <p>{c.nothing}</p>
      </section>
      <section>
        <h3>{c.history}</h3>
        {timeline.map(([time, event]) => (
          <p key={time} className="mx-auto flex max-w-72 leading-8">
            <b className="w-20 tabular-nums">{time}</b>
            {event}
          </p>
        ))}
      </section>
      <p className="note">{c.unused}</p>
      <footer>
        <button disabled>
          <LockKeyhole size={16} />
          {c.new}
        </button>
        <p className="mt-1 note">{c.tomorrow}</p>
      </footer>
    </div>
  );
}
