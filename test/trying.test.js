import assert from "node:assert/strict";
import { test } from "node:test";
import { askFor, doJob, isThere, JOBS } from "../src/day.js";
import { DANGERS } from "../src/forecasts.js";
import { nothingLeft } from "../src/keepsakes.js";
import { PEOPLE } from "../src/people.js";
import { placeFor } from "../src/place.js";
import { RUIN } from "../src/ruin.js";
import { newGame, startNight, step } from "../src/sea.js";
import { START } from "../src/supplies.js";
import { cleaned, setUp, TRY_NIGHTS, usual } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { VEILS_FROM } from "../src/veil.js";
import { person, seeded, WINDOWS } from "./player.js";

const none = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
const nobody = Object.fromEntries(Object.keys(PEOPLE).map((id) => [id, "away"]));
/** What came in one of these nights, over a few of them. */
function met(choice, nights = 6) {
  const all = new Set();
  for (let seed = 1; seed <= nights; seed++) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed)), play = person();
    setUp(g, choice);
    startNight(g);
    if (g.fish) all.add("fish");
    if (g.wind) all.add("wind");
    for (const bank of g.fog) all.add(bank.home ? "veils" : "fog");
    while (g.mode === "play" && g.clock < 120) {
      play(g);
      step(g, 1 / 30);
      for (const kind of ["monsters", "pirates"]) if (g[kind].length) all.add(kind);
      if (g.sirens) all.add("sirens");
      if (g.boats.some((b) => b.ferry)) all.add("ship");
      for (const { load } of g.boats) if (load) all.add(load === "food" ? "food" : "load");
      if (g.kaiju) all.add("kaiju");
      if (g.packs.length) all.add("squid");
      if (g.cachalot) all.add("whale");
    }
    // How a fight ends is in kaiju.test.js.
    if (!g.kaiju) assert.equal(g.mode, "ashore");
  }
  return all;
}

test("a danger that's picked comes on any night, and one that isn't never does", () => {
  for (const id of Object.keys(none)) for (const night of [1, 9]) {
    // Food only comes when supplies are oil (dinners.js).
    // And the whale when there are squid (cachalot.js).
    const came = met({ night, dangers: { ...none, [id]: 2, ...(id === "whale" ? { squid: 1 } : {}) }, ends: id === "food" ? "oil" : "never" });
    assert.deepEqual([...came].filter((other) => other !== id && !(id === "whale" && other === "squid")), [], `${id}, night ${night}`);
    if (night === 9 || ["fish", "wind", "fog", "veils", "ship", "load", "food", "kaiju", "squid", "whale"].includes(id)) assert.ok(came.has(id), `${id}, night ${night}`);
  }
});

test("the usual dangers of a night are the ones a run has then", () => {
  assert.deepEqual([7, 8, 9].map((night) => usual(night).kaiju), [0, 1, 0]);
  for (const [id, { from }] of Object.entries({ ...DANGERS, veils: { from: VEILS_FROM } })) assert.deepEqual([usual(from - 1)[id], usual(from)[id]], [0, 1]);
});

test("it only ends when supplies run out if that's picked", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(3));
  for (const ends of ["never", "supplies", "oil"]) {
    setUp(g, { night: 9, dangers: usual(9), ends });
    startNight(g);
    while (g.mode === "play" && g.clock < 200) step(g, 1 / 30);
    assert.equal(g.mode, ends === "never" ? "ashore" : "over");
    assert.equal(g.supplies === null, ends === "never");
  }
});

test("a choice from another version of the game is made into one that works", () => {
  assert.deepEqual(cleaned({ night: 99, dangers: { fog: 7 }, has: ["gone", "bell"] }), { night: TRY_NIGHTS, dangers: usual(TRY_NIGHTS), has: ["bell"], people: nobody, ends: "never", from: "night", cleared: 0, broken: [], lens: "clear", keepsakes: nothingLeft(), intros: false, puffins: false });
  assert.deepEqual([{ broken: ["dock", "gone"] }, { broken: ["dock"], ruined: false }].map((one) => cleaned(one).broken), [["dock"], []]);
  assert.deepEqual([["blast"], ["kegs"], []].map((has) => cleaned({ has, cleared: 5 })).map((c) => [c.has, c.cleared]), [[["blast", "dynamite"], 5], [["kegs", "dynamite"], 0], [[], 0]], "a part brings the boat it goes with, and rocks are only gone with a big blast");
  assert.deepEqual([true, false, "supplies", "oil"].map((ends) => cleaned({ ends }).ends), ["never", "never", "supplies", "oil"]);
  assert.deepEqual(cleaned(undefined).night, 1);
  assert.deepEqual([undefined, "yes", true].map((intros) => cleaned({ intros }).intros), [false, false, true], "nights only stop for intros when that's picked");
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(g, { night: 2, has: Object.keys(UPGRADES), ends: "supplies" });
  assert.equal(Object.keys(g.has).length, Object.keys(UPGRADES).length);
  assert.equal(g.supplies, START);
  setUp(g, { night: 12, ends: "supplies" });
  assert.ok(g.supplies > START, "a late night starts with enough to get through it");
});

test("the day before any night can be tried, with everything a day can have", () => {
  for (const [night, ends] of [[1, "never"], [7, "never"], [9, "supplies"]]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(night));
    setUp(g, { night, ends, from: "day", puffins: true, dangers: { ...none, monsters: 1, fog: 1 } });
    assert.deepEqual(JOBS.filter((id) => isThere(g, id)), JOBS.filter((id) => id !== "garden" || ends === "supplies"));
    assert.ok(askFor(g, "sailor") && doJob(g, "lighthouse"));
    assert.equal(doJob(g, "dock").tamed, true);
    startNight(g);
    assert.equal(g.mode, "play");
    // Trying another night after it starts from nothing.
    setUp(g, { night, ends });
    assert.deepEqual([g.day, g.tamed, g.eased], [null, false, {}]);
  }
});
