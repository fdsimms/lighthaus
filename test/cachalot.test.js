import assert from "node:assert/strict";
import { test } from "node:test";
import { headOf, isAwake, isEaten, moveCachalot, SMELLS, SURFACES, WHALE_ROOM } from "../src/cachalot.js";
import { placeFor } from "../src/place.js";
import { atSea, goesOn, moveTo, newGame, onRocks, startNight, step } from "../src/sea.js";
import { DEEP, heldBy, isUpThere, movePacks, PACK, SHALLOWS } from "../src/squid.js";
import { setUp, usual, WHALE_NIGHT } from "../src/trying.js";
import { leads, person, playRun, seeded, shareLost, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function night(size, seed, { lens = "clear", ...dangers } = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed));
  setUp(g, { night: 4, dangers: { ...NONE, squid: 1, whale: 1, ...dangers }, lens, ends: "never" });
  startNight(g);
  return g;
}
/** Plays on until `stop` says so, for `most` seconds. Answers with everything that happened. */
function play(g, act, stop = () => false, most = 60) {
  const all = [];
  for (let t = 0; t < most && g.mode === "play" && !stop(g, all); t += AT) {
    act?.(g);
    all.push(...step(g, AT));
  }
  return all;
}
const packAt = (x, y, many = PACK) => ({ x, y, t: DEEP, drawn: false, met: false, off: 0, far: false, last: null, went: 0, gone: 0, squid: Array.from({ length: many }, (_, i) => ({ x: x + Math.cos(i * 1.05) * 11, y: y + Math.sin(i * 1.05) * 7, a: 0, beat: i, on: null, slips: 0 })) });
/** The whale in the middle of the water with a pack `far` to the left of her, one boat at `boat` that stays where it is, and no rocks or anybody else. */
function meeting(far, { size = "computer", lens = "clear", boat = 20, many = PACK } = {}) {
  const g = night(size, 3, { lens }), { place } = g, y = (place.horizon + place.low) / 2, x = place.edge * 0.55;
  play(g, null, () => g.boats.some((b) => atSea(b) && b.x > 6));
  const one = g.boats.find((b) => atSea(b) && b.x > 6), stays = { x: x - boat, y: place.horizon + 14 };
  Object.assign(one, stays);
  Object.assign(g, { boats: [one], due: [], rocks: [], fog: [], duePacks: [], packs: [packAt(x - far, y, many)], cachalot: { cachalot: true, x, y, a: 0, left: true, speed: 0, t: SURFACES, drawn: false, hunts: false, under: 0, bites: 0, ate: 0, last: -9, took: null, idle: 0, gone: 0 } });
  return { g, boat: one, whale: g.cachalot, stay: () => Object.assign(one, stays) };
}
const shine = (g, at) => Object.assign(g, { shining: true, aim: { x: at.x, y: at.y } }), dark = (g) => (g.shining = false);
const count = (all, what) => all.filter((one) => one.what === what).length;

test("she only comes when squid do, after them, and far from every boat, rock and the dock", () => {
  for (const size of Object.keys(WINDOWS)) {
    let came = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const g = night(size, seed);
      play(g, (g) => leads(g), () => g.cachalot);
      if (!g.cachalot) continue;
      came++;
      assert.ok(g.packs.some(isUpThere) || g.duePacks.length, `${size} ${seed}`);
      // Boats have sailed on a bit in the same step.
      for (const b of g.boats.filter(atSea)) assert.ok(Math.hypot(b.x - g.cachalot.x, b.y - g.cachalot.y) > WHALE_ROOM - 3, `${size} ${seed}`);
      assert.ok(!onRocks(g, g.cachalot.x, g.cachalot.y, 6));
      assert.ok(Math.hypot(g.cachalot.x - g.place.dock.x, g.cachalot.y - g.place.dock.y) > SHALLOWS);
    }
    assert.ok(came >= 10, `${size}: ${came}`);
  }
  const g = night("computer", 1, { squid: 0 });
  play(g, (g) => leads(g), () => g.cachalot);
  assert.equal(g.cachalot, null);
});

