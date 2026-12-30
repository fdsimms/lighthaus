import assert from "node:assert/strict";
import { test } from "node:test";
import { askFor, canDo, canMake, CARRY, comb, doJob, GROWN, isOver, isThere, JOBS, knownDay, LETTERS, make, mustPick, NOTHING_YET, parts, STUFF, TAMED, TIME } from "../src/day.js";
import { boardOf, cameOf, DO, FOUND_LETTERS, THINGS } from "../src/daywords.js";
import { islandFor, sailing } from "../src/dayplace.js";
import { DANGERS, much, pickForecast } from "../src/forecasts.js";
import { getReady } from "../src/home.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, startOver, step } from "../src/sea.js";
import { BOAT, boatsOn, isLost, isShort, START, uses } from "../src/supplies.js";
import { UPGRADES } from "../src/upgrades.js";
import { leads, person, playNight, playRun, seeded, shareLost, spendDay, WINDOWS } from "./player.js";

/** The day before a night like that. */
function dayBefore(night, more = {}, seed = 3) {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(seed)), { night, ...more });
  getReady(g);
  if (g.forecasts.length) pickForecast(g, g.forecasts[0]);
  return g;
}
const plenty = { plank: 9, rope: 9, iron: 9, glass: 9 };

test("a run starts with a night, and every night after it has a day before it", () => {
  const seen = [], game = playRun({ size: WINDOWS.computer, seed: 4, longest: 6, watch: (g) => seen.push([g.night, !!g.day]) });
  assert.deepEqual(seen.map(([, day]) => day), seen.map(([night]) => night > 1));
  startOver(game);
  assert.deepEqual([game.day, game.bag.plank, game.fed, game.tamed, game.ripe], [null, 0, 0, false, 0]);
});

test("there's time for three things, each of them once, and never before tonight's forecast is picked", () => {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(3)), { night: 5, bag: { ...plenty } });
  getReady(g);
  assert.equal(g.forecasts.length, 2);
  assert.deepEqual(JOBS.filter((id) => canDo(g, id)), []);
  pickForecast(g, g.forecasts[0]);
  assert.ok(doJob(g, "garden"));
  assert.equal(doJob(g, "garden"), null);
  assert.ok(make(g, g.offer[0]));
  assert.ok(comb(g, [0]));
  assert.equal(g.day.left, TIME - 3);
  assert.equal(doJob(g, "dock"), null);
  startNight(g);
  assert.equal(g.day, null);
});

test("there's more to do as there are more dangers, and nothing that's no use", () => {
  const there = (night, more) => JOBS.filter((id) => isThere(dayBefore(night, more), id));
  assert.deepEqual(there(2), ["dock", "lighthouse", "garden", "shed", "beach"]);
  assert.deepEqual(there(2, { veiled: false }), ["dock", "garden", "shed", "beach"], "no fog, nothing to clean the lens for");
  const g = dayBefore(9);
  g.tonight = { more: "wind", none: "fog" };
  assert.ok(isThere(g, "lighthouse"), "there's fog on the rocks also when none drifts in");
  g.tamed = true;
  assert.ok(!isThere(g, "dock"));
  assert.ok(isThere(dayBefore(2, { rescued: 1 }), "camp"));
});

test("feeding the monster takes one off how much of it there is, tonight only, and a clean lens takes none of the fog away", () => {
  for (const [job, danger, less] of [["dock", "monsters", 1], ["lighthouse", "fog", 0]]) {
    const g = dayBefore(9);
    for (const [tonight, before] of [[{ more: danger, none: "wind" }, 2], [{ more: "wind", none: "pirates" }, 1]]) {
      Object.assign(g, { tonight, eased: {}, day: { left: 3, done: {}, beach: [] } });
      assert.equal(much(g, danger), before);
      assert.ok(doJob(g, job));
      assert.equal(much(g, danger), before - less);
      assert.ok(g.eased[danger]);
    }
    startNight(g);
    if (danger === "fog") assert.ok(g.fog.some((bank) => !bank.home));
    g.mode = "ashore";
    getReady(g);
    assert.deepEqual(g.eased, {});
  }
});

