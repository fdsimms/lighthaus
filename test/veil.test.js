import assert from "node:assert/strict";
import { test } from "node:test";
import { cameOf, DO } from "../src/daywords.js";
import { inFog } from "../src/fog.js";
import { LENSES } from "../src/lens.js";
import { PUSHED, VEILED } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { cleanRun, runOf, takeUp } from "../src/saves.js";
import { isHidden, moveTo, newGame, pool, startNight, step } from "../src/sea.js";
import { setUp } from "../src/trying.js";
import { CLEAN, CLOSES, FLEES, hasVeils, isParted, OPEN, SETTLES, STAGGERED, THICK, whereFoggy } from "../src/veil.js";
import { person, playRun, seeded, shareLost, WINDOWS } from "./player.js";

const patch = (rock, more = {}) => ({ home: { x: rock.x, y: rock.y - 4, rx: 30, ry: 15 }, rocks: [rock], late: 0, side: 1, there: 1, vx: 0, seed: 1, x: rock.x, y: rock.y - 4, rx: 30, ry: 15, ...more });
/** A dark night with one rock with fog on it, and nothing else but what the test puts there. */
function empty({ size = WINDOWS.computer, ...more } = {}) {
  const g = newGame(placeFor(...size), seeded(2), { fights: false });
  startNight(g);
  const rock = { x: 90, y: g.place.horizon + 50, r: 6 };
  return Object.assign(g, { rocks: [rock], boats: [], due: [1e9], fog: [patch(rock)], wind: 0, nextMonster: 1e9, ...more });
}
const boat = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, ...more });
/** Shines the light there for a while, and lets go again. */
const shine = (g, { x, y }, seconds = 0.5) => { Object.assign(g, { shining: true, aim: { x, y } }); run(g, seconds); g.shining = false; };
const run = (g, seconds) => { const all = []; for (let i = 0; i < Math.round(seconds * 30); i++) all.push(...step(g, 1 / 30)); return all; };
function begin(size, seed, night, more = {}, tonight = null) {
  const g = Object.assign(newGame(placeFor(...size), seeded(seed), { fights: false, ...more }), { night, tonight });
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

test("there's none on the first night, and there is on every one after it", () => {
  const g = begin(WINDOWS.computer, 1, 1);
  assert.ok(!hasVeils(g) && !g.fog.length);
  assert.ok(!run(g, 9).some(({ what }) => what === "veiled"));
  assert.ok(g.rocks.every((rock) => !isHidden(g, rock)));
  for (const night of [2, 3, 6, 12]) assert.ok(hasVeils(begin(WINDOWS.computer, 1, night)), `${night}`);
  // Without it, to see what it does to how hard the game is (odds.js), and on the icy sea.
  for (const none of [begin(WINDOWS.computer, 1, 6, { veiled: false }), begin(WINDOWS.computer, 1, 3, { icy: true })]) assert.ok(!hasVeils(none) && !none.fog.length);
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

test("the light cuts through the fog, which closes a while after it has moved on, from the outside in", () => {
  const g = empty(), [rock] = g.rocks, size = pool(g), far = { x: rock.x + size.x * 3, y: rock.y, r: 6 };
  g.rocks.push(far);
  g.fog.push(patch(far));
  assert.ok(isHidden(g, rock) && isHidden(g, far));
  shine(g, rock);
  assert.ok(!isHidden(g, rock) && isHidden(g, far), "only the ones it shines on");
  const side = { x: rock.x + size.x, y: rock.y };
  assert.ok(isParted(g, side.x, side.y));
  shine(g, far);
  assert.ok(!isHidden(g, rock) && !isHidden(g, far), "what it has left stays open for a while");
  run(g, OPEN - CLOSES * 0.6 - 0.5);
  assert.ok(!isHidden(g, rock) && !isParted(g, side.x, side.y), "it says how long there is left");
  run(g, CLOSES);
  assert.ok(isHidden(g, rock) && isHidden(g, far));
});

test("it stays open for as long as the light is there", () => {
  const g = empty(), [rock] = g.rocks;
  Object.assign(g, { shining: true, aim: { x: rock.x, y: rock.y } });
  run(g, 0.5);
  for (let i = 0; i < 30 * OPEN * 1.5; i++) step(g, 1 / 30), assert.ok(!isHidden(g, rock));
});

test("where the light comes on, the hole opens from the middle and isn't there all at once", () => {
  const g = empty(), [rock] = g.rocks, wide = () => { let n = 0; for (let x = 0; x < g.place.W; x++) if (isParted(g, x, rock.y)) n++; return n; }, seen = [];
  Object.assign(g, { shining: true, aim: { x: rock.x, y: rock.y } });
  for (let i = 0; i < 15; i++) step(g, 1 / 30), seen.push(wide());
  assert.ok(seen[1] < seen.at(-1) / 2 && seen.at(-1) > pool(g).x * 1.8, seen.join());
  assert.deepEqual(seen, [...seen].sort((a, b) => a - b));
});

test("both lights of a cracked lens get through, and so does a warning lens", () => {
  for (const more of [{ broken: ["lens"] }, { lens: "warning" }]) {
    const g = empty(more), [rock] = g.rocks;
    shine(g, rock);
    assert.ok(!isHidden(g, rock), JSON.stringify(more));
  }
});

test("with a clean lens the light opens more of what drifts in, for longer, and with a warning lens even more", () => {
  const seen = [{}, { eased: { fog: 1 } }, { lens: "warning" }].map((more) => {
    const g = empty(more), [rock] = g.rocks;
    g.fog = [{ x: rock.x, y: rock.y, rx: 60, ry: 30, vx: 0, seed: 1 }];
    shine(g, rock);
    let wide = 0, long = 0;
    for (let x = 0; x < g.place.W; x++) if (isParted(g, x, rock.y)) wide++;
    while (!isHidden(g, rock) && long < 60) run(g, 0.1), long += 0.1;
    return { wide, long };
  });
  for (const [i, { far, long }] of [CLEAN, FLEES].entries()) {
    assert.ok(Math.abs(seen[i + 1].wide / seen[0].wide - far) < 0.12, JSON.stringify(seen));
    assert.ok(Math.abs(seen[i + 1].long - seen[0].long - OPEN * (long - 1)) < 0.5, JSON.stringify(seen));
  }
});

test("with a clean lens a patch is gone until morning once the light has been on its rock, and the others stay", () => {
  for (const [more, stays] of [[{ eased: { fog: 1 } }, false], [{}, true]]) {
    const g = empty(more), [rock] = g.rocks, [lies] = g.fog, other = { x: 150, y: rock.y, r: 6 };
    g.rocks.push(other);
    g.fog.push(patch(other));
    shine(g, rock);
    run(g, OPEN * CLEAN.long + SETTLES + 1);
    assert.equal(isHidden(g, rock), stays);
    assert.equal(lies.rx > 0, stays);
    assert.ok(isHidden(g, other) && !g.fog[1].cleared);
  }
  // It comes back the next night.
  const g = empty({ eased: { fog: 1 } }), [rock] = g.rocks;
  shine(g, rock);
  Object.assign(g, { mode: "ashore", eased: {} });
  startNight(g);
  assert.ok(g.fog.every((veil) => !veil.cleared));
});

test("a clean lens clears nothing before the fog has come in, so there's always some to see", () => {
  const g = begin(WINDOWS.computer, 1, 5), [rock] = g.rocks;
  Object.assign(g, { eased: { fog: 1 }, supplies: 99, due: [1e9], shining: true, aim: { x: rock.x, y: rock.y } });
  const patch = g.fog.find((veil) => veil.rocks.includes(rock));
  while (patch.there < 1 && g.clock < 9) step(g, 1 / 30), assert.ok(patch.there === 1 || !patch.cleared);
  run(g, SETTLES + 0.5);
  assert.ok(patch.cleared && patch.rx === 0);
});

test("there's no light without oil, so the fog stays shut", () => {
  const g = empty({ oil: 0 }), [rock] = g.rocks;
  run(g, 3);
  let open = 0;
  Object.assign(g, { shining: true, aim: { x: rock.x, y: rock.y } });
  for (let i = 0; i < 30; i++) step(g, 1 / 30), open += !g.lit && g.cut > 0 ? 1 : 0;
  assert.equal(open, 0);
});

test("what's drawn is the same as what's hidden", () => {
  const g = empty(), [rock] = g.rocks;
  shine(g, rock);
  run(g, OPEN - CLOSES / 2);
  for (const y of [rock.y - 20, rock.y, rock.y + 9]) {
    const drawn = new Set();
    whereFoggy(g, 0, y, g.place.W, (x, long) => { assert.ok(long > 0); for (let i = 0; i < long; i++) drawn.add(x + i); });
    for (let x = 0; x < g.place.W; x++) assert.equal(drawn.has(x), !isParted(g, x, y), `${x}, ${y}`);
  }
});

test("the fog that drifts in parts too", () => {
  const g = empty(), [rock] = g.rocks;
  g.fog = [{ x: rock.x, y: rock.y, rx: 40, ry: 18, vx: 0, seed: 1 }];
  assert.ok(isHidden(g, rock));
  shine(g, rock);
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

test("minding what the light shows works clearly better than ignoring it, in every window", async () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const lost = (how) => [2, 4, 6].reduce((sum, night) => sum + shareLost({ night, size, play: person(how) }, 100), 0) / 3, minds = lost({}), ignores = lost({ blind: true });
    assert.ok(minds < ignores * 0.85, `${name}: ${minds}, ${ignores}`);
  }
});

test("it stays the same in a window of another size, and in every later night of the run", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const g = begin(WINDOWS.computer, seed, 6);
    run(g, 4 + SETTLES + STAGGERED + 0.3);
    Object.assign(g, { boats: [], pirates: [] });
    shine(g, g.rocks[0]);
    moveTo(g, placeFor(...WINDOWS["phone upright"]));
    run(g, 0.1);
    assert.ok(g.rocks.every((rock) => isHidden(g, rock)), `${seed}`);
    shine(g, g.rocks[0]);
    assert.ok(!isHidden(g, g.rocks[0]), `${seed}`);
  }
  const end = playRun({ size: WINDOWS.computer, seed: 4, longest: 4 });
  assert.ok(end.night > 1 && end.parted);
});

test("the test page can put it on any night, or leave it out", () => {
  for (const night of [1, 5]) for (const veils of [0, 1]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
    setUp(g, { night, dangers: { fog: 0, veils } });
    startNight(g);
    assert.equal(g.fog.length > 0, !!veils, `${night}, ${veils}`);
  }
});

test("a run that was kept before there was any has it from its next night on", () => {
  const was = begin(WINDOWS.computer, 1, 5, { veiled: false }), now = newGame(placeFor(...WINDOWS.computer), seeded(2));
  Object.assign(was, { mode: "ashore" });
  takeUp(now, cleanRun(JSON.parse(JSON.stringify(runOf(was, ["fog"])))));
  startNight(now);
  assert.ok(now.night === 5 && hasVeils(now) && now.fog.some((one) => one.home));
});

test("it's said what to do about it, and a clean lens does what it says", () => {
  assert.equal(VEILED, "Fog is covering the rocks.\nShine your light on it to see them.");
  assert.ok(PUSHED.veiled.includes("flees from your light") && LENSES.warning.does.includes("fog"));
  assert.equal(CLEAN.long, 2);
  const words = (night, more) => { const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(1)), { night, ...more }); return [DO.lighthouse.does(g), cameOf(g, { what: "lighthouse" })]; };
  for (const one of words(3)) assert.ok(one.includes("gone until morning") && !one.includes("drifts in"));
  assert.deepEqual(words(8).map((one) => [one.includes("gone until morning"), one.includes("still drifts in")]), [[true, true], [true, false]]);
  for (const one of words(8, { veiled: false })) assert.ok(one.includes("twice as long"));
});

