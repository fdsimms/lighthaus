import assert from "node:assert/strict";
import { test } from "node:test";
import { askFor, atCamp, canHelp } from "../src/day.js";
import { BURNS, canCook, DINNERS, EATS, FOODS, hasFood, MEALS, serve, SMELLS_IT, TAPPED, THROWN, WINDS_UP } from "../src/dinners.js";
import { getReady } from "../src/home.js";
import { cardOf, MEETS, whoIsNew } from "../src/meetwords.js";
import { cookOffers, dinnerFor, DINNER_WORDS, FOOD_BOAT, inOil, menuOf, menuWords } from "../src/oilwords.js";
import { placeFor } from "../src/place.js";
import { RUIN } from "../src/ruin.js";
import { landing, LOADS, newGame, startNight, step, useTool } from "../src/sea.js";
import { CREW, isLost, needs, START, uses } from "../src/supplies.js";
import { cleaned, OIL_RUN, setUp, usual } from "../src/trying.js";
import { UPGRADES } from "../src/upgrades.js";
import { leads, person, playNight, seeded, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
const make = (choice, seed = 1, size = WINDOWS.computer) => {
  const game = newGame(placeFor(...size), seeded(seed));
  setUp(game, { night: 6, dangers: NONE, ends: "oil", people: { cook: "here" }, ...choice });
  return game;
};
const night = (choice, seed, size) => {
  const game = make(choice, seed, size);
  startNight(game);
  return game;
};
const fromDock = ({ place: { dock } }, { x, y }) => Math.hypot(x - dock.x, (y - dock.y) * 1.3);

test("supplies that are oil are the only oil: no light or leak uses any at night, and it's gone in the morning", () => {
  for (const shining of [true, false]) {
    const game = night({ broken: ["tank"] });
    Object.assign(game, { due: [900], supplies: 99, shining, aim: { x: 60, y: game.place.low } });
    const had = game.supplies;
    for (let i = 0; i < 60 / AT; i++) assert.ok(step(game, AT).every((e) => e.what !== "dry"));
    assert.deepEqual([game.oil, game.supplies, game.lit], [100, had, shining]);
  }
  const game = night({ night: 3 });
  game.rocks = [];
  const had = game.supplies;
  let brought = 0;
  while (game.mode === "play" && game.clock < 300) leads(game), (brought += step(game, AT).filter((e) => e.what === "docked").length * 4);
  assert.equal(brought, 12);
  assert.equal(game.supplies, had + brought - uses(3));
});

test("there's no spare can on oil, and a giant lamp makes each night use more", () => {
  const game = night({ has: ["giant", "box"] });
  assert.deepEqual([game.tools.oil, useTool(game, "oil")], [0, false]);
  assert.equal(needs(game) - uses(6), 3);
  assert.equal(needs(Object.assign(game, { oily: false })) - uses(6), 0);
});

test("it's lost as soon as the boats that are left can't bring enough, and one with food doesn't count", () => {
  const game = night({ night: 6, dangers: { ...NONE, food: 1 } });
  Object.assign(game, { due: [game.meal.at], supplies: uses(6) - CREW + 1 });
  assert.equal(isLost(game), true);
  game.due.push(900);
  assert.equal(isLost(game), false);
});

test("a boat with food comes in a gap of its own, brings no oil, and is enough for two dinners", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const game = night({ dangers: { ...NONE, food: 1, load: seed % 2 } }, seed), { due, meal, load } = game, times = [...due].sort((a, b) => a - b);
    assert.deepEqual(times, due);
    assert.equal(due.filter((at) => at === meal.at).length, 1);
    if (load) assert.ok(due.includes(load.at) && load.at !== meal.at);
  }
  const game = night({ night: 2, dangers: { ...NONE, food: 1 } }), had = game.supplies;
  Object.assign(game, { rocks: [], due: [game.meal.at] });
  const food = game.food, all = [];
  while (game.mode === "play" && game.clock < 200) leads(game), all.push(...step(game, AT));
  assert.deepEqual(all.filter((e) => e.what === "docked").map((e) => e.load), ["food"]);
  assert.equal(game.food, food + MEALS.boat);
  assert.ok(game.supplies <= had - uses(2));
});

