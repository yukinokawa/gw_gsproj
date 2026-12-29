import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { NAME_MAX, traitPoints } from "@/lib/game/cards";
import { isExampleName } from "@/lib/game/room";
import type { Card as CardData } from "@/lib/game/types";
import { appraiser, arts, nobody } from "./art";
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
        <button onClick={() => go("form")}>{c.again}</button>
      </footer>
    </div>
  );
}

/** 고른 사진. 브라우저의 메모리에만 있고, 이 화면을 떠나면 사라진다. */
function usePhoto() {
  const [photo, set] = useState<{ file: File; url: string } | null>(null),
    [failed, fail] = useState(false);
  const url = photo?.url;
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);
  async function choose(file: File) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      set({ file, url });
      fail(false);
    } catch {
      // 열 수 없는 파일
      URL.revokeObjectURL(url);
      set(null);
      fail(true);
    }
  }
  /** 사람이 한 명이 아니라서 쓸 수 없는 사진을 치운다 */
  function reject() {
    set(null);
    fail(true);
  }
  return { photo, failed, choose, reject };
}

/** 제미나이의 답을 기다리는 동안 보인다. 길어도 10초다. */
function Waiting() {
  const [seconds, set] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => set((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const last = c.lines.length - 1;
  return (
    <div className="screen justify-center">
      <div>
        <Art size={24}>{appraiser}</Art>
      </div>
      <h2>{c.wait}</h2>
      <progress
        max={10}
        value={seconds}
        aria-label={c.wait}
      />
      <div className="h-32 leading-10" role="status">
        {c.lines.slice(0, seconds + 1).map((line, i) => (
          // 줄이 다 나온 뒤에는 마지막 줄의 점이 1초마다 늘어난다
          <p key={line}>
            {line}
            {i === last && "...".repeat(Math.max(0, seconds - last))}
          </p>
        ))}
      </div>
    </div>
  );
}

export function Form({
  go,
  nick,
  rename,
  submit,
  draw,
}: {
  go: Go;
  nick: string;
  rename: (nick: string) => void;
  /** 카드를 만들었으면 true, 얼굴을 찾지 못했으면 false */
  submit: (photo: File) => Promise<boolean>;
  draw: () => void;
}) {
  const { photo, failed, choose, reject } = usePhoto(),
    [agreed, agree] = useState(false),
    [busy, wait] = useState(false),
    picker = useRef<HTMLInputElement>(null);
  const taken = isExampleName(nick),
    named = !!nick.trim() && !taken;
  if (busy) return <Waiting />;
  return (
    <div className="screen">
      <Heading back={() => go("home")}>{c.form}</Heading>
      <form
        className="stack text-left"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!photo) return;
          wait(true);
          window.scrollTo(0, 0);
          if (await submit(photo.file)) return;
          reject();
          agree(false);
          wait(false);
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
        <h3>{c.photo}</h3>
        <div className="border border-dashed border-muted bg-card p-4 text-center">
          {failed ? (
            <div className="mb-4 stack" role="alert">
              <div>
                <Art size={20}>{nobody}</Art>
              </div>
              <h3>{c.noFace}</h3>
              <p className="text-balance">{c.noFaceNext}</p>
              <p className="note">{c.noFaceJoke}</p>
            </div>
          ) : (
            <>
              {photo ? (
                <img
                  src={photo.url}
                  alt={c.preview}
                  className="mx-auto max-h-56 max-w-full object-contain"
                />
              ) : (
                <Camera className="mx-auto" size={40} aria-hidden />
              )}
              <p className="my-2 text-balance">{c.own}</p>
            </>
          )}
          <input
            ref={picker}
            type="file"
            accept="image/*"
            aria-label={c.upload}
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // 같은 파일을 다시 골라도 알 수 있게 비운다
              if (!file) return;
              agree(false);
              choose(file);
            }}
          />
          <button type="button" onClick={() => picker.current?.click()}>
            {photo || failed ? c.again : c.upload}
          </button>
        </div>
        {failed ? (
          <button type="button" disabled={!named} onClick={draw}>
            {c.draw}
          </button>
        ) : (
          <>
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
            <p className="note text-center">{c.age}</p>
            <button
              className="primary"
              disabled={!named || !photo || !agreed}
            >
              {c.submit}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
