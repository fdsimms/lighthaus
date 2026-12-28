import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { ADRIFT, areCalled, BELL, DOCK_LAMP, mostLost, newGame, pool, startNight, startOver, step, useTool } from "../src/sea.js";
import { choose, findNew, has, known, offerThree, UPGRADES } from "../src/upgrades.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";

const ids = Object.keys(UPGRADES), hidden = ids.filter((id) => UPGRADES[id].hidden);
/** A night with nothing in it, for putting things where a test wants them. */
const quiet = (held = {}, night = 3) => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(4));
  Object.assign(g, { night, has: { ...held } });
  startNight(g);
  return Object.assign(g, { due: [99], duePirates: [], nextMonster: Infinity, nextSirens: Infinity, wind: 0, fog: 0, fish: null });
};
const run = (g, seconds) => { const all = []; for (let i = 0; i < seconds * 30 && g.mode === "play"; i++) all.push(...step(g, 1 / 30)); return all; };
/** A boat at x, y, going right. */
const boatAt = (g, x, y, more = {}) => {
  const due = g.due;
  g.due = [0];
  step(g, 1 / 1000);
  g.due = due;
  return Object.assign(g.boats.at(-1), { x, y, a: 0, speed: 9, ...more });
};
const piratesAt = (g, x, y) => {
  g.duePirates = [0];
  step(g, 1 / 1000);
  return Object.assign(g.pirates.at(-1), { x, y });
};

// ===== Picking one =====

test("a run starts with nothing, and three different ones are on offer every morning", () => {
  const seen = new Set();
  const game = playRun({ size: WINDOWS.computer, seed: 2, longest: 6, pick: (g) => {
    assert.equal(g.offer.length, 3);
    assert.equal(new Set(g.offer).size, 3);
    for (const id of g.offer) {
      seen.add(id);
      assert.ok(!UPGRADES[id].hidden, `${id} hasn't been found`);
      assert.ok((UPGRADES[id].from ?? 1) <= g.night, `${id} is no use yet`);
    }
    return g.offer[0];
  } });
  assert.ok(seen.size > 3);
  assert.deepEqual(newGame(game.place).has, {});
  startOver(game);
  assert.deepEqual([game.has, game.offer], [{}, []]);
});

test("only one that's on offer can be taken, and only once", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  g.offer = ["rudder", "bell", "box"];
  assert.equal(choose(g, "rope"), false);
  assert.equal(choose(g, "rudder"), true);
  assert.deepEqual([g.has, g.offer], [{ rudder: 1 }, []]);
  g.night = 20;
  for (const id of ids) g.has[id] = 1;
  g.has.watch = 0;
  assert.deepEqual(offerThree(g), ["watch"]);
});

test("a run finds one more for the runs after it, two when it was the longest, and starts over without any", () => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1), { best: 4 });
  g.night = 3;
  const [first, ...others] = findNew(g, false);
  assert.equal(others.length, 0);
  assert.ok(UPGRADES[first].hidden && (UPGRADES[first].from ?? 1) <= 3, "one for something they've met comes first");
  assert.equal(findNew(g, true).length, 2);
  while (g.found.length < hidden.length) assert.ok(findNew(g, false).length);
  assert.deepEqual([...g.found].sort(), [...hidden].sort());
  assert.deepEqual(findNew(g, true), []);
  startOver(g);
  assert.equal(g.found.length, hidden.length);
});

test("losing tells what was found, and whether it was the longest run", () => {
  const game = playRun({ size: WINDOWS.computer, seed: 3 });
  assert.equal(game.best, game.night);
  assert.equal(game.found.length, 2);
});

test("a list from another version of the game is cleaned up", () => {
  assert.deepEqual(known(["red", "gone", "red", 3]), ["red"]);
  assert.deepEqual(known(null), []);
});

test("every upgrade has a picture, and says what it does in a line", () => {
  const pictures = readFileSync(new URL("../src/pictures.js", import.meta.url), "utf8").split("UPGRADE_ICONS")[1];
  for (const id of ids) {
    assert.match(pictures, new RegExp(`\\b${id}: `));
    assert.ok(UPGRADES[id].does.length <= 70, id);
  }
});

// ===== What each one does =====

test("new rudders turn a boat to the light faster", () => {
  const [old, better] = [0, 1].map((rudder) => {
    const g = Object.assign(quiet({ rudder }), { rocks: [], shining: true, aim: { x: 80, y: 85 } }), boat = boatAt(g, 80, 115, { a: Math.PI / 2 });
    run(g, 1);
    return boat.y;
  });
  assert.ok(better < old - 2, `${better}, ${old}`);
});

test("a longer rope pulls in two boats", () => {
  for (const rope of [0, 1]) {
    const g = quiet({ rope });
    for (const x of [40, 60, 80]) boatAt(g, x, g.place.horizon + 40);
    assert.ok(useTool(g, "rope"));
    assert.equal(g.boats.filter((b) => b.towed).length, 1 + rope);
  }
});