test("later in a run it comes on its own nights, once there's a cook, and never without oil", () => {
  const game = make({});
  for (let n = 1; n < 12; n++) {
    Object.assign(game, { night: n, tonight: null });
    assert.equal(hasFood(game), FOODS.includes(n));
    assert.equal(hasFood({ ...game, people: [] }), false);
    assert.equal(hasFood({ ...game, oily: false }), false);
  }
  assert.ok(FOODS.every((n) => !LOADS.includes(n)), "one green lamp a night");
});

test("a fishing boat with full nets brings food for a dinner", () => {
  for (const oily of [true, false]) {
    const game = night({ ends: oily ? "oil" : "supplies" }), { dock } = game.place, had = game.food;
    Object.assign(game, { rocks: [], due: [900], boats: [{ x: dock.x - 8, y: dock.y + 2, a: 0, speed: 8, color: 0, seen: 1, warn: false, sunk: 0, docked: 0, aboard: 0, net: 1, age: 20, rocking: 0, left: false, sure: 0 }] });
    for (let i = 0; i < 90 && !game.boats[0]?.docked; i++) step(game, AT);
    assert.equal(game.food, had + (oily ? MEALS.fish : 0));
  }
});

test("the cook makes one dinner a day out of food, only one that's any use, and he doesn't rest", () => {
  const game = make({ from: "day", dangers: { ...NONE, pirates: 1 } });
  assert.deepEqual(atCamp(game), ["cook"], "nobody else is there to ask first");
  assert.deepEqual(DINNERS.filter((id) => canCook(game, id)), ["coffee", "pie"]);
  assert.deepEqual(menuOf(game).map((one) => [one.id, one.can, !!one.why]), [["coffee", true, false], ["pie", true, false], ["stew", false, true]]);
  const { left } = game.day, had = game.supplies;
  assert.equal(askFor(game, "cook"), null, "he has to know what");
  assert.equal(askFor(game, "cook", "stew"), null);
  assert.equal(game.food, 1);
  assert.equal(askFor(game, "cook", "pie").dinner, "pie");
  assert.deepEqual([game.food, game.eased.pie, game.day.left, game.supplies], [0, 1, left, had]);
  game.food = 2;
  assert.equal(askFor(game, "cook", "coffee"), null, "one a day");
  getReady(game);
  assert.deepEqual([game.eased, canHelp(game, "cook")], [{}, true], "the next day");
  game.food = 0;
  assert.equal(canHelp(game, "cook"), false);
});

test("in the game itself he still makes soup", () => {
  const game = make({ ends: "supplies", from: "day" }), had = game.supplies;
  assert.equal(game.food, 0);
  assert.equal(askFor(game, "cook").supplies, 1);
  assert.equal(game.supplies, had + 1);
});

test("with strong coffee boats turn faster", () => {
  const turned = (dinner) => {
    const game = night({});
    if (dinner) serve(game, dinner);
    const y = (game.place.horizon + game.place.low) / 2;
    Object.assign(game, { rocks: [], due: [900], supplies: 99, shining: true, aim: { x: 80, y: y + 14 }, boats: [{ x: 80, y: y - 6, a: 0, speed: 8, color: 0, seen: 0, warn: false, sunk: 0, docked: 0, aboard: 0, net: 0, age: 20, rocking: 0, left: false, sure: 0 }] });
    for (let i = 0; i < 6; i++) step(game, AT);
    return Math.abs(game.boats[0].a);
  };
  assert.ok(turned("coffee") > turned(null) * 1.15, `${turned("coffee")} and ${turned(null)}`);
});

