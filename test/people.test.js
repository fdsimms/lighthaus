import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { askFor, atCamp, canDo, canHelp, canMake, COOKED, doJob, HELPS, isOver, isThere, JOBS, knownDay, make, newDay, NOTHING_YET, parts, TIME } from "../src/day.js";
import { homeOf, islandFor, spotOf } from "../src/dayplace.js";
import { isOn, much } from "../src/forecasts.js";
import { getReady } from "../src/home.js";
import { onPath } from "../src/island.js";
import { comingTonight, knownPeople, moveIn, PEOPLE, whoComes } from "../src/people.js";
import { FOUND_LETTERS } from "../src/daywords.js";
import { FOLK, lineUp, namesOf, offerOf } from "../src/peoplewords.js";
import { placeFor } from "../src/place.js";
import { HEARS, isCalled, LANTERNS, newGame, onRocks, startNight, startOver, step } from "../src/sea.js";
import { CREW, isLost, mostYet, uses } from "../src/supplies.js";
import { setUp } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { leads, person, playNight, playRun, seeded, WINDOWS } from "./player.js";

const EVERYBODY = Object.keys(PEOPLE), FLOAT = EVERYBODY.filter((id) => !PEOPLE[id].boat), SAIL = EVERYBODY.filter((id) => PEOPLE[id].boat);
const phone = WINDOWS["phone upright"];
/** A night with nothing on it but what's put there. */
function quietNight(who, { night = 6, seed = 3, size = phone, has = {}, dangers = {} } = {}) {
  const game = newGame(placeFor(...size), seeded(seed));
  Object.assign(game, { night, has, endless: true, tonight: { set: { monsters: 0, pirates: 0, wind: 0, sirens: 0, fog: 0, fish: 0, ship: 0, ...dangers, guests: [who].flat() } } });
  startNight(game);
  return game;
}
/** Until `done` says so, or the night is over. Answers with everything that happened. */
function goOn(game, done, play = () => {}, longest = 200) {
  const all = [];
  while (game.mode === "play" && game.clock < longest && !done(game, all)) {
    play(game);
    all.push(...step(game, 1 / 30));
  }
  return all;
}
/** The day before this night, with these people on the island. */
function dayWith(people, { night = 7, ...more } = {}) {
  const game = newGame(placeFor(...phone), seeded(5));
  Object.assign(game, { night, people, supplies: 20 });
  getReady(game);
  return Object.assign(game, { forecasts: [], ...more });
}

test("somebody comes on about two nights in three, never one who lives here already, and never before they're any use", () => {
  let nights = 0, came = 0, before = null;
  for (let seed = 1; seed <= 60; seed++) {
    const game = newGame(placeFor(...phone), seeded(seed));
    for (let night = 2; night < 9; night++) {
      Object.assign(game, { night });
      newDay(game);
      nights++;
      if (!game.visitor) {
        assert.ok(game.quiet < 3, "not three nights in a row");
        continue;
      }
      came++;
      assert.ok(PEOPLE[game.visitor].from <= night && !game.people.includes(game.visitor), game.visitor);
      // Every other one moves in.
      if (came % 2) game.people.push(game.visitor);
    }
    before = game;
  }
  assert.ok(came / nights > 0.45 && came / nights < 0.7, `${came} of ${nights}`);
  Object.assign(before, { night: 9, people: [...EVERYBODY] });
  assert.equal(whoComes(before), null);
});

test("nobody comes on the first night, on the icy sea, or when none was drawn", () => {
  for (const icy of [false, true]) {
    const game = newGame(placeFor(...phone), seeded(2), { icy });
    startNight(game);
    assert.deepEqual([game.visitor, game.dueGuests], [null, []]);
  }
  assert.deepEqual(comingTonight(Object.assign(newGame(placeFor(...phone), seeded(2)), { night: 5 }), 30), []);
});

