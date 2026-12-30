import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { NAME_MAX, traitPoints } from "@/lib/game/cards";
import { isExampleName } from "@/lib/game/room";
import type { Card as CardData } from "@/lib/game/types";
import { Appraiser, Nobody, Portrait } from "./art";
import { c, type Go } from "./copy";
import { Heading, Meter } from "./shared";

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
    <div className="screen">
      <article className="paper px-6 pb-5 pt-6 text-center">
        <div className="flex min-h-7 items-center justify-between">
          <span className="note">{c.card}</span>
          {card.random && (
            <span className="talisman px-2.5 py-1 text-sm">{c.random}</span>
          )}
        </div>
        <div className="mt-2 flex justify-center">
          <Portrait kind={card.kind} size={176} />
        </div>
        <h1 className="mt-3 break-all !text-4xl">{card.name}</h1>
        <p className="font-serif text-lg font-bold text-muted">{card.kind}</p>
        <p className="mx-auto my-5 max-w-72 text-balance font-serif text-xl font-bold">
          “{card.reading}”
        </p>
        {c.fields.map((field, i) => (
          <div
            className="flex h-9 items-center gap-3 text-left text-base"
            key={field}
          >
            <span className="note w-8">{field}</span>
            <span className="w-20 font-semibold">{names[i]}</span>
            <Meter value={scores[i]} />
            <b className="w-4 text-right tabular-nums">{scores[i]}</b>
          </div>
        ))}
        <div className="mt-3 flex items-center border-t border-border pt-3">
          <h3>{c.sum}</h3>
          <strong className="ml-auto text-4xl tabular-nums">{card.score}</strong>
          <span className="seal ml-3" aria-hidden>
            {c.seal}
          </span>
        </div>
      </article>
      <footer className="stack">
        <button className="primary" onClick={open}>
          {c.create}
          <span className="text-sm font-normal">{c.owner}</span>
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
      <Appraiser size={150} />
      <h1>{c.wait}</h1>
      <progress max={10} value={seconds} aria-label={c.wait} />
      <div className="h-32 font-serif text-xl leading-10" role="status">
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
        className="stack flex-1 !gap-7"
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
            className="field mt-2"
            placeholder="총무"
            aria-invalid={taken}
            maxLength={NAME_MAX}
            value={nick}
            onChange={(e) => rename(e.target.value)}
          />
          {taken && (
            <p className="mt-2 text-sm text-seal" role="alert">
              {c.taken}
            </p>
          )}
        </label>
        <section>
          <h3>{c.photo}</h3>
          <div className="mt-2 rounded-2xl bg-fill p-4 text-center">
            {failed ? (
              <div className="mb-4 flex flex-col items-center gap-1" role="alert">
                <Nobody size={120} />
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
                    className="mx-auto max-h-56 max-w-full rounded-lg object-contain"
                  />
                ) : (
                  <Camera className="mx-auto mt-2" size={36} aria-hidden />
                )}
                <p className="my-3 text-balance text-base">{c.own}</p>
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
            <button
              type="button"
              className="!bg-card"
              onClick={() => picker.current?.click()}
            >
              {photo || failed ? c.again : c.upload}
            </button>
          </div>
        </section>
        {failed ? (
          <button
            type="button"
            className="mt-auto"
            disabled={!named}
            onClick={draw}
          >
            {c.draw}
          </button>
        ) : (
          <div className="stack mt-auto">
            <p className="note">{c.privacy}</p>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base">
              <input
                type="checkbox"
                className="size-6 shrink-0 accent-primary"
                checked={agreed}
                onChange={(e) => agree(e.target.checked)}
              />
              <span>{c.agree}</span>
            </label>
            <p className="note">{c.age}</p>
            <button
              className="primary"
              disabled={!named || !photo || !agreed}
            >
              {c.submit}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