test("the bell stops boats and pirates for a while, once a night, and only for whoever has it", () => {
  assert.equal(useTool(quiet(), "bell"), false);
  const g = quiet({ bell: 1 });
  g.rocks = [];
  assert.equal(useTool(g, "bell"), false, "there's nobody to hear it");
  const boat = boatAt(g, 60, 110), ship = piratesAt(g, 100, 150);
  boat.x = 60;
  assert.ok(useTool(g, "bell"));
  // It still turns to the light.
  Object.assign(g, { shining: true, aim: { x: 60, y: 130 } });
  run(g, BELL - 0.2);
  assert.deepEqual([boat.x, boat.y, ship.x, ship.y], [60, 110, 100, 150]);
  assert.ok(boat.a > 1);
  run(g, 1);
  assert.ok(boat.y > 110);
  assert.equal(useTool(g, "bell"), false);
  startNight(g);
  assert.equal(g.tools.bell, 1);
});

test("a boat near the dock lamp comes in without the light, around a rock", () => {
  for (const dock of [0, 1]) for (const wind of [-3, 0, 3]) {
    const g = quiet({ dock }), { dock: at } = g.place;
    Object.assign(g, { wind, rocks: [{ x: at.x - 31, y: at.y - 4, r: 6 }] });
    boatAt(g, at.x - DOCK_LAMP + 10, at.y - 6);
    assert.equal(run(g, 25).some((e) => e.what === "docked"), !!dock);
  }
});

test("lookouts slow a boat down before a rock", () => {
  const until = (watch) => {
    const g = quiet({ watch });
    g.rocks = [{ x: 90, y: 110, r: 6 }];
    boatAt(g, 50, 110);
    let took = 0;
    while (!g.boats[0].sunk && took < 20) step(g, 1 / 30), (took += 1 / 30);
    return took;
  };
  assert.ok(until(1) > until(0) + 0.2);
});

/** A night with the dynamite boat out at x, y, and the light on `aim`. */
const withDynamite = (x, y, aim, more = {}) => {
  const g = quiet({ dynamite: 1 });
  assert.ok(useTool(g, "boat"));
  Object.assign(g.specials[0], { x, y, a: 0 });
  return Object.assign(g, { rocks: [], shining: true, aim }, more);
};

test("the dynamite boat goes out once a night, waits in the dark, and doesn't keep the night going", () => {
  assert.equal(useTool(quiet(), "boat"), false);
  const g = quiet({ dynamite: 1 }), { dock } = g.place;
  g.rocks = [];
  assert.ok(useTool(g, "boat"));
  assert.equal(useTool(g, "boat"), false);
  const [boat] = g.specials, { x, y } = boat;
  assert.ok(Math.abs(x - dock.x) < 20);
  run(g, 5);
  assert.deepEqual([boat.x, boat.y], [x, y]);
  Object.assign(g, { shining: true, aim: { x: x - 25, y } });
  run(g, 1);
  assert.ok(boat.x < x - 10);
  Object.assign(g, { due: [], boats: [], shining: false });
  assert.equal(run(g, 4).at(-1).what, "morning");
  assert.deepEqual([g.specials, g.lost], [[], 0]);
  startNight(g);
  assert.equal(g.tools.boat, 1);
});

test("the dynamite boat blows up a rock, the sirens' own too", () => {
  const rock = { x: 90, y: 110, r: 6 }, other = { x: 140, y: 80, r: 6 };
  const g = withDynamite(60, 110, { x: 90, y: 110 }, { rocks: [rock, other] });
  const blast = run(g, 4).find((e) => e.what === "blast");
  assert.ok(blast.rock && !blast.sirens);
  assert.deepEqual([g.rocks, g.specials, g.lost], [[other], [], 0]);
  // They're blinded by the light sooner than that from far away, so it starts close.
  const sung = withDynamite(76, 110, { x: 82, y: 110 }, { rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 } });
  const all = run(sung, 1.2);
  assert.ok(all.find((e) => e.what === "blast").sirens && all.some((e) => e.what === "sirensGone"));
});

test("the dynamite boat blows up sea monsters and pirates, and boats that are too close, after a warning", () => {
  const eaten = withDynamite(60, 110, { x: 90, y: 110 }, { monsters: [{ x: 90, y: 110, t: 4, rise: 4, stay: 30, nextBubble: 99 }] });
  assert.equal(run(eaten, 4).find((e) => e.what === "blast").monsters, 1);
  assert.equal(eaten.monsters.length, 0);
  const robbed = withDynamite(60, 110, { x: 75, y: 110 });
  const ship = piratesAt(robbed, 90, 110);
  assert.equal(run(robbed, 4).find((e) => e.what === "blast").pirates, 1);
  assert.ok(ship.sunk);
  const g = withDynamite(50, 110, { x: 75, y: 110 }), boat = boatAt(g, 100, 110, { a: Math.PI, age: 9 });
  let warned = 0;
  while (!boat.sunk && g.clock < 9) step(g, 1 / 30), (warned += boat.warn ? 1 / 30 : 0);
  assert.ok(boat.sunk && warned > 1.3, `${warned} seconds`);
  assert.equal(g.lost, 1);
});

