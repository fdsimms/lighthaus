import assert from "node:assert/strict";
import { test } from "node:test";
import { inFog } from "../src/fog.js";
import { VEILED } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { isHidden, lookAt, moveTo, newGame, seenFrom, startNight, step } from "../src/sea.js";
import { cleaned, setUp } from "../src/trying.js";
import { CLOSES, FLASH, flashOn, hasVeils, isParted, OPEN, SETTLES, STAGGERED, whereFoggy } from "../src/veil.js";
import { person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

const patch = (rock, more = {}) => ({ home: { x: rock.x, y: rock.y - 4, rx: 30, ry: 15 }, rocks: [rock], late: 0, side: 1, there: 1, vx: 0, seed: 1, x: rock.x, y: rock.y - 4, rx: 30, ry: 15, ...more });
/** A dark night with one rock with fog on it, and nothing else but what the test puts there. */
function empty({ size = WINDOWS.computer, ...more } = {}) {
  const g = newGame(placeFor(...size), seeded(2), { veiled: 1 });
  startNight(g);
  const rock = { x: 90, y: g.place.horizon + 50, r: 6 };
  return Object.assign(g, { rocks: [rock], boats: [], due: [1e9], fog: [patch(rock)], wind: 0, nextMonster: 1e9, ...more });
}
const boat = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, ...more });
const run = (g, seconds) => { const all = []; for (let i = 0; i < Math.round(seconds * 30); i++) all.push(...step(g, 1 / 30)); return all; };
function begin(size, seed, night, veiled = 2) {
  const g = Object.assign(newGame(placeFor(...size), seeded(seed), { veiled }), { night });
  startNight(g, 4);
  return g;
}

test("rocks come up where they can be seen, and then fog covers every one of them", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (let seed = 1; seed <= 12; seed++) for (const night of [2, 5, 8]) {
    const g = begin(size, seed, night);
    run(g, 3.9);
    assert.ok(g.rocks.length && g.rocks.every((rock) => !isHidden(g, rock)), "all of dusk");
    Object.assign(g, { boats: [], due: [1e9], pirates: [], duePirates: [], nextMonster: 1e9 });
    run(g, 0.3);
    assert.ok(g.fog.every((veil) => !veil.home || veil.rx < veil.home.rx * 0.6), "it comes in small");
    assert.ok(g.rocks.filter((rock) => isHidden(g, rock)).length <= g.rocks.length / 2, "not all at once");
    run(g, SETTLES + STAGGERED);
    assert.ok(g.rocks.every((rock) => isHidden(g, rock)), `${name}, ${seed}, night ${night}`);
  }
});

test("it's said once a night, when all of it lies there", () => {
  const g = begin(WINDOWS.computer, 3, 5), all = [];
  Object.assign(g, { boats: [], due: [1e9], endless: true });
  for (let i = 0; i < 30 * 20; i++) if (step(g, 1 / 30).some(({ what }) => what === "veiled")) all.push(g.rocks.every((rock) => isHidden(g, rock)));
  assert.deepEqual(all, [true]);
});

test("there's none on the first night, and none in the game", () => {
  const first = begin(WINDOWS.computer, 1, 1), usual = begin(WINDOWS.computer, 1, 6, 0);
  for (const g of [first, usual]) {
    assert.ok(!hasVeils(g) && !g.fog.length && !g.parted);
    run(g, 9);
    assert.ok(g.rocks.every((rock) => !isHidden(g, rock)) && !lookAt(g, g.rocks[0]));
    assert.equal(g.oil, 100);
  }
});

test("a rock can be anywhere in its patch, so the fog says about where it is", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    let off = 0, all = 0;
    for (let seed = 1; seed <= 20; seed++) for (const { home, rocks } of begin(size, seed, 4).fog) if (rocks.length === 1) {
      all++;
      if (Math.hypot(rocks[0].x - home.x, rocks[0].y - 4 - home.y) > 4) off++;
    }
    assert.ok(off > all * 0.5, `${name}: ${off} of ${all}`);
  }
});

test("the patches stay apart, however many rocks there are, and leave most of the sea clear", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const night of [2, 5, 8, 10]) {
    let foggy = 0, sea = 0, touching = 0, veils = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const g = begin(size, seed, night), homes = g.fog.filter((one) => one.home).map((one) => one.home), covered = { fog: homes };
      for (let y = g.place.horizon + 4; y < g.place.low; y += 4) for (let x = 2; x < g.place.edge; x += 4) sea++, foggy += inFog(covered, x, y) ? 1 : 0;
      veils += homes.length;
      touching += homes.filter((a) => homes.some((b) => a !== b && Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.y - b.y) / (a.ry + b.ry)) < 0.95)).length;
    }
    assert.ok(foggy < sea * 0.4, `${name}, night ${night}: ${foggy / sea}`);
    assert.ok(touching < veils * 0.45, `${name}, night ${night}: ${touching} of ${veils}`);
  }
});

test("a tap parts the fog there for a while, costs oil, and it closes from the outside in", () => {
  const g = empty(), [rock] = g.rocks, size = flashOn(g.place), far = { x: rock.x + size.x * 1.6, y: rock.y, r: 6 };
  g.rocks.push(far);
  g.fog.push(patch(far));
  assert.ok(isHidden(g, rock) && isHidden(g, far));
  assert.ok(lookAt(g, { x: rock.x + 4, y: rock.y }));
  assert.equal(g.oil, 100 - FLASH.oil);
  run(g, 0.1);
  assert.ok(!isHidden(g, rock) && isHidden(g, far), "only the ones there");
  const side = { x: rock.x + size.x * 0.85, y: rock.y };
  assert.ok(isParted(g, side.x, side.y));
  run(g, OPEN - CLOSES * 0.6);
  assert.ok(!g.looks.length && !isHidden(g, rock) && !isParted(g, side.x, side.y), "it says how long there is left");
  run(g, CLOSES);
  assert.ok(isHidden(g, rock));
});

