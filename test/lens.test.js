import assert from "node:assert/strict";
import { test } from "node:test";
import { canPick, isWarning, knownLens, LENSES, WARNS } from "../src/lens.js";
import { NEW, OWN_BOATS, PUSHED, sirenWords, STILL_LED } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { ALL_BROKEN } from "../src/ruin.js";
import { repairedNow } from "../src/ruinwords.js";
import { cleanRun, runOf, takeUp } from "../src/saves.js";
import { isDragged, lights, newGame, pool, seenFrom, startNight, step } from "../src/sea.js";
import { cleaned, setUp } from "../src/trying.js";
import { offerThree } from "../src/upgrades.js";
import { person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

/** A night with this lens, and nothing on it but what the test puts there. */
function empty(lens, { size = WINDOWS.computer, broken = [], ...more } = {}) {
  const g = newGame(placeFor(...size), seeded(2), { lens, broken });
  startNight(g);
  return Object.assign(g, { rocks: [], boats: [], due: [], fog: [], wind: 0, nextMonster: 1e9, shining: true, ...more });
}
const boat = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, sure: 0, ...more });
const pirates = (x, y) => ({ pirates: true, x, y, a: 0, speed: 9, rocking: 0, age: 0, seen: -9, left: false, sunk: 0 });
const run = (g, seconds, each = () => {}) => { const all = []; for (let i = 0; i < seconds * 30; i++) { each(g); all.push(...step(g, 1 / 30)); } return all; };

test("every lens can be told apart, and one that isn't there is the clear one", () => {
  for (const { name, does } of Object.values(LENSES)) assert.ok(name && does);
  assert.deepEqual(["warning", "twin", undefined, "toString"].map(knownLens), ["warning", "clear", "clear", "clear"]);
  assert.equal(newGame(placeFor(...WINDOWS.computer)).lens, "clear");
});

test("boats and pirates flee from a warning light, from farther away, and the player's own boats still follow it", () => {
  const g = empty("warning"), y = g.place.horizon + 45;
  Object.assign(g, { rocks: [{ x: 122, y, r: 6 }], aim: { x: 80, y } });
  const one = boat(60, y), ship = pirates(103, y), own = { kind: "rescue", x: 80, y: y + 17, a: 0, left: false, speed: 12, age: 9, seen: 0, sunk: 0, aboard: 0, guests: [], rocking: 0, gone: false };
  Object.assign(g, { boats: [one], pirates: [ship], specials: [own] });
  const all = run(g, 5);
  assert.ok(one.x < 45, `${one.x}`);
  assert.ok(own.y < y + 14, `${own.y}`);
  assert.ok(ship.sunk && all.some((e) => e.what === "piratesWrecked"), "they flee onto the rock behind them");
  assert.ok(Math.abs(seenFrom(g).x / seenFrom(empty("clear")).x - WARNS) < 0.001);
  assert.deepEqual(pool(g), pool(empty("clear")), "it isn't any wider on the water");
});

test("a warning light on a rock keeps a boat off it, and on bubbles it scares the monster away", () => {
  const sunk = (lens) => {
    const g = empty(lens), y = g.place.horizon + 45, one = boat(45, y + 3);
    Object.assign(g, { rocks: [{ x: 90, y, r: 6 }], aim: { x: 90, y }, boats: [one] });
    run(g, 6);
    return one.sunk > 0;
  };
  const scared = (lens) => run(empty(lens, { due: [900], monsters: [{ x: 80, y: 120, rise: 3, stay: 3, t: 0, nextBubble: 9 }], aim: { x: 80, y: 120 } }), 3.2).some((e) => e.what === "scared");
  assert.deepEqual(["clear", "warning"].map(sunk), [true, false]);
  assert.deepEqual(["clear", "warning"].map(scared), [false, true]);
});

test("while the lens is cracked, there's none to pick, and it doesn't matter which one was", () => {
  assert.deepEqual([ALL_BROKEN, ["lens"], ["gears", "tank", "dock"], []].map(canPick), [false, false, true, true]);
  const g = empty("warning", { broken: ["lens"] });
  assert.ok(!isWarning(g));
  assert.deepEqual(lights(g), lights(empty("clear", { broken: ["lens"] })));
  assert.match(repairedNow("lens", { broken: ["dock"] }), /pick another lens/);
  assert.match(repairedNow("lens", { broken: [] }), /pick another lens/);
  assert.doesNotMatch(repairedNow("dock", { broken: [] }), /lens/);
});

test("a lens lasts for the whole run, also when it's gone on with later", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(g, { night: 1, ends: "supplies", lens: "warning" });
  startNight(g);
  assert.ok(isWarning(g) && !g.broken.length && g.supplies > 0);
  const kept = JSON.parse(JSON.stringify(runOf(g, []))), later = newGame(g.place, seeded(2));
  takeUp(later, cleanRun(kept));
  assert.ok(isWarning(later));
  for (const lens of ["twin", undefined]) assert.equal(cleanRun({ ...kept, lens }).lens, "clear", "one that isn't there, and a run from before there were any");
  assert.equal(cleaned({ lens: "gone" }).lens, "clear");
  assert.equal(cleaned({ lens: "warning", broken: ["lens"] }).lens, "clear", "it has to be repaired for that");
  assert.equal(cleaned({ lens: "warning", broken: ["dock"] }).lens, "warning");
});

test("nothing that's said with a warning lens tells anybody to lead boats with the light", () => {
  for (const [id, words] of Object.entries(PUSHED)) assert.doesNotMatch(words, /follow|[Ll]ead/, id);
  for (const hears of [true, false]) for (const words of Object.values(sirenWords(hears, true))) assert.doesNotMatch(words, /follow/);
  assert.match(sirenWords(true, false).gone, /follow your light again/);
  // What's said without it does for each of these, or there'd be no need for other words.
  for (const id of ["boats", "monsters", "pirates", "fish"]) assert.notEqual(PUSHED[id], NEW[id]);
  // The boats that he sends out and that aren't dragged do follow it, and that's said when they go.
  assert.deepEqual(Object.keys(STILL_LED), Object.keys(OWN_BOATS).filter((kind) => !isDragged(empty("warning"), { kind })));
  for (const words of Object.values(STILL_LED)) assert.match(words, /This one follows your light/);
});

test("the shed doesn't make what a warning lens does already", () => {
  for (const lens of ["clear", "warning"]) {
    const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(4), { lens, found: ["red"] }), { night: 5 });
    assert.equal(Array.from({ length: 60 }, () => offerThree(g)).some((three) => three.includes("red")), lens === "clear");
  }
});

test("with a warning lens about as many boats are lost as with the clear one", () => {
  for (const size of Object.values(WINDOWS)) {
    const [clear, warning] = ["clear", "warning"].map((lens) => shareLost({ night: 6, size, lens, play: person() }, 24));
    assert.ok(Math.abs(warning - clear) < 0.2, `${warning} against ${clear}`);
  }
});

test("whole runs can be played with each of them", () => {
  for (const lens of Object.keys(LENSES)) {
    const g = playRun({ size: WINDOWS.computer, seed: 3, lens, sails: true });
    assert.ok(g.night > 2 && g.lens === lens);
    assert.ok(playNight({ night: 3, size: WINDOWS.computer, seed: 3, lens, play: person() }).ended);
  }
});
