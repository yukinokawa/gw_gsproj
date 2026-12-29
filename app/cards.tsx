import { useEffect, useState } from "react";
import { Camera, Check, Copy, CircleCheck } from "lucide-react";
import { c, type Go, type Screen } from "./copy";
import { people, scores } from "./mock";
import { Art, Heading, Meter, Rule } from "./shared";
export function Card({ go, name }: { go: Go; name: string }) {
  const [copied, set] = useState(false),
    p = people[0];
  return (
    <div className="screen result">
      <article className="collectible ornament">
        <p className="font-serif tracking-[.35em]">{c.card}</p>
        <Rule />
        <h1 className="break-all !text-4xl">{name}</h1>
        <h2 className="mt-1">{p.role}</h2>
        <div className="scene py-5">
          <Art size={28}>{p.art}</Art>
          <span className="seal" aria-hidden>{c.seal}</span>
        </div>
        <p className="mx-auto max-w-60 text-balance font-serif text-xl font-bold">
          “{c.reading}”
        </p>
        <Rule />
        {scores.map((s, i) => (
          <div className="my-2" key={i}>
            <div className="flex items-center gap-4">
              {c.fields[i]}
              <Meter value={s} />
              <b>{s}</b>
            </div>
          </div>
        ))}
        <div className="mt-4 flex items-center justify-between border-t border-muted pt-2">
          <h3>{c.sum}</h3>
          <strong className="font-serif text-4xl">{p.score}</strong>
        </div>
      </article>
      <footer className="stack">
        <button className="primary" onClick={() => set(true)}>
          {copied ? <Check size={19} /> : <Copy size={19} />}
          {copied ? c.copied : c.copy}
          <small>{c.friend}</small>
        </button>
        <button onClick={() => go("room")}>
          {c.create}
          <small>{c.owner}</small>
        </button>
      </footer>
    </div>
  );
}
export function Form({
  go,
  screen,
  onName,
}: {
  go: Go;
  screen: Screen;
  onName: (s: string) => void;
}) {
  const [photo, set] = useState(screen),
    [choice, pick] = useState([screen === "error" ? -1 : 0, 0, 2]),
    [nick, rename] = useState(""),
    [agreed, agree] = useState(false);
  return (
    <div className="screen">
      <Heading back={() => go("home")}>{c.form}</Heading>
      <div className="stack text-left">
        <label>
          <h3>{c.nick}</h3>
          <input
            className="mt-2"
            placeholder={people[0].name}
            maxLength={8}
            value={nick}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        <h3>{c.photo}</h3>
        <div className="border border-dashed border-muted bg-card p-4 text-center">
          {photo === "form" ? (
            <Camera className="mx-auto" size={40} />
          ) : (
            <CircleCheck size={44} className="mx-auto" />
          )}
          <p className="my-2">{photo === "error" ? c.error : c.own}</p>
          <button
            onClick={() => {
              set("uploaded");
              agree(false);
              pick([0, 0, 2]);
            }}
          >
            {photo === "form" ? c.upload : c.again}
          </button>
        </div>
        <p className="note">{c.privacy}</p>
        <label className="flex min-h-12 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="!min-h-0 !w-5 h-5 shrink-0 accent-primary"
            checked={agreed}
            onChange={(e) => agree(e.target.checked)}
          />
          <span>{c.agree}</span>
        </label>
        {c.fields.map((field, i) => (
          <fieldset key={field}>
            <legend className="mb-2 font-serif text-xl font-bold">
              {field}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {c.choices[i].map((s, j) => (
                <button
                  key={s}
                  aria-pressed={choice[i] === j}
                  onClick={() =>
                    pick(choice.map((old, k) => (k === i ? j : old)))
                  }
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="note mt-2">
              {i === 0 && photo === "uploaded"
                ? c.change
                : i === 2
                  ? c.secret
                  : null}
            </p>
          </fieldset>
        ))}
        <p className="note text-center">{c.age}</p>
        <button
          className="primary"
          disabled={photo === "form" || choice[0] < 0 || !agreed}
          onClick={() => {
            onName(nick.trim() || people[0].name);
            go("wait");
          }}
        >
          {c.submit}
        </button>
      </div>
    </div>
  );
}
export function Waiting({ go }: { go: Go }) {
  const [step, set] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => (step === 3 ? go("card") : set(step + 1)), 1000);
    return () => clearTimeout(t);
  }, [step, go]);
  return (
    <div className="screen justify-center">
      <Art size={24} label={people[5].role}>
        {people[5].art}
      </Art>
      <h2>{c.wait}</h2>
      <progress max={3} value={step} className="w-full accent-foreground" />
      <div className="h-32 leading-10" aria-live="polite">
        {c.lines.slice(0, step).map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  );
}