test("what's drawn is the same as what's hidden", () => {
  const g = empty(), [rock] = g.rocks;
  lookAt(g, rock);
  run(g, OPEN - CLOSES / 2);
  for (const y of [rock.y - 20, rock.y, rock.y + 9]) {
    const drawn = new Set();
    whereFoggy(g, 0, y, g.place.W, (x, long) => { assert.ok(long > 0); for (let i = 0; i < long; i++) drawn.add(x + i); });
    for (let x = 0; x < g.place.W; x++) assert.equal(drawn.has(x), !isParted(g, x, y), `${x}, ${y}`);
  }
});

test("a quick second tap somewhere else counts, and one in the same place costs nothing", () => {
  const g = empty(), at = { x: 60, y: g.place.horizon + 40 };
  assert.ok(lookAt(g, at) && !lookAt(g, { x: at.x + 5, y: at.y }));
  assert.equal(g.oil, 100 - FLASH.oil);
  assert.ok(lookAt(g, { x: at.x + 70, y: at.y }) && g.looks.length === 2);
});

test("no boat goes by a tap, and it goes by the light that's held there", () => {
  const goes = (tap) => {
    const g = empty({ rocks: [] }), y = g.place.horizon + 45, one = boat(60, y), at = { x: 60, y: y + 16 };
    assert.ok(at.y - y < seenFrom(g).y, "close enough to see it");
    g.boats = [one];
    if (tap) for (let i = 0; i < 4; i++) lookAt(g, at), run(g, 0.7);
    else Object.assign(g, { shining: true, aim: at }), run(g, 2.8);
    return { seen: one.seen, y: one.y - y };
  };
  const tapped = goes(true), held = goes(false);
  assert.ok(!tapped.seen && held.seen, JSON.stringify([tapped, held]));
  assert.ok(held.y > tapped.y + 3, JSON.stringify([tapped, held]));
});

test("the light that leads boats only gets through with a clean lens, as in any fog", () => {
  for (const eased of [{}, { fog: 1 }]) {
    const g = empty({ eased }), [rock] = g.rocks;
    Object.assign(g, { shining: true, aim: { x: rock.x, y: rock.y } });
    run(g, 1);
    assert.equal(isHidden(g, rock), !eased.fog);
  }
});

test("there's no looking without oil or before it's dark", () => {
  assert.ok(!lookAt(Object.assign(empty(), { oil: 0 }), { x: 90, y: 100 }));
  assert.ok(!lookAt(Object.assign(empty(), { dusk: 2 }), { x: 90, y: 100 }));
});

test("the fog that drifts in parts too", () => {
  const g = empty(), [rock] = g.rocks;
  g.fog = [{ x: rock.x, y: rock.y, rx: 40, ry: 18, vx: 0, seed: 1 }];
  assert.ok(isHidden(g, rock) && lookAt(g, rock));
  run(g, 0.2);
  assert.ok(!isHidden(g, rock));
});

test("a wreck shows the rock it was on, and fog with no rock left in it goes away", () => {
  const g = empty(), [rock] = g.rocks;
  g.boats = [boat(rock.x - 14, rock.y)];
  assert.ok(run(g, 3).some((e) => e.what === "wrecked"));
  assert.ok(!isHidden(g, rock));
  g.rocks = [];
  run(g, SETTLES + 0.2);
  assert.equal(g.fog[0].rx, 0);
});

test("looking works clearly better than never looking, in every window", async () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const lost = (how) => [2, 4, 6].reduce((sum, night) => sum + shareLost({ night, size, veiled: 1, play: person(how) }, 40), 0) / 3, looks = lost({}), never = lost({ blind: true });
    assert.ok(looks < never * 0.85, `${name}: ${looks}, ${never}`);
  }
});

test("it stays the same in a window of another size, and in every later night of the run", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const g = begin(WINDOWS.computer, seed, 6);
    run(g, 4 + SETTLES + STAGGERED + 0.3);
    Object.assign(g, { boats: [], pirates: [] });
    lookAt(g, g.rocks[0]);
    moveTo(g, placeFor(...WINDOWS["phone upright"]));
    run(g, 0.1);
    assert.ok(g.rocks.every((rock) => isHidden(g, rock)), `${seed}`);
    assert.ok(lookAt(g, { x: g.rocks[0].x, y: g.rocks[0].y + 50 }), "there's room for one more");
  }
  const end = playRun({ size: WINDOWS.computer, seed: 4, veiled: 2, longest: 4 });
  assert.ok(end.veiled === 2 && end.night > 1);
});

test("the test page can put fog on the rocks, and in the game there's none", () => {
  assert.deepEqual([{}, { veiled: 1 }, { veiled: 2 }, { veiled: 9 }, { veiled: "2" }].map((choice) => cleaned(choice).veiled), [0, 1, 2, 0, 0]);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  assert.equal(g.veiled, 0);
  setUp(g, { night: 5, veiled: 1 });
  assert.equal(g.veiled, 1);
  setUp(g, { night: 5 });
  assert.equal(g.veiled, 0);
  const { game } = playNight({ night: 4, size: WINDOWS.computer, seed: 1, play: person() });
  assert.ok(!game.looks.length && !game.parted);
});

test("it's said what to do about it", () => {
  assert.equal(VEILED.comes("Click"), "Fog is covering the rocks.\nClick it to see them for a few seconds.");
});