test("the board says what fog there is tonight, and once the lens is clean", () => {
  const fog = (night, tonight = null) => { const g = Object.assign(dayBefore(night), { forecasts: [], tonight }); return () => boardOf(g).filter(({ id }) => id === "fog").map(({ sorted, words }) => (sorted ? "done: " : "") + words).join() + (doJob(g, "lighthouse") ? "" : "!"); };
  for (const [night, tonight, words] of [[2, null, "Fog"], [7, { more: "wind", none: "fog" }, "Fog"], [7, null, "More fog"], [8, { more: "fog", none: "wind" }, "Thick fog"]]) {
    const board = fog(night, tonight);
    assert.deepEqual([board(), board()], [words, "done: Clean lens!"], `night ${night}`);
  }
});

test("a fed monster takes fewer boats from somebody who ignores the bubbles", () => {
  for (const size of Object.values(WINDOWS)) {
    const lost = (tonight) => shareLost({ night: 7, size, tonight, play: (g) => leads(g, { dodges: false }) }, 80);
    assert.ok(lost({ none: "monsters", more: "" }) < lost(null) - 0.03);
  }
});

test("fed three days in a row, the monster leaves boats alone for the rest of the run, and goes after pirates", () => {
  const g = dayBefore(2);
  for (let day = 1; day <= TAMED; day++) {
    const did = doJob(g, "dock");
    assert.deepEqual([did.fed, did.tamed], [day, day === TAMED]);
    g.night++;
    getReady(g);
    if (g.forecasts.length) pickForecast(g, g.forecasts[0]);
  }
  assert.ok(g.tamed && !isThere(g, "dock"));
  // A day without any starts it over.
  const missed = dayBefore(2);
  doJob(missed, "dock");
  getReady(missed);
  getReady(missed);
  assert.equal(doJob(missed, "dock").fed, 1);
  let pirates = 0;
  // About one ship every four nights: help, and not the end of pirates.
  for (let seed = 1; seed <= 50; seed++) {
    const game = newGame(placeFor(...WINDOWS.computer), seeded(seed));
    Object.assign(game, { night: 6, endless: true, tamed: true });
    startNight(game);
    while (game.mode === "play" && game.clock < 200) for (const one of step(game, 1 / 30)) {
      assert.ok(!(one.what === "wrecked" && one.by === "monster"));
      if (one.what === "piratesWrecked" && one.by === "monster") pirates++;
    }
  }
  assert.ok(pirates > 5, `it only got ${pirates} pirate ships in 50 nights`);
});

test("the garden gives more the longer it grows, up to three days", () => {
  const g = dayBefore(2);
  assert.deepEqual([doJob(g, "garden").supplies, g.supplies], [GROWN[0], START + GROWN[0]]);
  for (const want of [GROWN[0], GROWN[1], GROWN[2], GROWN[2]]) {
    getReady(g);
    const copy = structuredClone({ ...g, place: null, random: null });
    assert.equal(doJob({ ...copy, random: g.random }, "garden").supplies, want);
  }
});

test("there's always enough on the beach for one of the three things, and more after ships have sunk", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = dayBefore(2 + (seed % 8), { found: Object.keys(UPGRADES), letters: LETTERS, wrecks: seed % 4 }, seed), { beach } = g.day;
    assert.equal(beach.length, Math.min(6, 4 + (seed % 4)));
    assert.ok(beach.every((thing) => STUFF.includes(thing)));
    const all = Object.fromEntries(STUFF.map((what) => [what, beach.filter((thing) => thing === what).length]));
    assert.ok(g.offer.some((id) => parts({ bag: all }, id).every(Boolean)));
  }
  for (const [id, { needs, trial }] of Object.entries(UPGRADES)) if (!trial) assert.ok(needs.length > 1 && needs.length <= CARRY && needs.every((what) => STUFF.includes(what)), id);
});

