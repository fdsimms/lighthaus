import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { ADRIFT, areCalled, BELL, DOCK_LAMP, hasRoom, newGame, nextSpecial, onRocks, pool, seenFrom, startNight, startOver, step, useTool } from "../src/sea.js";
import { make } from "../src/day.js";
import { TRIED } from "../src/nightwords.js";
import { BOAT, boatsOn, mostYet, START } from "../src/supplies.js";
import { choose, findNew, has, known, offerThree, TRIALS, UPGRADES } from "../src/upgrades.js";
import { leads, person, playRun, seeded, shareLost, spendDay, WINDOWS } from "./player.js";

const ids = Object.keys(UPGRADES), hidden = ids.filter((id) => UPGRADES[id].hidden);
/** A night with nothing in it, for putting things where a test wants them. */
const quiet = (held = {}, night = 3) => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(4));
  Object.assign(g, { night, has: { ...held }, endless: true });
  startNight(g);
  return Object.assign(g, { due: [99], duePirates: [], nextMonster: Infinity, nextSirens: Infinity, wind: 0, fog: [], fish: null });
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

test("a run starts with nothing, and three different ones can be made every day", () => {
  const seen = new Set();
  const game = playRun({ size: WINDOWS.computer, seed: 2, longest: 6, day: (g) => {
    assert.equal(g.offer.length, 3);
    assert.equal(new Set(g.offer).size, 3);
    for (const id of g.offer) {
      seen.add(id);
      assert.ok(!UPGRADES[id].hidden, `${id} hasn't been found`);
      assert.ok((UPGRADES[id].from ?? 1) <= g.night, `${id} is no use yet`);
    }
    g.bag = { plank: 9, rope: 9, iron: 9, glass: 9 };
    assert.ok(make(g, g.offer[0]));
    spendDay(g);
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
  let game, seed = 1;
  while ((game = playRun({ size: WINDOWS.computer, seed })).homes) seed++;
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
    const g = Object.assign(quiet({ rudder }), { rocks: [], shining: true, aim: { x: 80, y: 100 } }), boat = boatAt(g, 80, 115, { a: Math.PI / 2 });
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
  Object.assign(g, { shining: true, aim: { x: 60, y: 126 } });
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

test("near the dock lamp a boat can still be led away from bubbles, and the lamp doesn't pull it into them", () => {
  const around = (more) => {
    const g = quiet({ dock: 1 }), { dock: at } = g.place, m = { x: at.x - 34, y: at.y, rise: 4, stay: 3, t: 0, nextBubble: 99 };
    Object.assign(g, { rocks: [], monsters: [m] });
    const boat = boatAt(g, at.x - 34 + more.right, at.y, { age: 9, a: 0 });
    return { g, boat, at };
  };
  // Right over them, with the light held ahead of it like for any other boat.
  const { g, boat, at } = around({ right: -6 });
  for (let i = 0; i < 30 * 8; i++) {
    Object.assign(g, { shining: g.clock < 6, aim: { x: boat.x - 30, y: boat.y } });
    step(g, 1 / 30);
  }
  assert.equal(boat.sunk, 0);
  // Without any light, one that's farther out waits for it to leave.
  const other = around({ right: -26 });
  const all = run(other.g, 30);
  assert.ok(all.some((e) => e.what === "surfaced") && all.some((e) => e.what === "docked"));
  assert.equal(other.g.lost, 0);
  // A light for somebody else, with nothing near, still doesn't call it away.
  const calm = around({ right: -10 });
  Object.assign(calm.g, { monsters: [], shining: true, aim: { x: at.x - 90, y: at.y } });
  assert.ok(run(calm.g, 12).some((e) => e.what === "docked"));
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

/** Leads the first of the player's own boats toward `to`, with the light just ahead of it. */
const lead = (g, seconds, to) => {
  const all = [];
  for (let i = 0; i < seconds * 30 && g.specials.length && !g.specials[0].sunk; i++) {
    const [boat] = g.specials, far = Math.hypot(to.x - boat.x, to.y - boat.y) || 1, part = Math.min(1, 12 / far);
    Object.assign(g, { shining: true, aim: { x: boat.x + (to.x - boat.x) * part, y: boat.y + (to.y - boat.y) * part } });
    all.push(...step(g, 1 / 30));
  }
  return all;
};
/** A night with the dynamite boat out at x, y. */
const withDynamite = (x, y, more = {}) => {
  const g = quiet({ dynamite: 1 });
  assert.ok(useTool(g, "boat"));
  Object.assign(g.specials[0], { x, y, a: 0 });
  return Object.assign(g, { rocks: [] }, more);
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
  Object.assign(g, { shining: true, aim: { x: x - 18, y } });
  run(g, 1);
  assert.ok(boat.x < x - 10);
  Object.assign(g, { due: [], boats: [], shining: false });
  assert.equal(run(g, 9).at(-1).what, "morning");
  assert.equal(g.lost, 0);
  startNight(g);
  assert.deepEqual([g.specials, g.tools.boat], [[], 1]);
});

test("the dynamite boat blows up a rock, the sirens' own too", () => {
  const rock = { x: 90, y: 110, r: 6 }, other = { x: 140, y: 80, r: 6 };
  const g = withDynamite(60, 110, { rocks: [rock, other] });
  const blast = lead(g, 4, rock).find((e) => e.what === "blast");
  assert.deepEqual([blast.rocks.length, blast.sirens, blast.big, g.cleared], [1, false, false, 0]);
  assert.deepEqual([g.rocks, g.specials, g.lost], [[other], [], 0]);
  // They're blinded by the light sooner than that from far away, so it starts close.
  const sung = withDynamite(76, 110, { shining: true, aim: { x: 88, y: 110 }, rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 } });
  const all = run(sung, 1.2);
  assert.ok(all.find((e) => e.what === "blast").sirens && all.some((e) => e.what === "sirensGone"));
});

test("the dynamite boat blows up sea monsters and pirates, and boats that are too close, after a warning", () => {
  const eaten = withDynamite(60, 110, { monsters: [{ x: 90, y: 110, t: 4, rise: 4, stay: 30, nextBubble: 99 }] });
  assert.equal(lead(eaten, 4, { x: 90, y: 110 }).find((e) => e.what === "blast").monsters, 1);
  assert.equal(eaten.monsters.length, 0);
  const robbed = withDynamite(60, 110);
  const ship = piratesAt(robbed, 90, 110);
  assert.equal(lead(robbed, 4, { x: 75, y: 110 }).find((e) => e.what === "blast").pirates, 1);
  assert.ok(ship.sunk);
  const g = withDynamite(40, 110), boat = boatAt(g, 110, 110, { a: Math.PI, age: 9 });
  let warned = 0;
  while (!boat.sunk && g.clock < 9) lead(g, 1 / 30, { x: 100, y: 110 }), (warned += boat.warn ? 1 / 30 : 0);
  assert.ok(boat.sunk && warned > 1.3, `${warned} seconds`);
  assert.equal(g.lost, 1);
});

/** Presses on a dynamite boat or a keg, and drags it to a place. */
const drag = (g, own, seconds, to) => {
  Object.assign(g, { shining: false });
  run(g, 0.1);
  Object.assign(g, { shining: true, aim: { x: own.x, y: own.y } });
  run(g, 0.1);
  g.aim = { ...to };
  return run(g, seconds);
};
const blasts = (all) => all.filter((e) => e.what === "blast");

test("a big blast takes every rock it reaches, and they stay gone for the rest of the run", () => {
  const near = { x: 90, y: 110, r: 6 }, beside = { x: 110, y: 100, r: 6 }, far = { x: 90, y: 64, r: 6 };
  const g = withDynamite(60, 110, { rocks: [near, beside, far] });
  g.has.blast = 1;
  const [blast] = blasts(drag(g, g.specials[0], 4, near));
  assert.deepEqual([blast.big, blast.rocks.length, g.rocks, g.cleared], [true, 2, [far], 2]);
  const later = (cleared) => { const n = quiet({ blast: 1 }, 9); n.cleared = cleared; startNight(n); return n; };
  assert.equal(later(0).rocks.length - later(3).rocks.length, 3);
  assert.equal(later(20).rocks.length, 0);
  startOver(g);
  assert.equal(g.cleared, 0);
});

test("one more pirate ship comes a night for every 4 rocks that a big blast took, and it says when that starts", () => {
  const ships = (cleared) => { const n = quiet({ blast: 1 }, 5); n.cleared = cleared; startNight(n); return n.duePirates.length; };
  assert.deepEqual([0, 3, 4, 8].map(ships), [1, 1, 2, 3]);
  const rock = { x: 90, y: 110, r: 6 }, says = (cleared) => {
    const g = withDynamite(60, 110, { rocks: [{ ...rock }], cleared });
    g.has.blast = 1;
    return blasts(drag(g, g.specials[0], 4, rock))[0].more;
  };
  assert.deepEqual([2, 3, 4].map(says), [false, true, false]);
});

test("a big blast gets sea monsters before they come up, and the player's boats in reach, which are warned while it's led", () => {
  const under = withDynamite(60, 110, { rocks: [{ x: 90, y: 110, r: 6 }], monsters: [{ x: 112, y: 110, t: 0, rise: 9, stay: 30, nextBubble: 99 }] });
  under.has.blast = 1;
  assert.equal(blasts(drag(under, under.specials[0], 4, { x: 90, y: 110 }))[0].monsters, 1);
  assert.deepEqual(under.monsters, []);
  for (const [big, sinks] of [[0, false], [1, true]]) {
    const g = withDynamite(60, 110, { rocks: [{ x: 90, y: 110, r: 6 }] }), boat = boatAt(g, 90, 88, { speed: 0, age: 9 });
    Object.assign(g.has, big ? { blast: 1 } : { kegs: 1 });
    let warned = 0;
    drag(g, g.specials[0], 0, { x: 90, y: 110 });
    while (!blasts(run(g, 1 / 30)).length && g.clock < 9) warned += boat.warn ? 1 / 30 : 0;
    assert.equal(!!boat.sunk, sinks);
    assert.ok(sinks ? warned > 0.5 : !warned, `${warned} seconds`);
  }
});

test("pirates who sink leave a powder keg, which floats clear of the rocks and is led like the dynamite boat", () => {
  const sink = (held) => {
    const g = quiet(held);
    g.rocks = [{ x: 90, y: 110, r: 6 }];
    piratesAt(g, 72, 110);
    Object.assign(g, { shining: true, aim: { x: 90, y: 110 } });
    const all = run(g, 2);
    g.shining = false;
    return [g, [...all, ...run(g, 4)].find((e) => e.what === "piratesWrecked")];
  };
  const [without, plain] = sink({ dynamite: 1 });
  assert.deepEqual([plain.keg, without.specials], [false, []]);
  const [g, wrecked] = sink({ dynamite: 1, kegs: 1 }), [keg] = g.specials;
  assert.ok(wrecked.keg && keg.keg && !keg.clear, "it's done floating");
  assert.ok(!onRocks(g, keg.x, keg.y, 4));
  assert.equal(nextSpecial(g), "dynamite", "the boat is still there to send out");
  const { x, y } = keg;
  assert.equal(blasts(run(g, 3)).length, 0, "nothing sets it off by itself");
  assert.deepEqual([keg.x, keg.y], [x, y]);
  assert.equal(blasts(drag(g, keg, 5, { x: 90, y: 110 }))[0].rocks.length, 1);
  assert.deepEqual([g.rocks, g.specials], [[], []]);
  startNight(g);
  assert.deepEqual(g.specials, []);
});

test("dynamite sets off other dynamite in reach, one after the other, and pirates who are blown up leave kegs too", () => {
  const g = withDynamite(60, 110);
  Object.assign(g.has, { blast: 1, kegs: 1 });
  g.specials.push({ ...g.specials[0], keg: true, age: 9, x: 108, y: 110, guests: [] });
  piratesAt(g, 90, 110);
  const all = drag(g, g.specials[0], 4, { x: 90, y: 110 }), [first, second] = blasts(all);
  assert.deepEqual([first.pirates, first.kegs, blasts(all).length], [1, 1, 2]);
  assert.equal(second.x, 108);
  assert.ok(first.x < 90, "it goes off when it touches them");
  assert.equal(g.specials.length, 1, "the new keg wasn't there yet when the others went off");
});

test("with kegs or a big blast, dynamite only goes when it's pressed and dragged, so it doesn't come along with a boat", () => {
  const goes = (held) => {
    const g = withDynamite(60, 110, { shining: true, aim: { x: 80, y: 110 } });
    Object.assign(g.has, held);
    run(g, 1);
    return g.specials[0].x > 65;
  };
  assert.deepEqual([{}, { kegs: 1 }, { blast: 1 }].map(goes), [true, false, false]);
});

test("the shed only makes what goes with the dynamite boat in a run from the test page, and then one of the three always is", () => {
  const parts = TRIALS.filter((id) => UPGRADES[id].with === "dynamite"), offers = (more) => Array.from({ length: 60 }, (_, seed) => {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed + 1));
    Object.assign(g, { night: 4, ...more });
    return offerThree(g).filter((id) => TRIALS.includes(id));
  });
  assert.deepEqual(parts, ["blast", "kegs"]);
  assert.ok(offers({ has: { dynamite: 1 } }).every((some) => !some.length), "not in the game");
  assert.ok(offers({ trials: true }).every((some) => !some.length), "nor without the boat");
  assert.ok(offers({ trials: true, night: 2, has: { dynamite: 1 } }).every((some) => !some.length), "nor before night 3");
  const all = offers({ trials: true, has: { dynamite: 1 } });
  assert.ok(all.every((some) => some.length === 1 && parts.includes(some[0])));
  assert.deepEqual([...new Set(all.flat())].sort(), parts);
  assert.ok(offers({ trials: true, has: { dynamite: 1, blast: 1 } }).every(([one, ...more]) => one === "kegs" && !more.length));
});

/** A night with one of the player's own boats out at x, y. */
const withOwn = (kind, x, y, more = {}) => {
  const g = quiet({ [kind]: 1 });
  // The lightship is out there already.
  assert.ok(kind === "lightship" ? g.specials.length : useTool(g, "boat"));
  Object.assign(g.specials[0], { x, y, a: 0 });
  return Object.assign(g, { rocks: [], ...more });
};
const whats = (all) => all.map((e) => e.what);

test("each press sends out the next of the player's own boats, side by side at the dock", () => {
  const g = quiet({ decoy: 1, dynamite: 1, rescue: 1 });
  g.rocks = [];
  for (const kind of ["decoy", "dynamite", "rescue"]) {
    assert.equal(nextSpecial(g), kind);
    assert.ok(useTool(g, "boat"));
    assert.equal(g.specials.at(-1).kind, kind);
  }
  assert.equal(nextSpecial(g), undefined);
  assert.equal(useTool(g, "boat"), false);
  for (const a of g.specials) for (const b of g.specials) assert.ok(a === b || Math.hypot(a.x - b.x, a.y - b.y) > 9);
  startNight(g);
  assert.equal(g.tools.boat, 2, "the decoy is still out");
});

test("the decoy and the lightship stay out on the nights after, with no rock too close, and a lost one can be sent again", () => {
  const g = quiet({ rescue: 1, decoy: 1, lightship: 1 }, 9);
  for (const kind of ["rescue", "decoy"]) assert.equal(nextSpecial(g), kind), useTool(g, "boat");
  for (const [kind, at] of [["rescue", { x: 40, y: 110 }], ["decoy", { x: 80, y: 110 }], ["lightship", { x: 120, y: 100 }]]) Object.assign(g.specials.find((s) => s.kind === kind), at);
  for (let night = 0; night < 20; night++) {
    startNight(g);
    assert.deepEqual(g.specials.map(({ kind, x, y }) => [kind, x, y]).sort(), [["decoy", 80, 110], ["lightship", 120, 100]]);
    assert.deepEqual([g.unsent, g.tools.boat], [["rescue"], 1]);
    for (const rock of g.rocks) for (const boat of g.specials) assert.ok(Math.hypot(rock.x - boat.x, rock.y - boat.y) >= 20);
  }
  for (const boat of g.specials) boat.sunk = 0.5;
  startNight(g);
  assert.deepEqual([g.unsent, g.tools.boat], [["rescue", "decoy"], 2]);
  assert.deepEqual(g.specials.map((s) => [s.kind, s.sunk]), [["lightship", 0]], "another lightship went out by itself");
  startOver(g);
  assert.deepEqual(g.specials, []);
});

test("the lightship is out at sea when it gets dark, where boats can wait at it, and stays there after that", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 20; seed++) {
    const g = newGame(placeFor(...size), seeded(seed));
    Object.assign(g, { night: 6, has: { lightship: 1 }, endless: true });
    startNight(g, 5);
    const [ship] = g.specials, { dock } = g.place, far = () => Math.hypot(ship.x - dock.x, (ship.y - dock.y) * 1.3), began = far();
    assert.ok(began < 40, `it leaves from the dock, not from ${began} away`);
    for (const [what, much] of Object.entries(ship)) assert.ok(!Number.isNaN(much), `${what} is a number, or it can't be drawn`);
    let most = 0;
    while (g.dusk) {
      const { x, y } = ship;
      step(g, 1 / 30);
      most = Math.max(most, Math.hypot(ship.x - x, ship.y - y));
    }
    assert.ok(most < 3, `it sails there, and doesn't jump ${most}`);
    assert.ok(hasRoom(g) && far() > 60, `${far()} from the dock`);
    assert.ok(g.rocks.every((rock) => Math.hypot(rock.x - ship.x, (rock.y - ship.y) * 1.3) > 25));
    const { x, y } = ship;
    for (let i = 0; i < 5 * 30; i++) step(g, 1 / 30);
    assert.deepEqual([ship.x, ship.y], [x, y]);
  }
});

test("a lightship that came during a night can be led out, and one that's left by the dock goes out the next evening", () => {
  const g = quiet();
  Object.assign(g, { has: { lightship: 1 }, unsent: ["lightship"] });
  g.tools.boat = 1;
  assert.ok(useTool(g, "boat"));
  assert.ok(!hasRoom(g), "it's still by the dock");
  startNight(g);
  assert.ok(hasRoom(g) && g.specials.length === 1);
});

test("the player's own boats go like any other one while they see the light, and nowhere in the dark", () => {
  const [other] = quiet().boats, sails = (kind, light, seconds) => {
    const g = kind ? withOwn(kind, 60, 110) : Object.assign(quiet(), { rocks: [] }), boat = kind ? g.specials[0] : boatAt(g, 60, 110, { age: 9, a: 0, speed: usual });
    Object.assign(g, light ? { shining: true, aim: { x: 0, y: 0 } } : {});
    for (let i = 0; i < seconds * 30; i++) Object.assign(g.aim, light?.(boat)), step(g, 1 / 30);
    return boat;
  }, usual = withOwn("rescue", 60, 110).specials[0].speed;
  assert.ok(!other || other.speed === usual);
  // A light that stays ahead of it, and one that's to its side.
  for (const light of [(b) => ({ x: b.x + 18, y: b.y }), (b) => ({ x: b.x, y: b.y + 14 })]) {
    const like = sails(null, light, 2);
    for (const kind of ["dynamite", "rescue", "decoy", "lightship"]) {
      const boat = sails(kind, light, 2);
      assert.ok(Math.hypot(boat.x - like.x, boat.y - like.y) < 2, `${kind} at ${boat.x}, ${boat.y}, and another boat at ${like.x}, ${like.y}`);
    }
  }
  for (const kind of ["dynamite", "rescue", "decoy", "lightship"]) {
    assert.equal(sails(kind, () => ({ x: 120, y: 110 }), 1).x, 60, "too far away to see it");
    assert.equal(sails(kind, null, 9).x, 60, "it waits in the dark");
    const there = sails(kind, () => ({ x: 84, y: 110 }), 6);
    assert.ok(Math.hypot(there.x - 84, there.y - 110) < 4, "it stops in the middle of the light");
  }
});

test("a light that's leading another boat past the lightship or the decoy leaves them where they are, and alone with it they come along", () => {
  for (const kind of ["lightship", "decoy"]) {
    const g = withOwn(kind, 90, 98), boat = boatAt(g, 40, 122, { age: 9, ferry: true }), [own] = g.specials;
    g.rocks = [];
    g.shining = true;
    for (let i = 0; i < 9 * 30; i++) g.aim = { x: boat.x + 16, y: 122 }, step(g, 1 / 30);
    assert.ok(boat.x > 100, `${kind}: ${boat.x}`);
    assert.deepEqual([own.x, own.y], [90, 98]);
    boat.sunk = 1;
    g.shining = false;
    run(g, 0.1);
    Object.assign(g, { shining: true, aim: { x: 72, y: 108 } });
    run(g, 5);
    assert.ok(own.x < 80, `${kind}: ${own.x}`);
  }
});

test("the lightship and the decoy find their own way around a rock, and stop short of one that the light is on", () => {
  for (const kind of ["lightship", "decoy"]) {
    const g = withOwn(kind, 60, 110, { rocks: [{ x: 90, y: 110, r: 6 }] }), [boat] = g.specials;
    g.shining = true;
    for (let i = 0; i < 12 * 30; i++) g.aim = { x: Math.min(125, boat.x + 22), y: 110 }, step(g, 1 / 30);
    assert.ok(!boat.sunk && Math.abs(boat.x - 125) < 4, `${boat.x}, ${boat.y}`);
    Object.assign(boat, { x: 64, y: 110 });
    g.aim = { x: 90, y: 110 };
    run(g, 5);
    const { x, y } = boat;
    run(g, 5);
    assert.ok(!boat.sunk && x > 70 && x < 90 && boat.x === x && boat.y === y, `${x}, ${y}`);
  }
});

test("losing one to a rock doesn't count, and sea monsters and boats leave them alone", () => {
  const rock = withOwn("rescue", 60, 110, { rocks: [{ x: 85, y: 110, r: 6 }] });
  let warned = 0;
  for (let i = 0; i < 90 && !rock.specials[0].sunk; i++) lead(rock, 1 / 30, { x: 85, y: 110 }), (warned += rock.specials[0].warn ? 1 / 30 : 0);
  assert.ok(rock.specials[0].sunk && warned > 0.5, `${warned} seconds`);
  assert.equal(rock.lost, 0);
  run(rock, 3);
  assert.deepEqual(rock.specials, []);
  const beside = withOwn("decoy", 90, 110, { monsters: [{ x: 90, y: 100, t: 4, rise: 4, stay: 30, nextBubble: 99 }] });
  boatAt(beside, 90, 111, { age: 9 });
  assert.deepEqual(whats(run(beside, 1)), []);
});

test("the rescue boat brings sailors in, and can go out again", () => {
  const g = withOwn("rescue", 60, 110, { adrift: [{ x: 66, y: 110, crews: 2, t: 0 }], lost: 2 }), { dock } = g.place, [boat] = g.specials;
  assert.equal(run(g, 0.1).find((e) => e.what === "aboard").kind, "rescue");
  assert.deepEqual([boat.aboard, g.lost], [2, 2]);
  Object.assign(boat, { x: dock.x - 8, y: dock.y });
  assert.equal(run(g, 0.1).find((e) => e.what === "rescued").crews, 2);
  assert.deepEqual([boat.aboard, g.lost, g.specials.length], [0, 0, 1]);
  g.adrift = [{ x: boat.x - 5, y: boat.y, crews: 1, t: 0 }];
  assert.ok(whats(run(g, 0.1)).includes("aboard"));
});

test("the sailors on a rescue boat that sinks are back in the water", () => {
  const g = withOwn("rescue", 80, 110, { rocks: [{ x: 84, y: 110, r: 6 }] });
  g.specials[0].aboard = 2;
  assert.ok(run(g, 0.1).find((e) => e.what === "specialLost").adrift);
  assert.equal(g.adrift[0].crews, 2);
});

test("the night waits for sailors that only the rescue boat can bring in, and no longer than they do", () => {
  for (const rescue of [0, 1]) for (const rings of [0, 1]) {
    const g = quiet({ rescue, rings });
    Object.assign(g, { due: [], rocks: [{ x: 90, y: 110, r: 6 }] });
    g.due = [99];
    boatAt(g, 86, 110, { age: 9 });
    g.due = [];
    const all = run(g, 60);
    assert.equal(all.find((e) => e.what === "wrecked").adrift, !!rescue);
    assert.equal(whats(all).includes("waiting"), !!rescue);
    assert.equal(all.at(-1).what, "morning");
    assert.ok(rescue ? g.clock > ADRIFT : g.clock < 12, `${g.clock} seconds`);
  }
  // With them on board, it waits for as long as it takes.
  const g = withOwn("rescue", 60, 110, { due: [] });
  g.specials[0].aboard = 1;
  run(g, 60);
  assert.equal(g.mode, "play");
  Object.assign(g.specials[0], { x: g.place.dock.x - 8, y: g.place.dock.y });
  assert.equal(run(g, 9).at(-1).what, "morning");
});

test("pirates go for a decoy instead of a boat, and hit a rock that's in the way", () => {
  for (const decoy of [0, 1]) {
    const rock = { x: 100, y: 110, r: 7 }, g = decoy ? withOwn("decoy", 125, 110, { rocks: [rock] }) : Object.assign(quiet(), { rocks: [rock] });
    const ship = piratesAt(g, 60, 110);
    ship.age = 9;
    const boat = boatAt(g, 60, 150, { age: 9, a: Math.PI / 2, speed: 0 });
    const all = run(g, 8);
    assert.equal(whats(all).includes("piratesWrecked"), !!decoy);
    assert.equal(!!boat.sunk, !decoy);
  }
});

test("pirates that reach a decoy leave with it, and leave one at the dock alone", () => {
  const g = withOwn("decoy", 110, 110), ship = piratesAt(g, 80, 110), boat = boatAt(g, 40, 114, { age: 9, a: 0, speed: 0 });
  ship.age = 9;
  assert.ok(whats(run(g, 6)).includes("decoyTaken"));
  // Right past a boat, with the light on them.
  Object.assign(g, { shining: true, aim: { x: 80, y: 80 } });
  run(g, 25);
  assert.deepEqual([g.specials, g.pirates, g.lost, boat.sunk], [[], [], 0, 0]);
  startNight(g);
  assert.deepEqual(g.unsent, ["decoy"]);
  const home = quiet({ decoy: 1 });
  home.rocks = [];
  useTool(home, "boat");
  piratesAt(home, 60, 110);
  assert.ok(!whats(run(home, 25)).includes("decoyTaken"));
});

test("two boats tie up at the lightship by themselves, wait there until morning, and then come in", () => {
  const g = withOwn("lightship", 110, 110, { rocks: [{ x: 150, y: 110, r: 7 }] });
  for (const y of [100, 112]) boatAt(g, 80, y, { age: 9 });
  assert.equal(run(g, 12).filter((e) => e.what === "tied").length, 2);
  // Nothing calls them away, and a third has no room.
  const third = boatAt(g, 84, 116, { age: 9 }), [a, b] = g.boats;
  Object.assign(g, { shining: true, aim: { x: 80, y: 130 } });
  run(g, 3);
  assert.deepEqual([a, b, third].map((boat) => !!boat.tied), [true, true, false]);
  assert.ok(Math.abs(a.x - b.x) > 25, `${a.x}, ${b.x}`);
  Object.assign(g, { due: [], boats: [a, b], shining: false });
  const morning = run(g, 9).at(-1);
  assert.deepEqual([morning.what, morning.brought, morning.waited, g.lost], ["morning", 2, 2, 0]);
  for (let i = 0; i < 30 * 25; i++) step(g, 1 / 30);
  assert.ok(a.docked && b.docked);
  assert.equal(g.brought, 2);
});

test("the light that brought a boat to the lightship doesn't take the lightship along once it has tied up", () => {
  const g = withOwn("lightship", 110, 110), boat = boatAt(g, 70, 112, { age: 9 }), [ship] = g.specials;
  g.shining = true;
  for (let i = 0; i < 6 * 30; i++) g.aim = { x: Math.min(118, boat.x + 16), y: 114 }, step(g, 1 / 30);
  assert.ok(boat.tied);
  assert.deepEqual([ship.x, ship.y], [110, 110]);
});

test("boats at the lightship go where it goes, up to the dock", () => {
  const g = withOwn("lightship", 110, 110), boat = boatAt(g, 100, 110, { age: 9 }), { dock } = g.place;
  run(g, 1);
  assert.ok(boat.tied);
  assert.ok(whats(lead(g, 40, dock)).includes("docked"));
  assert.ok(boat.docked && !hasRoom(g), "it doesn't take any at the dock");
  Object.assign(g.specials[0], { x: 110, y: 110 });
  assert.ok(hasRoom(g));
});

test("sirens call boats away from the lightship, and without it they're on their own", () => {
  const rock = { x: 160, y: 110, r: 6 }, g = withOwn("lightship", 110, 110, { rocks: [rock] }), boat = boatAt(g, 100, 110, { age: 9 });
  run(g, 1);
  g.sirens = { rock, t: 5, lit: 0, gone: 0, nextNote: 0 };
  run(g, 1);
  assert.ok(!boat.tied);
  g.sirens = null;
  run(g, 3);
  assert.ok(boat.tied);
  g.specials = [];
  step(g, 1 / 30);
  assert.ok(!boat.tied);
});

test("a toolbox brings every tool back in the morning", () => {
  const g = quiet({ box: 1 });
  Object.assign(g, { due: [], boats: [] });
  Object.assign(g.tools, { oil: 0, rope: 0 });
  assert.deepEqual(run(g, 9).at(-1).gifts, ["oil", "rope"]);
  assert.deepEqual(g.tools, { oil: 1, rope: 1, bell: 0, boat: 0 });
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
  for (const [has, scares] of [[{}, false], [{ red: 1 }, true]]) {
    const g = quiet(has);
    Object.assign(g, { monsters: [{ x: 80, y: 120, rise: 3, stay: 3, t: 0, nextBubble: 9 }], shining: true, aim: { x: 80, y: 120 } });
    const all = run(g, 3.2);
    assert.equal(all.some((e) => e.what === "scared"), scares);
    assert.equal(all.some((e) => e.what === "surfaced"), !scares);
  }
});

test("treasure gets back a used tool from every second pirate ship wrecked on a rock", () => {
  for (const [loot, looted, gets] of [[0, 0, 0], [1, 0, 0], [1, 1, 1]]) {
    const g = Object.assign(quiet({ loot }), { looted });
    Object.assign(g, { rocks: [{ x: 90, y: 110, r: 6 }], shining: true });
    g.tools.rope = 0;
    piratesAt(g, 60, 112);
    Object.assign(g.aim, { x: 90, y: 110 });
    assert.equal(run(g, 5).find((e) => e.what === "piratesWrecked").loot, gets ? "rope" : null);
    assert.equal(g.tools.rope, gets);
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
  Object.assign(g, { rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 }, shining: true, aim: { x: 42, y: 127 } });
  const boat = boatAt(g, 50, 114);
  piratesAt(g, 80, 110);
  const all = run(g, 5);
  assert.equal(areCalled(g), false);
  assert.ok(boat.y > 121 && !boat.sunk);
  assert.ok(all.some((e) => e.what === "piratesWrecked"));
});

test("with the spare boat, one more comes every night", () => {
  for (const night of [2, 5, 12]) assert.equal(boatsOn({ night, has: { spare: 1 } }), boatsOn({ night, has: {} }) + 1);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1)), due = (has) => (startNight(Object.assign(g, { night: 4, has })), g.due.length);
  assert.equal(due({ spare: 1 }), due({}) + 1);
});

