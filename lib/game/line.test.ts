import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "../../app/copy.ts";
import { drawCard } from "./cards.ts";
import { coup, lastCoup, startGame } from "./duel.ts";
import { endGame } from "./final.ts";
import { keepLine } from "./line.ts";
import { addExample, openRoom } from "./room.ts";
import { createSession } from "./session.ts";
import { memoryStore } from "./store.ts";

function started() {
  let match = openRoom(null, drawCard("총무", readings));
  for (let i = 0; i < 3; i++) match = addExample(match, readings);
  return startGame(match, 0);
}

test("역모와 종료 사건에 화면에 보인 문구가 저장된다", async () => {
  const store = memoryStore();
  const { play } = createSession(store);
  await play(started);
  const duel = await play((match) => {
    const { id } = match!.players.find((p) => p.state === "challenger")!;
    return coup(match!, id, 1000);
  });
  await play((match) => keepLine(match!, lastCoup(duel).id, "도발\n속보"));
  const over = await play((match) => endGame(match!, 2000));
  await play((match) => keepLine(match!, over.events.at(-1)!.id, "실록"));
  assert.deepEqual(
    (await store.load())!.events.map(({ line }) => line),
    [null, "도발\n속보", "실록"],
  );
});

test("한 번 저장한 문구는 바뀌지 않고, 없는 사건에는 저장하지 않는다", () => {
  const match = started();
  const { id } = match.events[0];
  const kept = keepLine(match, id, "처음");
  assert.equal(match.events[0].line, null); // 받은 판은 고치지 않는다
  assert.equal(keepLine(kept, id, "나중").events[0].line, "처음");
  assert.deepEqual(keepLine(match, "없는 번호", "문구"), match);
});