test("a toolbox brings every tool back in the morning", () => {
  const g = quiet({ box: 1 });
  Object.assign(g, { due: [], boats: [] });
  Object.assign(g.tools, { oil: 0, rope: 0, key: 0 });
  assert.deepEqual(run(g, 4).at(-1).gifts, ["oil", "rope", "key"]);
  assert.deepEqual(g.tools, { oil: 1, rope: 1, key: 1, bell: 0, boat: 0 });
});

test("with life rings sailors wait all night, and a boat reaches them from farther away", () => {
  for (const rings of [0, 1]) {
    const g = quiet({ rings });
    Object.assign(g, { rocks: [], adrift: [{ x: 60, y: 110, crews: 1, t: 0 }] });
    run(g, ADRIFT + 1);
    assert.equal(g.adrift.length, rings);
    if (rings) boatAt(g, 80, 110), assert.ok(run(g, 0.1).some((e) => e.what === "aboard"));
  }
});

test("a red lens scares a monster away while there are only bubbles", () => {
  for (const red of [0, 1]) {
    const g = quiet({ red });
    Object.assign(g, { monsters: [{ x: 80, y: 120, rise: 3, stay: 3, t: 0, nextBubble: 9 }], shining: true, aim: { x: 80, y: 120 } });
    const all = run(g, 3.2);
    assert.equal(all.some((e) => e.what === "scared"), !!red);
    assert.equal(all.some((e) => e.what === "surfaced"), !red);
  }
});

test("treasure gets back a used tool from every second pirate ship wrecked on a rock", () => {
  for (const [loot, looted, gets] of [[0, 0, 0], [1, 0, 0], [1, 1, 1]]) {
    const g = Object.assign(quiet({ loot }), { looted });
    Object.assign(g, { rocks: [{ x: 90, y: 110, r: 6 }], shining: true });
    g.tools.key = 0;
    piratesAt(g, 60, 112);
    Object.assign(g.aim, { x: 90, y: 110 });
    assert.equal(run(g, 5).find((e) => e.what === "piratesWrecked").loot, gets ? "key" : null);
    assert.equal(g.tools.key, gets);
    assert.equal(g.looted, loot && !gets ? 1 : 0);
  }
});

test("with a foghorn a boat goes straight on in the dark", () => {
  for (const horn of [0, 1]) {
    const g = quiet({ horn });
    g.rocks = [{ x: 90, y: 170, r: 6 }];
    const boat = boatAt(g, 60, 110);
    run(g, 5);
    assert.equal(Math.abs(boat.a) < 0.01, !!horn);
  }
});

test("bigger nets bring a fishing boat every night, and a full catch brings the tools back", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed));
    Object.assign(g, { night: 7, has: { nets: 1 } });
    startNight(g);
    assert.ok(g.fish);
  }
  for (const net of [0.5, 1]) {
    const g = quiet({ nets: 1 });
    g.tools.oil = 0;
    boatAt(g, 60, g.place.horizon + 40, { net, towed: true });
    run(g, 15);
    assert.equal(g.tools.oil, net === 1 ? 1 : 0);
  }
});

test("with beeswax boats follow the light while sirens sing, and pirates sail to them", () => {
  const g = quiet({ wax: 1 }), rock = { x: 120, y: 110, r: 6 };
  Object.assign(g, { rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 }, shining: true, aim: { x: 40, y: 135 } });
  const boat = boatAt(g, 50, 110);
  piratesAt(g, 80, 110);
  const all = run(g, 5);
  assert.equal(areCalled(g), false);
  assert.ok(boat.y > 125 && !boat.sunk);
  assert.ok(all.some((e) => e.what === "piratesWrecked"));
});

test("a lifeboat lets one more boat be lost", () => {
  assert.equal(mostLost(quiet({ spare: 1 })), mostLost(quiet()) + 1);
  const g = quiet({ spare: 1 });
  Object.assign(g, { lost: 3, due: [99] });
  run(g, 3);
  assert.equal(g.mode, "play");
  g.lost = 4;
  run(g, 3);
  assert.equal(g.mode, "over");
});

test("runs with every upgrade found get at least as far as runs without any", () => {
  const far = (options) => Array.from({ length: 12 }, (_, i) => playRun({ size: WINDOWS.computer, seed: i + 1, play: person(), ...options }).night).reduce((a, b) => a + b) / 12;
  assert.ok(far({ found: hidden }) > far({ pick: () => "" }) + 0.2);
});