// ===== Only on the test page so far =====

test("the ones to try are never offered or found in a run, and say what they do on the first night", () => {
  assert.deepEqual(Object.keys(TRIED).sort(), [...TRIALS].sort());
  assert.ok(TRIALS.length && !hidden.some((id) => TRIALS.includes(id)));
  for (let seed = 1; seed <= 30; seed++) {
    const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(seed)), { night: 9, found: [...ids] });
    assert.ok(!offerThree(g).some((id) => TRIALS.includes(id)));
    g.found = [];
    for (let i = 0; i < hidden.length; i++) findNew(g, true);
    assert.ok(!g.found.some((id) => TRIALS.includes(id)));
  }
});

test("a giant lamp is twice as wide and burns 3 times the oil, and without any it's a light like any other", () => {
  const [usual, giant] = [{}, { giant: 1 }].map((has) => Object.assign(quiet(has), { shining: true, aim: { x: 40, y: 150 } }));
  for (const of of [pool, seenFrom]) assert.ok(Math.abs(of(giant).x / of(usual).x - 2) < 0.001);
  for (const g of [usual, giant]) run(g, 2);
  assert.ok(Math.abs((100 - giant.oil) / (100 - usual.oil) - 3) < 0.05);
  usual.oil = giant.oil = 0;
  assert.deepEqual(pool(giant), pool(usual));
});