test("she doesn't come up anymore once the night is over", () => {
  for (const ending of [0, 0.1]) {
    const g = night("computer", 1);
    play(g, null, () => g.packs.some(isUpThere) && g.dueCachalot < Infinity);
    Object.assign(g, { ending, dueCachalot: g.clock, boats: [], due: [], drift: [] });
    moveCachalot(g, AT, []);
    assert.equal(!!g.cachalot, !ending);
  }
});
test("when the kaiju comes first, she and the squid wait until it's beaten", () => {
  const g = night("computer", 2, { kaiju: 1 }), due = g.duePacks.map(({ at }) => at);
  g.clock = 40;
  for (let i = 0; i < 30; i++) moveCachalot(g, AT, []), movePacks(g, AT, [], () => {});
  assert.ok(!g.cachalot && !g.packs.length && g.duePacks.length);
  goesOn(g);
  assert.deepEqual(g.duePacks, due.map((at) => ({ at: at + 40, many: PACK })));
});
test("she's nowhere in a normal run", () => {
  assert.equal(usual(9).whale, 0);
  const g = playRun({ size: WINDOWS.computer, seed: 2 });
  assert.equal(g.cachalot, null);
  assert.equal(g.dueCachalot, Infinity);
});

test("she follows the light, like everything else on the water, and stays where she is without it", () => {
  const { g, whale, stay } = meeting(20, { boat: 20 });
  Object.assign(g, { packs: [], duePacks: [{ at: Infinity, many: PACK }] });
  const { x } = whale;
  play(g, () => (stay(), dark(g)), () => false, 3);
  assert.ok(Math.abs(whale.x - x) < 1);
  play(g, () => (stay(), shine(g, { x: whale.x - 14, y: whale.y })), () => false, 3);
  assert.ok(whale.x < x - 12, `${x} ${whale.x}`);
});
test("with a warning lens she flees from it", () => {
  const { g, whale, stay } = meeting(20, { lens: "warning" }), { x } = whale;
  Object.assign(g, { packs: [], duePacks: [{ at: Infinity, many: PACK }] });
  play(g, () => (stay(), shine(g, { x: whale.x - 14, y: whale.y })), () => false, 3);
  assert.ok(whale.x > x + 8, `${x} ${whale.x}`);
});

test("she finds squid that are close, eats all of them without any light, and goes back down", () => {
  const { g, whale, stay } = meeting(SMELLS - 4), all = play(g, () => (stay(), dark(g)), () => !g.cachalot, 30);
  assert.equal(count(all, "clicks"), 1);
  assert.equal(count(all, "gulp"), PACK);
  assert.deepEqual(all.filter((one) => one.what === "squidEaten").map((one) => one.last), [true]);
  assert.equal(count(all, "whaleDives"), 1);
  assert.equal(g.packs.length + g.duePacks.length, 0);
  assert.equal(whale.ate, PACK);
});
test("she doesn't notice squid that are far away, so somebody has to lead them to her", () => {
  const far = SMELLS + 22, { g, stay } = meeting(far, { boat: 60 });
  assert.equal(count(play(g, () => (stay(), dark(g)), () => false, 3), "clicks"), 0);
  const led = meeting(far, { boat: 60 }), all = play(led.g, () => {
    led.stay();
    const [pack] = led.g.packs;
    // A bit ahead of them, on the way to her.
    if (pack && !isEaten(led.g, pack)) shine(led.g, { x: pack.x + 12, y: pack.y });
    else dark(led.g);
  }, (_, so) => count(so, "squidEaten"), 25);
  assert.equal(count(all, "squidEaten"), 1);
});
test("once she has found them the light can go, and they don't dive or follow it", () => {
  const { g, whale, stay } = meeting(SMELLS - 6), [pack] = g.packs;
  play(g, stay, () => whale.hunts, 5);
  assert.ok(isEaten(g, pack));
  const all = play(g, () => (stay(), shine(g, { x: pack.x - 30, y: pack.y })), (_, so) => count(so, "squidEaten"), 12);
  assert.equal(count(all, "squidEaten"), 1);
  assert.equal(count(all, "squidGone"), 0);
});
test("she eats them off a boat, too, and it's free again", () => {
  const { g, boat, whale } = meeting(34, { boat: 34 });
  Object.assign(boat, { x: whale.x - 34, y: whale.y });
  // She isn't there until they have it.
  Object.assign(g, { cachalot: null });
  play(g, () => shine(g, boat), () => heldBy(g, boat) >= 3, 12);
  assert.ok(heldBy(g, boat) >= 3);
  Object.assign(g, { cachalot: Object.assign(whale, { x: boat.x + 24, y: boat.y }) });
  play(g, () => shine(g, boat), () => !g.packs.length, 12);
  assert.equal(g.packs.length, 0);
  assert.equal(heldBy(g, boat), 0);
  assert.equal(boat.sunk, 0);
});
test("of a pack that got away from her, only the ones that are left come back", () => {
  const { g } = meeting(150, { boat: 200, many: 2 });
  g.cachalot = null;
  play(g, () => dark(g), () => g.duePacks.length, 40);
  g.duePacks = [{ at: 0, many: 2 }], g.packs = [];
  play(g, () => dark(g), () => g.packs.length, 10);
  assert.equal(g.packs[0].squid.length, 2);
});