test("those in the water float in, clear of the rocks, wait, and drift off again if nobody comes", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const who of FLOAT) for (let seed = 1; seed <= 12; seed++) {
    const game = quietNight(who, { seed, size });
    goOn(game, (g) => g.drift.length);
    // With no boats out there that could pick them up.
    Object.assign(game, { boats: [], due: [1e9] });
    const [one] = game.drift, since = game.clock;
    let still = 0, was = null;
    const seen = goOn(game, () => {
      assert.ok(!onRocks(game, one.x, one.y, 3), `${name}, ${who}, ${seed}`);
      if (was && was.x === one.x && was.y === one.y) still += 1 / 30;
      was = { x: one.x, y: one.y };
      return !game.drift.length;
    });
    assert.ok(still > 14, `${name}, ${who}, ${seed}: a boat has time to get to them, and it was ${still}`);
    assert.ok(game.clock - since < 65);
    assert.deepEqual(seen.filter(({ what }) => what === "driftedOff"), [{ what: "driftedOff", who }]);
    assert.deepEqual(game.people, []);
  }
});

test("a boat that comes close picks them up, and once it's in they live on the island", () => {
  for (const who of FLOAT) {
    const game = quietNight(who);
    goOn(game, (g) => g.drift[0]?.x > 10 && g.boats.some((b) => !b.sunk));
    const [one] = game.drift, boat = game.boats.find((b) => !b.sunk), before = game.supplies = 5;
    // Nobody else is out there who could bring supplies.
    game.adrift = [];
    Object.assign(boat, { x: one.x + 7, y: one.y, aboard: 0, net: 0 });
    const [{ what, who: it }] = step(game, 1 / 30).filter((e) => e.what === "aboard" && e.who);
    assert.deepEqual([what, it, boat.guests, game.drift.length, game.people.length], ["aboard", who, [who], 0, 0]);
    Object.assign(boat, { x: game.place.dock.x - 1, y: game.place.dock.y, seen: game.clock });
    const { guests } = goOn(game, (g, all) => all.some((e) => e.what === "docked")).find((e) => e.what === "docked");
    assert.deepEqual([guests, game.people, game.newcomers, boat.guests], [[who], [who], [who], []]);
    // The boat's own, and as much as a crew brings.
    assert.equal(game.supplies, before + 4 + CREW);
  }
});

test("those with a boat of their own are led in like anybody else, and it brings no supplies but theirs", () => {
  for (const who of SAIL) {
    const game = quietNight(who, { seed: 6 });
    game.supplies = 0;
    goOn(game, (g) => g.boats.some((b) => b.who));
    const boat = game.boats.find((b) => b.who);
    assert.deepEqual([boat.who, boat.guests, boat.fishing, boat.steam], [who, [who], false, false]);
    Object.assign(boat, { x: game.place.dock.x - 1, y: game.place.dock.y, seen: game.clock });
    const brought = game.brought;
    goOn(game, () => boat.docked);
    assert.deepEqual([game.people, game.supplies, game.brought], [[who], CREW, brought]);
  }
});

test("nobody drowns: when the boat they're on sinks, they hold on to a piece of it, and it isn't a boat that was lost", () => {
  for (const who of SAIL) {
    const game = quietNight(who, { seed: 6 });
    goOn(game, (g) => g.boats.some((b) => b.who));
    // Nobody leads the other boats here, so one of them may have sunk by now.
    game.adrift.length = 0;
    const boat = game.boats.find((b) => b.who), [rock] = game.rocks;
    Object.assign(boat, { x: rock.x, y: rock.y, age: 9 });
    const lost = game.lost, [sunk] = step(game, 1 / 30).filter((e) => e.what === "wrecked");
    assert.deepEqual([sunk.who, sunk.guests, sunk.adrift, game.lost, game.adrift.length, game.drift.map((one) => one.who)], [who, [who], false, lost, 0, [who]]);
    assert.ok(!onRocks(game, game.drift[0].x, game.drift[0].y, 3));
  }
  // On an ordinary boat, its own crew is in the water too.
  const game = quietNight([], { seed: 6 });
  goOn(game, (g) => g.boats.length);
  const [boat] = game.boats, [rock] = game.rocks;
  Object.assign(boat, { x: rock.x, y: rock.y, age: 9, guests: ["carpenter"] });
  game.due.push(1e9);
  step(game, 1 / 30);
  assert.deepEqual([game.lost, game.adrift.length, game.drift.length], [1, 1, 1]);
});