test("only three things can be carried home, and what's made uses them up", () => {
  const g = dayBefore(2, { letters: LETTERS, wrecks: 2 });
  const { things } = comb(g, [0, 1, 2, 3, 4]);
  assert.equal(things.length, CARRY);
  assert.equal(Object.values(g.bag).reduce((a, b) => a + b), CARRY);
  const h = dayBefore(2, { bag: { plank: 1, rope: 0, iron: 0, glass: 0 } });
  h.offer = ["rudder", "box"];
  assert.deepEqual([canMake(h, "rudder"), canMake(h, "box"), parts(h, "box"), make(h, "rudder")], [false, false, [true, false], null]);
  h.bag.iron = 2;
  assert.equal(make(h, "bell"), null, "it isn't one of today's");
  assert.deepEqual(make(h, "rudder"), { what: "shed", made: "rudder" });
  assert.deepEqual([h.has, h.bag, h.offer, h.day.left], [{ rudder: 1 }, { plank: 0, rope: 0, iron: 1, glass: 0 }, [], TIME - 1]);
});

test("a letter in a bottle takes up room, and the next one is another", () => {
  const g = dayBefore(2);
  g.day.beach = ["bottle", "plank"];
  assert.deepEqual(comb(g, [0, 1]), { what: "beach", things: ["bottle", "plank"], letter: 0 });
  getReady(g);
  g.day.beach = ["bottle"];
  assert.equal(comb(g, [0]).letter, 1);
  startOver(g);
  assert.equal(g.letters, 2, "they aren't lost with the run");
  for (let seed = 1; seed <= 40; seed++) assert.ok(!dayBefore(3, { letters: LETTERS }, seed).day.beach.includes("bottle"));
});

test("a sailor who was picked up is there the next day, and gives the keeper time for one more thing", () => {
  const { game } = playNight({ night: 3, size: WINDOWS.computer, seed: 2, play: (g) => leads(g) });
  assert.equal(game.rescued, 0);
  const g = dayBefore(3, { rescued: 1, bag: { ...plenty } });
  assert.equal(doJob(g, "camp"), null);
  assert.ok(askFor(g, "sailor"));
  assert.deepEqual([g.day.left, g.day.time], [TIME + 1, TIME + 1]);
  assert.equal(askFor(g, "sailor"), null);
  startNight(g);
  assert.equal(g.rescued, 0);
});

test("when tonight couldn't be got through, the garden comes first", () => {
  const g = dayBefore(4, { supplies: 0, bag: { ...plenty } });
  assert.ok(isShort(g) && mustPick(g));
  assert.ok(doJob(g, "dock"));
  assert.ok(make(g, g.offer[0]));
  assert.equal(comb(g, [0]), null, "that would have been the last thing");
  assert.ok(doJob(g, "garden"));
  assert.ok(!mustPick(g));
  startNight(g);
  assert.ok(!isLost(g));
  // It's always enough, even with nothing left and picked the day before.
  for (let night = 2; night <= 14; night++) {
    const late = dayBefore(night, { supplies: 0, ripe: 1 });
    assert.ok(doJob(late, "garden").supplies >= GROWN[0]);
    assert.ok(!isShort(late), `night ${night}`);
  }
});

test("spending a day gets further than letting it pass, and so does weighing it instead of always doing the same", () => {
  const far = (day) => Object.values(WINDOWS).flatMap((size) => Array.from({ length: 14 }, (_, i) => playRun({ size, seed: i + 1, play: person(), day }).night)).reduce((a, b) => a + b) / 42;
  const [weighs, nothing] = [far(undefined), far(() => {})];
  assert.ok(weighs > nothing + 1, `${weighs} and ${nothing}`);
  const g = dayBefore(3);
  spendDay(g);
  assert.equal(g.day.left, 0);
});