/** Pirates and boats at these places, nobody else, and a pie to throw. */
const withPie = (ships, boats = [], more = {}) => {
  const game = night({ dangers: { ...NONE, pirates: 1 } }), low = game.place.horizon + 50, all = { a: 0, speed: 0, seen: -9, sunk: 0, rocking: 0, left: false, age: 20 };
  serve(game, "pie");
  return Object.assign(game, { rocks: [], due: [900], supplies: 99, duePirates: [], shining: false, pirates: ships.map((x) => ({ ...all, pirates: true, x, y: low })), boats: boats.map((x) => ({ ...all, x, y: low, color: 0, warn: false, docked: 0, aboard: 0, net: 0, sure: 0 })), ...more });
};
const plays = (game, seconds) => Array.from({ length: Math.round(seconds / AT) }, () => step(game, AT)).flat();

test("pirates catch a pie that's thrown near them, eat it, and blow up, with everybody around them", () => {
  const game = withPie([90, 104, 160], [82, 200]), [ship, close, away] = game.pirates;
  assert.equal(useTool(game, "pie"), false, "nobody has said where");
  assert.equal(useTool(game, "pie", { x: 90, y: ship.y - TAPPED * 2 }), false, "there's nobody there");
  assert.equal(game.tools.pie, THROWN.pie);
  assert.equal(useTool(game, "pie", { x: 86, y: ship.y - 6 }), true);
  assert.equal(game.tools.pie, THROWN.pie - 1);
  ship.x += 3;
  const { long } = game.thrown[0], flies = plays(game, long + AT * 2);
  assert.deepEqual([flies.filter((e) => e.what === "fed").length, ship.pie > BURNS - 0.2, !!close.pie], [1, true, false], "it goes where the ship is by then");
  assert.ok(!game.lit, "it doesn't take any light");
  const eats = plays(game, BURNS - 0.5);
  assert.deepEqual([eats.filter((e) => e.what === "tick").map((e) => e.left), ship.sunk, game.boats[0].sunk], [[2, 1], 0, 0], "they have better things to do than catching a boat");
  const goes = plays(game, 0.6);
  assert.deepEqual(goes.filter((e) => e.what === "boom").map((e) => [e.pirates, e.monsters]), [[2, 0]]);
  assert.deepEqual(goes.filter((e) => e.what === "wrecked").map((e) => e.by), ["pie"]);
  assert.deepEqual([ship, close, away].map((one) => one.sunk > 0), [true, true, false]);
  assert.deepEqual(game.boats.map((b) => b.sunk > 0), [true, false]);
});

test("a pie goes off right away when its ship hits a rock or a sea monster gets it, and rocks stay", () => {
  const rock = { x: 90, y: 0, r: 9 }, monster = { x: 92, y: 0, rise: 0, stay: 9, t: 1, nextBubble: 99 };
  for (const [what, much] of [["rocks", { rocks: [rock] }], ["monsters", { monsters: [monster] }]]) {
    const game = withPie([90], [], much), [ship] = game.pirates;
    for (const one of game[what]) one.y = ship.y;
    Object.assign(ship, { pie: BURNS, away: BURNS, seen: game.clock });
    const happened = plays(game, 0.2);
    assert.deepEqual(happened.filter((e) => ["boom", "piratesWrecked"].includes(e.what)).map((e) => [e.what, e.pirates, e.monsters]), [["boom", 1, what === "monsters" ? 1 : 0]]);
    assert.deepEqual([game.rocks.length, game.monsters.length], [what === "rocks" ? 1 : 0, 0]);
  }
});

test("a pie blows up in the water when its ship has gone down by then, and it doesn't keep", () => {
  const game = withPie([90]), [ship] = game.pirates;
  assert.equal(useTool(game, "pie", ship), true);
  ship.sunk = 0.01;
  assert.deepEqual(plays(game, 2).filter((e) => ["boom", "fed"].includes(e.what)).map((e) => [e.what, e.pirates]), [["boom", 0]]);
  Object.assign(game, { eased: {} });
  game.tools.pie = 1;
  startNight(game);
  assert.equal(game.tools.pie, undefined);
});