test("whoever is still out there in the morning isn't on the island, and can come another night", () => {
  const game = quietNight("carpenter");
  goOn(game, (g) => g.drift.length);
  for (const one of game.drift) one.t = 20;
  Object.assign(game, { due: [], boats: [], endless: false, supplies: 40 });
  const morning = goOn(game, () => false).find((e) => e.what === "morning");
  assert.deepEqual([morning.adrift, morning.of, game.people, game.drift, game.mode], [["carpenter"], 0, [], [], "ashore"]);
});

test("the pirate who quit is left behind by a ship that was wrecked", () => {
  let met = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const game = quietNight("pirate", { seed, dangers: { pirates: 2 }, night: 6 });
    goOn(game, (g) => g.pirates.some((s) => s.x > 20));
    assert.deepEqual(game.drift, []);
    const ship = game.pirates.find((s) => s.x > 20), [rock] = game.rocks;
    if (!ship) continue;
    Object.assign(ship, { x: rock.x, y: rock.y, age: 9, seen: game.clock });
    const [guest] = step(game, 1 / 30).filter((e) => e.what === "guest");
    assert.equal(guest.who, "pirate");
    assert.equal(game.drift[0].who, "pirate");
    met++;
  }
  assert.ok(met > 6);
  // With no pirates tonight, she floats in like the others.
  const game = quietNight("pirate");
  goOn(game, (g) => g.drift.length);
  assert.equal(game.drift[0].who, "pirate");
});

test("a run isn't lost while somebody who could still be brought in would be enough", () => {
  const game = quietNight("carpenter", { night: 3 });
  goOn(game, (g) => g.drift.length && g.boats.some((b) => !b.sunk));
  Object.assign(game, { endless: false, due: [], boats: [game.boats.find((b) => !b.sunk)], supplies: uses(3) - 4 - CREW });
  game.adrift = [];
  assert.equal(mostYet(game), uses(3));
  assert.ok(!isLost(game));
  game.drift = [];
  assert.ok(isLost(game));
});

test("a simulated player who goes for them brings in far more of them than one who doesn't", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const met = (meets) => {
      let sum = 0;
      for (let seed = 1; seed <= 40; seed++) sum += playNight({ night: 4, size, seed, tonight: { set: { monsters: 1, pirates: 1, wind: 0, sirens: 0, fog: 0, fish: 1, ship: 0, guests: [FLOAT[seed % 3]] } }, play: person({ meets }) }).game.people.length;
      return sum / 40;
    };
    const goes = met(true), leaves = met(false);
    assert.ok(goes > 0.45, `${name}: ${goes}`);
    assert.ok(goes > leaves * 1.4, `${name}: ${goes} against ${leaves}`);
  }
});

test("one of them helps each day, it takes no time, and never the same one two days in a row", () => {
  const game = dayWith(["cook", "balloonist"]);
  assert.deepEqual(atCamp(game), ["cook", "balloonist"]);
  assert.ok(isThere(game, "camp") && canDo(game, "camp"));
  assert.equal(doJob(game, "camp"), null, "somebody has to be asked");
  assert.equal(askFor(game, "singer"), null, "she doesn't live here");
  assert.deepEqual(askFor(game, "cook"), { what: "camp", who: "cook", supplies: COOKED });
  assert.deepEqual([game.supplies, game.day.left], [20 + COOKED, TIME]);
  assert.equal(askFor(game, "balloonist"), null, "one a day");
  assert.ok(!canDo(game, "camp"));
  getReady(game);
  game.forecasts = [];
  assert.ok(!canHelp(game, "cook") && canHelp(game, "balloonist"));
  assert.equal(askFor(game, "cook"), null);
  // A day with nobody asked, and they're all rested.
  getReady(game);
  game.forecasts = [];
  assert.ok(canHelp(game, "cook"));
});

