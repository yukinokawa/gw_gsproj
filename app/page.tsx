"use client";
import { useState, useCallback } from "react";
import { drawCard, makeCard, type Kind } from "@/lib/game/cards";
import { coup, startGame } from "@/lib/game/duel";
import { endGame } from "@/lib/game/final";
import { keepLine } from "@/lib/game/line";
import { pardon } from "@/lib/game/pardon";
import { addExample, openRoom, removePlayer } from "@/lib/game/room";
import { createSession } from "@/lib/game/session";
import { memoryStore } from "@/lib/game/store";
import type { Card as CardData, Match } from "@/lib/game/types";
import { c, readings, type Screen, type Go } from "./copy";
import { AnyKing, Avatar } from "./art";
import { Form, Card } from "./cards";
import { analyze } from "./photo";
import { Board, Lobby } from "./board";
import { First, Duel, Final } from "./results";
import { Guestbook } from "./guestbook";

const { play, reset } = createSession(memoryStore());

/** 화면은 이미 문구를 보여주고 있으므로 다시 그리지 않고 저장만 한다. */
const saveLine = (eventId: string, line: string) => {
  void play((match) => keepLine(match!, eventId, line));
};

/** 답글을 다는 신하들. 문구는 copy.ts의 replies와 순서가 같다. */
const courtiers: Kind[] = [
  "잠행 중인 암행어사",
  "눈치 백단 내관",
  "말만 앞선 선비",
];

function Home({ go }: { go: Go }) {
  return (
    <div className="screen home">
      <header className="pt-4">
        <h1 className="max-w-[5.5em]">
          {c.title}
          <span className="seal ml-2 align-middle" aria-hidden>
            {c.king}
          </span>
        </h1>
        <p className="mt-2 text-muted">{c.sub}</p>
        <button
          className="plain absolute right-6 top-3 text-[15px]"
          onClick={() => go("guestbook")}
        >
          {c.book}
        </button>
      </header>
      <section>
        <div className="bubble king">{c.ask}</div>
        <div className="flex justify-center">
          <AnyKing size="clamp(164px, 28svh, 236px)" label={c.king} />
        </div>
        <div className="stack mt-4">
          {courtiers.map((kind, i) => (
            <div
              className="reply"
              key={kind}
              style={{ animationDelay: `${(i + 1) * 0.5}s` }}
            >
              <Avatar kind={kind} size={40} />
              <span className="bubble">{c.replies[i]}</span>
            </div>
          ))}
        </div>
      </section>
      <footer className="stack">
        <p className="mb-2 text-pretty">{c.desc}</p>
        <button className="primary" onClick={() => go("form")}>
          {c.make}
        </button>
      </footer>
    </div>
  );
}
export default function Page() {
  const [route, set] = useState<{ screen: Screen; visit: number }>({
      screen: "home",
      visit: 0,
    }),
    [nick, rename] = useState(""),
    [card, keep] = useState<CardData | null>(null),
    [match, show] = useState<Match | null>(null);
  const go = useCallback((screen: Screen) => {
    set((previous) => ({ screen, visit: previous.visit + 1 }));
    window.scrollTo(0, 0);
  }, []);
  const screen = route.screen;
  function render() {
    switch (screen) {
      case "home":
        return <Home go={go} />;
      case "guestbook":
        return <Guestbook go={go} />;
      case "form":
        return (
          <Form
            go={go}
            nick={nick}
            rename={rename}
            submit={async (photo) => {
              const result = await analyze(photo);
              if (result && !result.seen) return false; // 한 명이 아니다
              const seen = result?.seen;
              // 제미나이가 답하지 않으면 안내 없이 무작위 카드가 나온다
              keep(
                seen
                  ? makeCard(
                      nick,
                      seen,
                      result.reading ?? readings[seen.kind],
                    )
                  : drawCard(nick, readings),
              );
              go("card");
              return true;
            }}
            draw={() => {
              keep(drawCard(nick, readings));
              go("card");
            }}
          />
        );
      case "card":
        return (
          card && (
            <Card
              go={go}
              card={card}
              open={async () => {
                show(await play((match) => openRoom(match, card)));
                go("room");
              }}
            />
          )
        );
      case "room":
        return (
          match && (
            <Lobby
              go={go}
              match={match}
              fill={async () =>
                show(await play((match) => addExample(match!, readings)))
              }
              remove={async (id) =>
                show(await play((match) => removePlayer(match!, id)))
              }
              start={async () => {
                show(await play((match) => startGame(match!, Date.now())));
                go("first");
              }}
            />
          )
        );
      case "board":
        return (
          match && (
            <Board
              match={match}
              coup={async (id) => {
                const now = Date.now(); // 역모 시각은 "역모 시작"을 누른 순간이다
                show(await play((match) => coup(match!, id, now)));
                go("duel");
              }}
              end={async () => {
                const now = Date.now();
                show(await play((match) => endGame(match!, now)));
                go("final");
              }}
              pardon={async (id) =>
                show(await play((match) => pardon(match!, id, Date.now())))
              }
            />
          )
        );
      case "first":
        return match && <First go={go} match={match} />;
      case "final":
        return (
          match && (
            <Final
              match={match}
              keep={saveLine}
              restart={async () => {
                await reset();
                show(null);
                keep(null);
                rename("");
                go("form");
              }}
            />
          )
        );
      case "duel":
        return match && <Duel go={go} match={match} keep={saveLine} />;
    }
  }
  return (
    <main key={route.visit}>{render()}</main>
  );
}