test("somebody with a pie is told when there are pirates, and nobody else is", () => {
  for (const dinner of ["pie", "coffee"]) {
    const game = night({ dangers: { ...NONE, pirates: 1 } });
    serve(game, dinner);
    Object.assign(game, { due: [900], supplies: 99 });
    assert.equal(plays(game, 60).some((e) => e.what === "hungry"), dinner === "pie");
  }
});

test("a monster comes up where the leftovers are thrown, and it eats whoever sails in there", () => {
  const game = night({ dangers: { ...NONE, monsters: 1, pirates: 1 } }), at = { x: 70, y: game.place.horizon + 40 }, coming = { x: 200, y: at.y, rise: 4, stay: 3, t: 0, nextBubble: 9 };
  serve(game, "stew");
  Object.assign(game, { rocks: [], due: [900], supplies: 99, duePirates: [], monsters: [coming] });
  assert.equal(useTool(game, "stew"), false, "nobody has said where");
  assert.equal(game.tools.stew, THROWN.stew);
  assert.equal(useTool(game, "stew", at), true);
  assert.equal(game.tools.stew, THROWN.stew - 1);
  assert.deepEqual(game.monsters, [coming], "they aren't there yet");
  const { long } = game.thrown[0], happened = [];
  assert.ok(long > WINDS_UP && long < 2, "it doesn't take long");
  for (let i = 0; i < long / AT + 1; i++) happened.push(...step(game, AT));
  assert.equal(happened.filter((e) => e.what === "poured").length, 1);
  assert.deepEqual(game.thrown, []);
  assert.ok(!game.lit, "it doesn't take any light");
  assert.equal(game.monsters.length, 1, "the one that was on its way goes there instead");
  const [m] = game.monsters;
  assert.ok(m.eats && Math.hypot(m.x - at.x, m.y - at.y) < 1);
  for (let i = 0; i < (SMELLS_IT + EATS - 1) / AT; i++) step(game, AT), assert.equal(game.monsters.length, 1, "no other one comes until it's done");
  game.monsters = [{ ...m, t: SMELLS_IT + 1 }];
  game.pirates = [{ x: m.x - 4, y: m.y, a: 0, speed: 9, age: 20, sunk: 0, seen: -9, rocking: 0 }];
  for (let i = 0; i < 1 / AT; i++) step(game, AT);
  assert.ok(game.pirates[0].sunk > 0);
  Object.assign(game, { eased: {}, holds: { at } });
  startNight(game);
  assert.ok(!game.tools.stew && !game.holds, "leftovers don't keep");
});

test("the boat with food isn't taken for the one with an upgrade", () => {
  const game = night({ food: 1 }), met = new Set(MEETS.filter((who) => who !== "load")), boat = { x: 90, y: game.place.horizon + 40, sunk: 0, docked: 0 };
  game.boats = [{ ...boat, load: "food" }];
  assert.equal(whoIsNew(game, met), null);
  game.boats = [{ ...boat, load: "wax" }];
  const { who, at } = whoIsNew(game, met);
  assert.equal(who, "load");
  assert.ok(cardOf(who, game, at).says[0].includes(UPGRADES.wax.name));
});

test("a second pot doesn't take the first one's monster away", () => {
  const game = night({ dangers: { ...NONE, monsters: 1 } }), y = game.place.horizon + 40;
  serve(game, "stew");
  Object.assign(game, { rocks: [], due: [900], supplies: 99 });
  for (const x of [50, 130]) useTool(game, "stew", { x, y });
  for (let i = 0; i < 2 / AT; i++) step(game, AT);
  assert.deepEqual(game.monsters.map((m) => Math.round(m.x)).sort((a, b) => a - b), [50, 130]);
});

