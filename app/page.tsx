"use client";
import { useState, useCallback } from "react";
import { IdCard, ScrollText } from "lucide-react";
import { c, type Screen, type Go } from "./copy";
import { faces, king, people, initial } from "./mock";
import { Art, Rule } from "./shared";
import { Draft } from "./draft";
import { Form, Waiting, Card } from "./cards";
import { Board, Lobby } from "./board";
import { First, Duel, Final } from "./results";

function Home({ go }: { go: Go }) {
  return (
    <div className="screen home">
      <header>
        <h1>
          {c.title}
          <span className="seal" aria-hidden>
            {c.king}
          </span>
        </h1>
        <p className="font-serif font-bold">{c.sub}</p>
      </header>
      <section className="stage">
        <div className="bubble">{c.ask}</div>
        <Art size={26} label={c.king}>
          {king()}
        </Art>
        <div className="chat">
          {faces.map((face, i) => (
            <div
              className="reply"
              key={face}
              style={{ animationDelay: `${(i + 1) * 0.5}s` }}
            >
              <Art>{face}</Art>
              <span>{c.replies[i]}</span>
            </div>
          ))}
        </div>
      </section>
      <div>
        <Rule />
        <p className="mx-auto max-w-72 text-balance leading-relaxed">
          {c.desc}
        </p>
      </div>
      <footer className="stack">
        <button className="primary" onClick={() => go("form")}>
          <IdCard />
          {c.make}
        </button>
        <button onClick={() => go("board")}>
          <ScrollText />
          {c.open}
        </button>
        <p className="note">{c.only}</p>
      </footer>
    </div>
  );
}
export default function Page() {
  const [route, set] = useState<{ screen: Screen; visit:number }>({ screen: "home", visit:0 }),
    [name, rename] = useState(people[0].name),
    [ids, choose] = useState(initial);
  const go = useCallback((screen: Screen) => {
    set(previous=>({screen, visit:previous.visit+1}));
    window.scrollTo(0, 0);
  }, []);
  const screen = route.screen;
  function render() {
    switch (screen) {
      case "home":
        return <Home go={go} />;
      case "form":
      case "uploaded":
      case "error":
        return <Form screen={screen} go={go} onName={rename} />;
      case "wait":
        return <Waiting go={go} />;
      case "card":
        return <Card go={go} name={name} />;
      case "room":
      case "locked":
        return (
          <Lobby
            go={go}
            locked={screen === "locked"}
            start={(list) => {
              choose(list);
              go("first");
            }}
          />
        );
      case "board":
      case "confirm":
      case "end":
        return <Board go={go} screen={screen} />;
      case "first":
      case "full":
        return (
          <First
            go={go}
            ids={screen === "full" ? people.map((_, i) => i) : ids}
          />
        );
      case "final":
        return <Final />;
      default:
        return <Duel kind={screen} go={go} />;
    }
  }
  return (
    <>
      <main key={route.visit} className="ornament">
        {render()}
      </main>
      <Draft
        go={(s) => {
          rename(people[0].name);
          choose(initial);
          go(s);
        }}
      />
    </>
  );
}
