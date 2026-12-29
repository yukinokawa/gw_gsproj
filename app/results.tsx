import { Fragment, useEffect, useState } from "react";
import { duration, fullDuration } from "@/lib/game/board";
import { firstDuel, lastCoup, luckLevel } from "@/lib/game/duel";
import { finalResult } from "@/lib/game/final";
import type { Match, Player } from "@/lib/game/types";
import { arts, island, king } from "./art";
import { c, coupLines, type Go } from "./copy";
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
type Side = { player: Player; luck: number; total: number };
function Fighter({
  side: { player, luck, total },
  cut,
  title,
  art,
}: {
  side: Side;
  cut: number;
  title: string;
  art: string;
}) {
  return (
    <section className="fighter">
      <p className="note tracking-widest">{title}</p>
      <h2 className="break-all">{player.name}</h2>
      <div className="h-32 grid place-content-center">
        <Art size={16} label={player.kind}>
          {art}
        </Art>
      </div>
      <div className="scoreline">
        {c.base}
        <b>{player.score}</b>
      </div>
      <div className={cut < 1 ? "invisible" : ""}>
        <div className="scoreline">
          {c.luck}
          <b className={cut === 1 ? "rolling" : ""}>
            {cut > 1 ? `+${luck}` : "[ ?? ]"}
          </b>
        </div>
        <div className="note">{cut > 1 ? c.levels[luckLevel(luck)] : " "}</div>
      </div>
      <div className="mt-2 border-t border-muted pt-1">
        {c.sum}
        <strong className="block text-4xl">{cut === 3 ? total : " "}</strong>
      </div>
    </section>
  );
}
/** 역모 네 컷. 카드 점수 → 운 뽑기 → 운 공개 → 결과 순서로 넘어간다. */
export function Duel({ go, match }: { go: Go; match: Match }) {
  const [cut, set] = useState(0);
  const { challenger, king: ruler, won, tied, reign } = lastCoup(match);
  const lines = coupLines[challenger.player.kind];
  useEffect(() => {
    if (cut === 3) return;
    const t = setTimeout(() => set(cut + 1), cut === 2 ? 1000 : 2000);
    return () => clearTimeout(t);
  }, [cut]);
  const done = cut === 3;
  const { kind } = challenger.player;
  return (
    <div className="screen result">
      <Heading>{c.duel}</Heading>
      <div className="relative grid grid-cols-2 gap-3">
        <Fighter
          side={challenger}
          cut={cut}
          title={c.challenge}
          art={!done ? arts[kind].art : won ? king(kind) : island}
        />
        <span className="vs font-serif">VS</span>
        <Fighter
          side={ruler}
          cut={cut}
          title={c.king}
          art={
            done && won
              ? arts[ruler.player.kind].art
              : king(ruler.player.kind)
          }
        />
      </div>
      <div className="grid min-h-36 place-content-center" aria-live="polite">
        {cut === 0 && (
          <h2 className="text-balance !text-xl">“{lines.taunt}”</h2>
        )}
        {cut === 1 && <h2>{c.roll}</h2>}
        {cut === 2 && <h2>{c.luck}</h2>}
        {done && (
          <>
            <h2 className="stamp">{won ? c.success : c.fail}</h2>
            <p>
              <b className="text-primary">{c.news}</b>{" "}
              <b>{won ? lines.won : lines.lost}</b>
            </p>
            {won ? (
              <p>
                {ruler.player.name}, {duration(reign)} {c.fallen}
              </p>
            ) : (
              <>
                <p>{tied ? c.drawn : `${ruler.player.name} “${c.no}”`}</p>
                <p>
                  {challenger.player.name}
                  {c.banished}
                </p>
                <p className="note">{c.plea}</p>
              </>
            )}
          </>
        )}
      </div>
      {done ? (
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
function clock(at: number) {
  const time = new Date(at);
  return [time.getHours(), time.getMinutes()]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}
export function Final({
  match,
  restart,
}: {
  match: Match;
  restart: () => void;
}) {
  const { winner, longest, neverFell, timeline, nameOf, unused } =
    finalResult(match);
  const started = new Date(match.game.startedAt!),
    alone = longest === winner,
    last = timeline.events.length - 1;
  return (
    <div className="screen result">
      <Heading>
        {`${c.final} : ${started.getMonth() + 1}월 ${started.getDate()}일 편`}
      </Heading>
      <section className="scene">
        <div className="bubble">{c.innocent}</div>
        <Art size={19} label={winner.player.kind}>
          {king(winner.player.kind, "WIN ")}
        </Art>
        <h2 className="mt-2">
          {c.last} {winner.player.name}
        </h2>
        <p>
          {neverFell
            ? c.kept
            : alone
              ? c.hog
              : `${duration(winner.time)} ${c.short}`}
        </p>
        {/* 승자가 가장 오래 왕이었으면 두 칸을 합친다 */}
        {alone && (
          <p>
            <span className="note">{c.long}</span>{" "}
            <b>{fullDuration(longest.time)}</b>
          </p>
        )}
      </section>
      {!alone && (
        <section className="border-y border-border py-2">
          <p className="note">{c.long}</p>
          <h2>
            {longest.player.name} {fullDuration(longest.time)}
          </h2>
          <p>{c.nothing}</p>
        </section>
      )}
      <section>
        <h3>{c.history}</h3>
        {timeline.events.map((event, i) => (
          <Fragment key={event.id}>
            {i === last && timeline.hidden > 0 && (
              <p className="mx-auto max-w-72 pl-16 text-left leading-8">
                {c.besides} {timeline.hidden}건
              </p>
            )}
            <p className="mx-auto flex max-w-72 text-left leading-8">
              <b className="w-16 shrink-0 tabular-nums">{clock(event.at)}</b>
              {event.type !== "ended" && `${nameOf(event)} `}
              {c.events[event.type]}
            </p>
          </Fragment>
        ))}
      </section>
      {unused.names.length > 0 && (
        <p className="note">
          {unused.names.join(", ")}
          {unused.more > 0 && ` ${c.besides} ${unused.more}명`}: {c.unused}
        </p>
      )}
      <footer>
        {/* 예시 친구가 있던 판만 바로 다시 시작한다. 실제 판의 잠금은 5-7에서 만든다 */}
        {match.game.demo && (
          <button className="primary" onClick={restart}>
            {c.new}
          </button>
        )}
        <p className="note mt-2">{c.capture}</p>
      </footer>
    </div>
  );
}