test("boats that saw a giant lamp steer around a rock, for a while after it goes off too, and not once the oil is gone", () => {
  const hits = (has, { lit = 9, oil = 100 } = {}) => {
    const g = quiet(has), y = g.place.horizon + 45;
    Object.assign(g, { rocks: [{ x: 85, y, r: 6 }], shining: true, aim: { x: 98, y }, oil });
    const boat = boatAt(g, 40, y + 1);
    run(g, lit);
    g.shining = false;
    run(g, 5 - lit);
    return boat.sunk > 0;
  };
  assert.equal(hits({}), true);
  assert.equal(hits({ giant: 1 }), false);
  assert.equal(hits({ giant: 1 }, { lit: 0.5 }), false);
  assert.equal(hits({ giant: 1 }, { oil: 0 }), hits({}, { oil: 0 }));
});

test("with full holds a boat brings twice the supplies and turns slowly", () => {
  const turned = (has) => {
    const g = quiet(has), boat = boatAt(g, 60, g.place.horizon + 40);
    Object.assign(g, { rocks: [], shining: true, aim: { x: 60, y: g.place.horizon + 57 } });
    run(g, 0.4);
    return boat.a;
  };
  assert.ok(turned({ heavy: 1 }) > 0 && turned({ heavy: 1 }) < turned({}) * 0.4);
  for (const has of [{}, { heavy: 1 }]) {
    const g = quiet(has), { dock } = g.place, each = BOAT * (has.heavy ? 2 : 1);
    Object.assign(g, { rocks: [], supplies: START, due: [99, 99] });
    boatAt(g, dock.x - 8, dock.y + 2, { age: 20, seen: 1 });
    // Whoever has a boat of their own brings nothing.
    boatAt(g, 40, dock.y, { who: "cook", guests: [], heavy: false });
    assert.equal(mostYet(g), START + 3 * each);
    for (let i = 0; i < 90 && g.supplies === START; i++) step(g, 1 / 30);
    assert.equal(g.supplies, START + each);
    assert.equal(mostYet(g), START + 3 * each);
  }
});

test("runs with every upgrade found get at least as far as runs without any", () => {
  // With only 12 runs of each, luck decided it.
  const far = (options) => Array.from({ length: 40 }, (_, i) => playRun({ size: WINDOWS.computer, seed: i + 1, play: person(), ...options }).night).reduce((a, b) => a + b) / 40, [all, none] = [far({ found: hidden }), far({ day: ["dock", "lighthouse", "garden"] })];
  assert.ok(all > none + 0.5, `night ${all} with them, and ${none} without`);
});