test("the day is over when there's no time, or nothing left that's any use", () => {
  const g = Object.assign(dayBefore(2), { offer: ["bell"] });
  assert.equal(isOver(g), false);
  for (const id of ["dock", "lighthouse", "garden", "beach"]) g.day.done[id] = true;
  assert.ok(canDo(g, "shed"));
  assert.equal(isOver(g), true, "nothing can be made");
  g.bag = { plank: 0, rope: 1, iron: 1, glass: 0 };
  assert.equal(isOver(g), false);
  g.day.left = 0;
  assert.equal(isOver(g), true);
});

test("a sea monster on the keeper's side isn't in a forecast, and the shed has nothing against it", () => {
  for (let seed = 1; seed < 40; seed++) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed));
    Object.assign(g, { mode: "ashore", night: 9, tamed: true, found: Object.keys(UPGRADES) });
    getReady(g);
    assert.ok(!g.forecasts.includes("monsters") && !g.offer.includes("red"));
  }
});

test("there are words for each thing to do, for what comes of it, and for each letter", () => {
  assert.deepEqual(Object.keys(DO), JOBS);
  assert.equal(FOUND_LETTERS.length, LETTERS);
  assert.deepEqual(Object.keys(THINGS), [...STUFF, "bottle"]);
  const g = dayBefore(9, { rescued: 1, bag: { plank: 3, rope: 3, iron: 3, glass: 3 } });
  g.day.left = 9;
  g.tonight = { more: "wind", none: "pirates" };
  assert.ok(!cameOf(g, askFor(g, "sailor")).includes("undefined"));
  for (const id of ["dock", "lighthouse", "garden"]) {
    assert.ok(DO[id].does(g).length > 10 && !DO[id].does(g).includes("undefined"), id);
    assert.ok(!cameOf(g, doJob(g, id)).includes("undefined"), id);
  }
  g.day.beach = ["plank", "bottle", "plank", "iron"];
  assert.match(cameOf(g, comb(g, [0, 1, 2])), /^You brought back 2 planks\./);
  assert.match(cameOf(g, make(g, g.offer[0])), / finished\. /);
  assert.deepEqual(boardOf(g).filter(({ sorted }) => sorted).map(({ id }) => id).sort(), ["fog", "monsters"]);
});

test("a page that's loaded again goes on with the same day", () => {
  assert.equal(newGame(placeFor(...WINDOWS.computer), seeded(1), { letters: 4 }).letters, 4);
  const g = dayBefore(5, { letters: 2 });
  doJob(g, "garden");
  const kept = knownDay(JSON.parse(JSON.stringify(knownDay(g))));
  for (const what of ["day", "bag", "ripe", "fed", "wasFed", "tamed", "eased", "letters"]) assert.deepEqual(kept[what], g[what], what);
  assert.deepEqual(knownDay(undefined), { ...NOTHING_YET(), letters: 0 });
});

test("the sailboats by day only ever start over where nobody can see them, and there's one on the sea at every moment", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const isle = islandFor(placeFor(...size)), isOut = ({ x }) => x < -6 || x > isle.world + 6;
    let before = sailing(isle, 0), jumps = 0;
    assert.ok(before.every((boat) => !isOut(boat)), `${name}: a boat starts out of sight`);
    for (let t = 0.1; t < 1200; t += 0.1) {
      const now = sailing(isle, t);
      now.forEach((boat, i) => {
        if (Math.abs(boat.x - before[i].x) < 1) return;
        jumps++;
        assert.ok(isOut(boat) && isOut(before[i]), `${name}: a boat jumps from ${before[i].x} to ${boat.x}`);
      });
      assert.ok(now.some((boat) => !isOut(boat)), `${name}: an empty sea after ${t} seconds`);
      before = now;
    }
    assert.ok(jumps > 3, `${name}: they never started over`);
  }
});