test("somebody at the camp can still help once there's no time left", () => {
  const game = dayWith(["cook"]);
  game.day.left = 0;
  assert.ok(isOver(game) && canDo(game, "camp"));
  assert.ok(askFor(game, "cook"));
  assert.ok(isOver(game) && !canDo(game, "camp"));
});

test("the carpenter has a part that's missing, and only one", () => {
  const game = dayWith(["carpenter"]), id = game.offer.find((one) => UPGRADES[one].needs.length === 3) ?? game.offer[0], { needs } = UPGRADES[id];
  const all = Object.fromEntries(Object.keys(NOTHING_YET().bag).map((what) => [what, needs.filter((one) => one === what).length]));
  game.bag = { ...all, [needs[0]]: all[needs[0]] - 1 };
  assert.ok(!canMake(game, id));
  askFor(game, "carpenter");
  assert.deepEqual(parts(game, id), needs.map(() => true));
  if (needs.length > 1) {
    const [a, b] = needs, short = { ...all };
    short[a]--, short[b]--;
    assert.ok(parts({ ...game, bag: short }, id).includes(false), "with two missing, one still is");
  }
  assert.ok(make(game, id));
  assert.deepEqual(game.bag, NOTHING_YET().bag, "never less than nothing");
  assert.ok(!canHelp(Object.assign(dayWith(["carpenter"]), { offer: [] }), "carpenter"), "there's nothing to make");
});

test("the pirate and the singer only help on days there's any use for it, and leave the danger there", () => {
  for (const who of ["pirate", "singer"]) {
    const danger = HELPS[who], game = dayWith([who]);
    assert.ok(isOn(game, danger) && canHelp(game, who));
    game.tonight = { more: danger, none: "fog" };
    assert.equal(much(game, danger), 2);
    askFor(game, who);
    assert.deepEqual([much(game, danger), game.eased[danger]], [2, 1], "as many come as without them");
    assert.ok(!canHelp(dayWith([who], { tonight: { none: danger, more: "fog" } }), who));
    assert.ok(!canHelp(dayWith([who], { night: 2 }), who));
  }
  assert.ok(!canHelp(dayWith(["singer"], { has: { wax: 1 } }), "singer"), "nobody hears them anyway");
});

/** A quiet night without rocks, after a day this one helped. */
const alone = (who) => Object.assign(quietNight([], { size: WINDOWS.computer }), { rocks: [], nextBoat: 999, eased: who ? { [HELPS[who]]: 1 } : {} });
const boatAt = (game, x, y) => (game.boats.push({ x, y, a: 0, speed: 0, turning: 0, nextTurn: 99, wanted: 0, age: 9, rocking: 0, flick: 0, sunk: 0, docked: 0, guests: [], bringing: null }), game.boats.at(-1));

test("with the pirate's help, pirates let one boat go and leave it alone for a while, and take the next", () => {
  for (const [who, sinks] of [["pirate", [false, true]], [null, [true]]]) {
    const game = alone(who), { place } = game, caught = [];
    for (const sinking of sinks) {
      game.boats = [];
      const y = place.horizon + 60, boat = boatAt(game, 90, y);
      Object.assign(game, { pirates: [], duePirates: [0] });
      step(game, 1 / 1000);
      Object.assign(game.pirates[0], { x: 84, y, age: 30 });
      const until = game.clock + 3, all = goOn(game, (g) => g.clock > until);
      caught.push(...all.filter((e) => ["letGo", "wrecked"].includes(e.what)).map((e) => e.what));
      assert.equal(!!boat.sunk, sinking);
    }
    assert.deepEqual(caught, sinks.map((sinking) => (sinking ? "wrecked" : "letGo")));
  }
});

test("with the singer's help, only boats close to the sirens hear them", () => {
  const hears = (who) => {
    const game = alone(who), y = game.place.horizon + 70, rock = { x: 30, y, r: 7 };
    game.rocks = [rock];
    game.sirens = { rock, t: 9, blind: 0, gone: 0 };
    return [HEARS - 20, HEARS + 20].map((far) => isCalled(game, boatAt(game, 30 + far, y)));
  };
  assert.deepEqual([hears("singer"), hears(null)], [[true, false], [true, true]]);
});