test("she never hurts a boat: when one comes by, she goes under it", () => {
  const { g, boat, whale } = meeting(20, { boat: 40 });
  Object.assign(g, { packs: [], duePacks: [{ at: Infinity, many: PACK }] });
  Object.assign(boat, { x: whale.x - 40, y: whale.y });
  let under = 0;
  play(g, () => (shine(g, { x: boat.x + 22, y: boat.y }), (under = Math.max(under, whale.under))), () => boat.x > whale.x + 26, 14);
  assert.equal(boat.sunk, 0);
  assert.ok(under > 0.9, `${under}`);
});
test("she stays off the rocks, on the water, and in one place at a time, whatever anybody does", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 6; seed++) {
    const g = night(size, seed, { squid: 2 });
    let was = null;
    play(g, (g) => {
      leads(g);
      const whale = g.cachalot;
      if (whale) {
        assert.ok(whale.x > 0 && whale.x < g.place.edge && whale.y > g.place.horizon && whale.y <= g.place.low + 1);
        if (isAwake(whale)) assert.ok(!onRocks(g, whale.x, whale.y, 5), `${size} ${seed}`);
        if (was) assert.ok(Math.hypot(whale.x - was.x, whale.y - was.y) < 1.2);
      }
      was = whale && { x: whale.x, y: whale.y };
    });
  }
});
test("she stays on the water when the window changes", () => {
  const { g } = meeting(30);
  moveTo(g, placeFor(...WINDOWS["phone upright"]));
  const { x, y } = g.cachalot;
  assert.ok(x > 0 && x < g.place.W && y > g.place.horizon && y < g.place.H);
  assert.ok(headOf(g.cachalot).x < x);
});

const lost = (size, play, more, nights = 24, lens = "clear") => shareLost({ night: 4, size, lens, tonight: { set: { ...WHALE_NIGHT.dangers, ...more } }, play }, nights);
test("leading squid to her loses far fewer boats than leaving her to find them", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const minds = lost(size, (g) => leads(g)), ignores = lost(size, (g) => leads(g, { lures: false }));
    assert.ok(minds + 0.1 < ignores, `${name}: ${minds} ${ignores}`);
  }
});
test("and with her there, nobody loses as many as without her", () => {
  let there = 0, not = 0;
  for (const size of Object.values(WINDOWS)) {
    there += lost(size, (g) => leads(g, { lures: false })) + lost(size, person({ lures: false }));
    not += lost(size, (g) => leads(g, { lures: false }), { whale: 0 }) + lost(size, person({ lures: false }), { whale: 0 });
  }
  assert.ok(there / 6 + 0.06 < not / 6, `${there / 6} ${not / 6}`);
});
test("with a warning lens she's worth the way to her", () => {
  let hers = 0, not = 0;
  for (const size of Object.values(WINDOWS)) hers += lost(size, (g) => leads(g), {}, 24, "warning"), not += lost(size, (g) => leads(g), { whale: 0 }, 24, "warning");
  assert.ok(hers / 3 + 0.05 < not / 3, `${hers / 3} ${not / 3}`);
});