test("leftovers don't land on a rock, next to the dock, on land or in the sky", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 8; seed++) {
    const game = night({ dangers: { ...NONE, monsters: 1 } }, seed, size), { place } = game;
    for (const at of [...game.rocks, place.dock]) {
      const there = landing(game, at);
      if (!there) continue;
      assert.ok(Math.hypot(there.x - at.x, there.y - at.y) < 15.01, "close to where it was tapped");
      assert.ok(fromDock(game, there) >= 40);
      assert.ok(game.rocks.every((r) => Math.hypot(r.x - there.x, (r.y - there.y) * 1.3) > r.r), "not on a rock");
    }
    for (const at of [{ x: place.W - 5, y: place.top + 5 }, { x: 60, y: place.horizon - 30 }]) assert.equal(landing(game, at), null);
    serve(game, "stew");
    assert.equal(useTool(game, "stew", { x: 60, y: place.horizon - 30 }), false);
    assert.equal(game.tools.stew, THROWN.stew, "it isn't used up");
  }
});

test("each dinner makes a night with its danger better, for a player more like a person", () => {
  // What it's about, and not every boat that's lost: 40 nights are too few for that (`npm run odds -- dinners`).
  const lostTo = (dinner, by, more) => {
    let lost = 0;
    for (const size of [WINDOWS.computer, WINDOWS["phone upright"]]) for (let seed = 1; seed <= 20; seed++) playNight({ night: 8, tonight: { more }, size, seed, dinner, play: person(), watch: (_, happened) => (lost += happened.filter((e) => e.what === "wrecked" && e.by === by).length) });
    return lost;
  };
  const pie = lostTo("pie", "pirates", "pirates"), without = lostTo("nothing", "pirates", "pirates");
  assert.ok(pie < without * 0.75, `pirates: ${pie} with the pie, ${without} without`);
  const stew = lostTo("stew", "monster", "monsters"), none = lostTo("nothing", "monster", "monsters");
  assert.ok(stew < none * 0.9, `monsters: ${stew} with the stew, ${none} without`);
});

test("nothing that's said on oil is about supplies or crates", () => {
  const game = make({ from: "day", dangers: { ...NONE, pirates: 1, monsters: 1 } });
  const all = [...Object.values(UPGRADES), ...Object.values(RUIN)].map((one) => inOil(one.does ?? "")).concat(
    ["It costs 5 supplies, and you have 3.", "You get 1 supply.", "You have 2 fewer supplies.", "Supplies are low.", "You ran out of supplies.", "The seeds are worth 3 supplies today.", "It dropped a crate."].map(inOil),
    Object.values(DINNER_WORDS).flatMap((one) => Object.values(one)), cookOffers(game), dinnerFor(game), menuWords(game), FOOD_BOAT.out, FOOD_BOAT.isIn(game), FOOD_BOAT.waited, ...["boat", "cook", "fishing", "pirates"].flatMap((who) => cardOf(who, game).says),
  );
  for (const line of all) assert.doesNotMatch(line, /suppl|crate|undefined|—/i);
  assert.equal(inOil("You get 1 supply."), "You get 1 can of oil.");
  assert.equal(inOil("That's 3 supplies."), "Their seeds made 3 cans of oil.");
  assert.equal(cookOffers({ food: 1 }), "He has food for 1 dinner. You pick what he makes.");
});

test("an oil run starts by day with the cook there, food for one dinner, and a use for all three", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(1));
  setUp(game, OIL_RUN);
  assert.deepEqual([game.oily, game.food, game.supplies, game.people, game.day.left], [true, 1, START, ["cook"], 3]);
  assert.deepEqual(DINNERS.filter((id) => canCook(game, id)), DINNERS);
  assert.equal(cleaned(OIL_RUN).ends, "oil");
  // The next one that's set up isn't on oil anymore.
  setUp(game, { night: 3, ends: "supplies" });
  assert.deepEqual([game.oily, game.food, game.tools.oil], [false, 0, 1]);
});