test("boats steer clear of the balloonist's lanterns, with the light and without it", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const wrecks = (eased) => {
      let sum = 0;
      for (let seed = 1; seed <= 24; seed++) {
        const game = newGame(placeFor(...size), seeded(seed));
        Object.assign(game, { night: 6, endless: true, eased, tonight: { set: { monsters: 0, pirates: 0, wind: 0, sirens: 0, fog: 0, fish: 0, ship: 0 } } });
        startNight(game);
        assert.equal(game.rocks.filter((r) => r.lantern).length, eased.rocks ? LANTERNS : 0);
        const lit = [...game.rocks].sort((b, a) => Math.hypot(a.x - game.place.dock.x, a.y - game.place.dock.y) - Math.hypot(b.x - game.place.dock.x, b.y - game.place.dock.y)).slice(0, LANTERNS);
        goOn(game, (g, all) => (sum += all.splice(0).filter((e) => e.what === "wrecked" && lit.some((r) => Math.hypot(r.x - e.x, r.y - e.y) < 16)).length, false), person());
      }
      return sum;
    };
    const without = wrecks({}), with_ = wrecks({ rocks: 1 });
    assert.ok(with_ <= without * 0.4, `${name}: ${with_} on those rocks, and ${without} without lanterns`);
  }
});

test("their help saves boats, over a whole night", () => {
  const lost = (tonight, eased) => {
    let sum = 0;
    for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 120; seed++) {
      const game = newGame(placeFor(...size), seeded(seed));
      Object.assign(game, { night: 7, endless: true, eased, tonight });
      startNight(game);
      goOn(game, () => false, person(), 300);
      sum += game.lost;
    }
    return sum;
  };
  assert.ok(lost(null, { rocks: 2 }) < lost(null, {}));
  assert.ok(lost({ more: "pirates" }, { pirates: 1 }) < lost({ more: "pirates" }, {}));
});

test("everybody who moved in stays for the runs after it, and what's kept of them survives another version of the game", () => {
  const game = dayWith(["cook", "singer"], { newcomers: ["singer"], helped: "cook" });
  const kept = knownDay(JSON.parse(JSON.stringify(knownDay(game))));
  assert.deepEqual([kept.people, kept.newcomers, kept.helped, kept.visitor], [["cook", "singer"], ["singer"], "cook", game.visitor]);
  assert.deepEqual(knownDay({ people: ["cook", "juggler", "cook"], visitor: "juggler" }).people, ["cook"]);
  assert.equal(knownDay({ people: ["cook", "juggler"], visitor: "juggler" }).visitor, null);
  assert.deepEqual(knownPeople(undefined), []);
  startOver(game);
  // The singer hasn't been met by day yet, so that's still to come. Nobody has to rest from the run before.
  assert.deepEqual([game.night, game.people, game.newcomers, game.visitor, game.helped], [1, ["cook", "singer"], ["singer"], null, null]);
  startNight(game);
  assert.deepEqual([game.people, game.newcomers], [["cook", "singer"], ["singer"]]);
  Object.assign(game, { night: 2, mode: "ashore" });
  getReady(game);
  assert.ok(isThere(game, "camp") && canHelp(game, "cook"), "from the first day on");
  const boat = { guests: ["pirate"] };
  assert.ok(!game.joined);
  assert.deepEqual([moveIn(game, boat), game.people, boat.guests], [["pirate"], ["cook", "singer", "pirate"], []]);
  // That's all for this run, and the next one can bring somebody else.
  Object.assign(game, { night: 9, quiet: 5 });
  assert.equal(whoComes(game), null);
  assert.ok(knownDay(JSON.parse(JSON.stringify(knownDay(game)))).joined);
  startOver(game);
  Object.assign(game, { night: 9, quiet: 5 });
  assert.ok(["carpenter", "balloonist"].includes(whoComes(game)));
  // And after the page was closed.
  const { people, newcomers } = JSON.parse(JSON.stringify(game)), later = newGame(placeFor(...phone), seeded(1), { people, newcomers });
  assert.deepEqual([later.people, later.newcomers], [["cook", "singer", "pirate"], ["singer", "pirate"]]);
  assert.deepEqual(newGame(placeFor(...phone), seeded(1)).people, []);
});

