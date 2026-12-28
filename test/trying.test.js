import assert from "node:assert/strict";
import { test } from "node:test";
import { DANGERS } from "../src/forecasts.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { BOAT, START } from "../src/supplies.js";
import { cleaned, setUp, TRY_NIGHTS, usual } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { person, seeded, WINDOWS } from "./player.js";

const none = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
/** What came in one of these nights, over a few of them. */
function met(choice, nights = 6) {
  const all = new Set();
  for (let seed = 1; seed <= nights; seed++) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed)), play = person();
    setUp(g, choice);
    startNight(g);
    if (g.fish) all.add("fish");
    if (g.wind) all.add("wind");
    if (g.fog) all.add("fog");
    while (g.mode === "play" && g.clock < 120) {
      play(g);
      for (const { what } of step(g, 1 / 30)) if (what === "nodding") all.add("doze");
      for (const kind of ["monsters", "pirates"]) if (g[kind].length) all.add(kind);
      if (g.sirens) all.add("sirens");
      if (g.boats.some((b) => b.ferry)) all.add("ship");
    }
    assert.equal(g.mode, "ashore");
  }
  return all;
}

test("a danger that's picked comes on any night, and one that isn't never does", () => {
  for (const id of Object.keys(none)) for (const night of [1, 9]) {
    // The keeper doesn't fall asleep before the first night's only boat is in.
    if (id === "doze" && night === 1) continue;
    const came = met({ night, dangers: { ...none, [id]: 2 } });
    assert.deepEqual([...came].filter((other) => other !== id), [], `${id}, night ${night}`);
    if (night === 9 || ["fish", "wind", "fog", "ship"].includes(id)) assert.ok(came.has(id), `${id}, night ${night}`);
  }
});

test("the usual dangers of a night are the ones a run has then", () => {
  for (const [id, { from }] of Object.entries(DANGERS)) assert.deepEqual([usual(from - 1)[id], usual(from)[id]], [0, 1]);
});

test("it only ends when supplies run out if that's picked", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(3));
  for (const ends of ["never", "supplies"]) {
    setUp(g, { night: 9, dangers: usual(9), ends });
    startNight(g);
    while (g.mode === "play" && g.clock < 200) step(g, 1 / 30);
    assert.equal(g.mode, ends === "supplies" ? "over" : "ashore");
    assert.equal(g.supplies === null, ends === "never");
  }
});

test("a choice from another version of the game is made into one that works", () => {
  assert.deepEqual(cleaned({ night: 99, dangers: { fog: 7 }, has: ["gone", "bell"] }), { night: TRY_NIGHTS, dangers: usual(TRY_NIGHTS), has: ["bell"], ends: "never" });
  assert.deepEqual([true, false, "supplies"].map((ends) => cleaned({ ends }).ends), ["never", "never", "supplies"]);
  assert.deepEqual(cleaned(undefined).night, 1);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(g, { night: 2, has: Object.keys(UPGRADES), ends: "supplies" });
  assert.equal(Object.keys(g.has).length, Object.keys(UPGRADES).length);
  assert.equal(g.supplies, START + BOAT, "the spare boat has come in");
  // Without supplies it has no use.
  setUp(g, { night: 2, has: ["spare", "bell"] });
  assert.deepEqual(Object.keys(g.has), ["bell"]);
});
