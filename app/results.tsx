import { Fragment, useEffect, useState, type ReactNode } from "react";
import { duration, fullDuration } from "@/lib/game/board";
import { firstDuel, lastCoup, luckLevel } from "@/lib/game/duel";
import { finalResult } from "@/lib/game/final";
import type { Match, Player } from "@/lib/game/types";
import { Island, Portrait } from "./art";
import { c, coupLines, type Go } from "./copy";
import { chronicle } from "./chronicle";
import { coupText } from "./coup";
import { clock, Heading } from "./shared";

/** 화면 높이에 맞춰 작은 값과 큰 값 사이를 고른다. globals.css의 .popup을 본다. */
const fit = (small: number, large: number) =>
  `calc(${small}px + ${large - small} * var(--s))`;

function Return({ go }: { go: Go }) {
  return (
    <footer>
      <button className="primary" onClick={() => go("board")}>
        {c.return}
      </button>
      <p className="note mt-1">{c.capture}</p>
    </footer>
  );
}
/** 화면에 보인 문구를 사건에 저장한다 */
type Keep = (eventId: string, line: string) => void;
type Side = { player: Player; luck: number; total: number };
/** 겨루는 사람. 4컷에서는 카드 점수에 부적의 운을 더해 한 장에 남긴다. */
function Fighter({
  side: { player, luck, total },
  done,
  title,
  children,
}: {
  side: Side;
  done: boolean;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="fighter paper">
      <p className="note">{title}</p>
      <h2 className="break-all">{player.name}</h2>
      <div className="my-1 flex justify-center">{children}</div>
      {done ? (
        <>
          <div className="flex items-center justify-center gap-2">
            <div className="w-11">
              <span className="note block">{c.base}</span>
              <b className="big tabular-nums">{player.score}</b>
            </div>
            <span>+</span>
            <Slip luck={luck} />
          </div>
          <p className="mt-1">
            {c.sum} <strong className="big tabular-nums">{total}</strong>
          </p>
        </>
      ) : (
        <p>
          {c.base} <b className="big tabular-nums">{player.score}</b>
        </p>
      )}
    </section>
  );
}
/** 부적. 운을 아직 모르면 ?를 쓰고 떤다. */
function Slip({ luck, large }: { luck?: number; large?: boolean }) {
  const hidden = luck === undefined;
  return (
    <div
      className={
        "talisman slip" + (large ? " large" : "") + (hidden ? " shaking" : "")
      }
    >
      <span className="small">{c.luck}</span>
      <b className="big tabular-nums">{hidden ? "?" : luck}</b>
      <span className="small">
        {hidden ? "\u00a0" : c.levels[luckLevel(luck)]}
      </span>
    </div>
  );
}
/** 역모 네 컷. 카드 점수 → 운 뽑기 → 운 공개 → 결과 순서로 넘어간다. */
export function Duel({
  go,
  match,
  keep,
}: {
  go: Go;
  match: Match;
  keep: Keep;
}) {
  const [cut, set] = useState(0);
  const { id, challenger, king: ruler, won, tied, reign } = lastCoup(match);
  // 1컷이 시작될 때까지 온 AI 문구만 쓴다. 도중에 글이 바뀌지 않게 한다
  const [taunt] = useState(
    () =>
      coupText(challenger.player, ruler.player)?.taunt ??
      coupLines[challenger.player.kind].taunt,
  );
  useEffect(() => {
    if (cut === 3) return;
    const t = setTimeout(() => set(cut + 1), cut === 2 ? 1000 : 2000);
    return () => clearTimeout(t);
  }, [cut]);
  const done = cut === 3;
  // 1~3컷은 얼굴을 크게 보여주고, 4컷은 결과가 다 들어가게 줄인다
  const face = done ? fit(76, 132) : `min(${fit(104, 150)}, 36vw)`;
  return (
    <div className="screen popup">
      <Heading>{c.duel}</Heading>
      <div className="relative grid grid-cols-2 gap-3">
        <Fighter side={challenger} done={done} title={c.challenge}>
          {done && !won ? (
            <Island size={face} label={c.island} />
          ) : (
            <Portrait
              kind={challenger.player.kind}
              king={done && won}
              size={face}
              label={challenger.player.kind}
            />
          )}
        </Fighter>
        <span className="versus" aria-hidden>
          VS
        </span>
        <Fighter side={ruler} done={done} title={c.king}>
          <Portrait
            kind={ruler.player.kind}
            king={!(done && won)}
            size={face}
            label={ruler.player.kind}
          />
        </Fighter>
      </div>
      <div className={done ? "verdict" : "scene"} aria-live="polite">
        {cut === 0 && <p className="bubble taunt">“{taunt}”</p>}
        {(cut === 1 || cut === 2) && (
          <>
            <div className="grid grid-cols-2 justify-items-center gap-3">
              <Slip large luck={cut === 2 ? challenger.luck : undefined} />
              <Slip large luck={cut === 2 ? ruler.luck : undefined} />
            </div>
            {/* 3컷에서도 자리를 남겨 부적이 움직이지 않게 한다 */}
            <h2 className={cut === 2 ? "invisible" : ""}>{c.roll}</h2>
          </>
        )}
        {done && (
          <>
            <h2 className="stamp">{won ? c.success : c.fail}</h2>
            <p className="text-balance">
              <b className="text-seal">{c.news}</b>{" "}
              <Headline
                challenger={challenger.player}
                king={ruler.player}
                result={won ? "won" : "lost"}
                shown={(headline) => keep(id, `${taunt}\n${headline}`)}
              />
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
/** 4컷의 속보. 4컷이 나올 때까지 AI 문구가 오지 않았으면 준비된 문구를 쓴다. */
function Headline({
  challenger,
  king,
  result,
  shown,
}: {
  challenger: Player;
  king: Player;
  result: "won" | "lost";
  shown: (text: string) => void;
}) {
  const [text] = useState(
    () =>
      coupText(challenger, king)?.[result] ??
      coupLines[challenger.kind][result],
  );
  // 4컷이 나올 때 한 번만 저장한다
  useEffect(() => shown(text), []);
  return <b>{text}</b>;
}
function MeterSteps({ cut }: { cut: number }) {
  return (
    <div className="steps">
      {[0, 1, 2, 3].map((i) => (
        <i
          key={i}
          className={
            "h-2 rounded-full " +
            (i === cut ? "w-6 bg-foreground" : "w-2 bg-border")
          }
        />
      ))}
    </div>
  );
}
export function First({ go, match }: { go: Go; match: Match }) {
  const { king: winner, rows, rerolls } = firstDuel(match);
  return (
    <div className="screen popup">
      <h1>
        <span className="text-seal">{c.news}</span> {c.first}
      </h1>
      <div>
        <div className="crest">
          <Portrait kind={winner.kind} king size={fit(84, 168)} />
        </div>
        <h2>
          {c.founder} {winner.name}
        </h2>
        <p>{c.reply}</p>
      </div>
      {rerolls.length > 0 && (
        <p>
          <b>{c.tie}</b> {c.reroll}{" "}
          {rerolls.map((round) => round.join(` ${c.versus} `)).join(" → ")}
        </p>
      )}
      <table className="w-full tabular-nums">
        <thead>
          <tr>
            {[c.rank, c.name, c.base, c.luck, c.sum].map((s) => (
              <th key={s} className="note">
                {s}
              </th>
            ))}
            <th aria-hidden />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ rank, player, luck, total, king }) => (
            <tr key={player.id} className={king ? "font-bold" : ""}>
              <td>{rank}</td>
              <td className="break-all">{player.name}</td>
              <td>{player.score}</td>
              <td>
                <span className="talisman inline-block w-9">+{luck}</span>
              </td>
              <td>
                <b>{total}</b>
              </td>
              <td className="w-20 whitespace-nowrap text-left text-xs">
                {king && <b className="text-seal">{c.crown} </b>}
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
/** 실록 한 문장. 3초 안에 오지 않으면 준비된 한 줄을 쓰고, 그 뒤에는 바꾸지 않는다. */
function Chronicle({
  match,
  ready,
  keep,
}: {
  match: Match;
  ready: string;
  keep: Keep;
}) {
  const [text, set] = useState<string | null>(null);
  useEffect(() => {
    let open = true;
    const show = (value: string | null) => {
      if (!open) return;
      open = false;
      const line = value ?? ready;
      set(line);
      keep(match.events[match.events.length - 1].id, line);
    };
    chronicle(match).then(show);
    const timer = setTimeout(() => show(null), 3000);
    return () => {
      open = false;
      clearTimeout(timer);
    };
  }, [match, ready, keep]);
  return (
    <p
      className="text-balance"
      role="status"
      // 긴 실록은 작은 화면에서 두 줄에 들어가게 줄인다
      style={text && text.length > 25 ? { fontSize: fit(12, 16) } : undefined}
    >
      {text ?? c.lines[0]}
    </p>
  );
}
export function Final({
  match,
  keep,
  restart,
}: {
  match: Match;
  keep: Keep;
  restart: () => void;
}) {
  const { winner, longest, neverFell, timeline, nameOf, unused } =
    finalResult(match);
  const started = new Date(match.game.startedAt!),
    alone = longest === winner,
    last = timeline.events.length - 1;
  return (
    <div className="screen popup">
      <Heading>
        {`${c.final} : ${started.getMonth() + 1}월 ${started.getDate()}일 편`}
      </Heading>
      <section>
        <div className="bubble king">{c.innocent}</div>
        <div className="crest">
          <Portrait
            kind={winner.player.kind}
            king
            size={fit(84, 176)}
            label={winner.player.kind}
          />
        </div>
        <h2>
          {c.last} {winner.player.name}
        </h2>
        <Chronicle
          match={match}
          keep={keep}
          ready={
            neverFell
              ? c.kept
              : alone
                ? c.hog
                : `${duration(winner.time)} ${c.short}`
          }
        />
        {/* 승자가 가장 오래 왕이었으면 두 칸을 합친다 */}
        {alone && (
          <p>
            <span className="note">{c.long}</span>{" "}
            <b>{fullDuration(longest.time)}</b>
          </p>
        )}
      </section>
      {!alone && (
        <section>
          <p className="note">{c.long}</p>
          <h2>
            {longest.player.name} {fullDuration(longest.time)}
          </h2>
          <p>{c.nothing}</p>
        </section>
      )}
      <section className="mx-auto w-full max-w-72 text-left">
        <h3>{c.history}</h3>
        {timeline.events.map((event, i) => (
          <Fragment key={event.id}>
            {i === last && timeline.hidden > 0 && (
              <p className="event pl-14">
                {c.besides} {timeline.hidden}건
              </p>
            )}
            <p className="event">
              <b className="w-14 shrink-0 tabular-nums">{clock(event.at)}</b>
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
        {/* 예시 친구가 있던 판만 바로 다시 시작한다. 실제 판의 잠금은 7-7에서 만든다 */}
        {match.game.demo && (
          <button className="primary" onClick={restart}>
            {c.new}
          </button>
        )}
        <p className="note mt-1">{c.capture}</p>
      </footer>
    </div>
  );
}