test("thick fog lies in bigger patches and closes sooner, and a clean lens still gets rid of it", () => {
  const more = { night: 8, tonight: { more: "fog" } }, wide = ({ fog }) => fog.filter((one) => one.home).reduce((sum, { home }, _, all) => sum + home.rx / all.length, 0);
  for (const size of Object.values(WINDOWS)) {
    let usual = 0, thick = 0;
    for (let seed = 1; seed <= 20; seed++) usual += wide(begin(size, seed, 8)), thick += wide(begin(size, seed, 8, {}, more.tonight));
    assert.ok(thick > usual * 1.2, `${usual / 20}, ${thick / 20}`);
  }
  const open = (how) => {
    // Enough supplies that the run isn't lost, or there would be no light.
    const g = empty({ supplies: 60, ...how }), [rock] = g.rocks;
    let long = 0;
    shine(g, rock);
    while (!isHidden(g, rock) && long < 60) run(g, 0.1), long += 0.1;
    return long;
  };
  assert.ok(Math.abs(open({ night: 8 }) - open(more) - OPEN * (1 - THICK.long)) < 0.5);
  assert.ok(open({ ...more, eased: { fog: 1 } }) >= 60, "it's gone until morning");
});

test("thick fog costs boats, and minding what the light shows is still worth it", () => {
  const lost = (more, how = {}) => Object.values(WINDOWS).reduce((sum, size) => sum + shareLost({ night: 8, size, has: { dock: 1, rudder: 1, watch: 1 }, play: person(how), ...more }, 90), 0) / 3, tonight = { more: "fog" };
  const usual = lost({}), thick = lost({ tonight }), ignored = lost({ tonight }, { blind: true });
  assert.ok(thick > usual + 0.03 && ignored > thick + 0.08, `${usual} as usual, ${thick} in thick fog, and ${ignored} for somebody who takes no notice of what the light shows`);
});