test("one moves in per run at most, and after enough runs everybody has", () => {
  let people = [], runs = 0;
  while (people.length < EVERYBODY.length && runs < 14) {
    const before = people;
    ({ people } = playRun({ size: WINDOWS.computer, seed: ++runs, longest: 12, people, play: (game) => leads(game, { tools: true }) }));
    assert.deepEqual(people.slice(0, before.length), before, "nobody leaves");
    assert.ok(people.length <= before.length + 1, `run ${runs}`);
  }
  assert.deepEqual([...people].sort(), [...EVERYBODY].sort());
});

test("there are words and pictures for everybody, wherever they are", () => {
  const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8"), drifting = read("pictures.js").split("const DRIFTING")[1].split("adriftOn")[0], onLand = read("dayart.js").split("const FOLK")[1].split("export const folk")[0];
  for (const [who, { boat }] of Object.entries(PEOPLE)) {
    const { seen, first, does, did, chat } = FOLK[who];
    for (const words of [seen, first, does, did, ...chat]) assert.ok(words.length > 10 && !words.includes("undefined"), who);
    assert.match(drifting, new RegExp(`\\b${who}: `), `${who} in the water, which can happen to somebody with a boat too`);
    assert.match(onLand, new RegExp(`\\b${who}: `), `${who} on the island`);
    if (boat) assert.match(read("pictures.js").split("const guests")[1].split("const DRIFTING")[0], new RegExp(`\\b${who}: `), `${who}'s boat`);
  }
});

test("somebody who's no use today says why", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(4));
  setUp(game, { night: 4, from: "day", ends: "never", dangers: { pirates: 0, sirens: 0 }, people: Object.fromEntries(Object.keys(PEOPLE).map((who) => [who, "here"])) });
  assert.equal(game.people.length, 5);
  for (const who of lineUp(game)) assert.ok(offerOf(game, who).length > 10, who);
  assert.equal(offerOf(game, "pirate"), FOLK.pirate.useless);
  assert.equal(offerOf(game, "cook"), FOLK.cook.useless);
  assert.ok(canHelp(game, lineUp(game)[0]) && !canHelp(game, lineUp(game).at(-1)), "whoever can help comes first");
  game.day.resting = "balloonist";
  assert.match(offerOf(game, "balloonist"), /^He helped yesterday\./);
  assert.equal(namesOf(["cook", "singer"]), "The cook and the singer");
});

test("by day nobody stands in front of anybody else, or where the keeper stops", () => {
  const everybody = ["sailor", ...EVERYBODY];
  for (const size of Object.values(WINDOWS)) {
    const isle = islandFor(placeFor(...size)), stops = JOBS.map((id) => onPath(isle, spotOf(isle, id))).filter(({ y }) => y === isle.top).map(({ x }) => x);
    for (const gathered of [true, false]) {
      const at = everybody.map((who) => homeOf(isle, who, everybody, gathered));
      for (const [i, x] of at.entries()) {
        for (const other of at.slice(i + 1)) assert.ok(Math.abs(x - other) >= 10, `${everybody[i]} at ${x}, and somebody at ${other}`);
        for (const stop of stops) assert.ok(Math.abs(x - stop) >= 10, `${everybody[i]} at ${x}, and the keeper at ${stop}`);
      }
    }
  }
});

test("a letter from the beach is something he remembers, never something to do", () => {
  for (const text of FOUND_LETTERS) assert.doesNotMatch(text, /(^|[.!] )(Don't|Never|Always|Feed|Lead|Leave|Pick|Steer|Shine|Keep|Save|Watch|Build)\b/, text);
});
