import { NAME_MAX, traitPoints } from "@/lib/game/cards";
import { isExampleName } from "@/lib/game/room";
import type { Card as CardData } from "@/lib/game/types";
import { arts } from "./art";
import { c, type Go } from "./copy";
import { Art, Heading, Meter, Rule } from "./shared";

export function Card({
  go,
  card,
  open,
}: {
  go: Go;
  card: CardData;
  open: () => void;
}) {
  const names = [card.expression, card.pose, card.prop],
    scores = traitPoints(card);
  return (
    <div className="screen result">
      <article className="collectible ornament">
        <p className="font-serif tracking-[.35em]">{c.card}</p>
        {card.random && <p className="note">{c.random}</p>}
        <Rule />
        <h1 className="break-all !text-4xl">{card.name}</h1>
        <h2 className="mt-1">{card.kind}</h2>
        <div className="scene py-5">
          <Art size={28}>{arts[card.kind].art}</Art>
          <span className="seal" aria-hidden>
            {c.seal}
          </span>
        </div>
        <p className="mx-auto max-w-60 text-balance font-serif text-xl font-bold">
          “{card.reading}”
        </p>
        <Rule />
        {c.fields.map((field, i) => (
          <div className="my-2 flex items-center gap-3" key={field}>
            <span className="note">{field}</span>
            <span className="w-18 text-left">{names[i]}</span>
            <Meter value={scores[i]} />
            <b>{scores[i]}</b>
          </div>
        ))}
        <div className="mt-4 flex items-center justify-between border-t border-muted pt-2">
          <h3>{c.sum}</h3>
          <strong className="font-serif text-4xl">{card.score}</strong>
        </div>
      </article>
      <footer className="stack">
        <button className="primary" onClick={open}>
          {c.create}
          <small>{c.owner}</small>
        </button>
        {/* 3-1에서 사진 칸이 생기면 "다른 사진 올리기"로 바꾼다 */}
        <button onClick={() => go("form")}>{c.back}</button>
      </footer>
    </div>
  );
}

/** 임시 모양. 사진 칸, 안내, 확인 체크는 3-1에서 붙인다. */
export function Form({
  go,
  nick,
  rename,
  draw,
}: {
  go: Go;
  nick: string;
  rename: (nick: string) => void;
  draw: () => void;
}) {
  const taken = isExampleName(nick);
  return (
    <div className="screen">
      <Heading back={() => go("home")}>{c.form}</Heading>
      <form
        className="stack text-left"
        onSubmit={(e) => {
          e.preventDefault();
          draw();
        }}
      >
        <label>
          <h3>{c.nick}</h3>
          <input
            className="mt-2"
            placeholder="총무"
            aria-invalid={taken}
            maxLength={NAME_MAX}
            value={nick}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        {taken && (
          <p className="text-primary" role="alert">
            {c.taken}
          </p>
        )}
        <button className="primary" disabled={!nick.trim() || taken}>
          {c.draw}
        </button>
      </form>
    </div>
  );
}
