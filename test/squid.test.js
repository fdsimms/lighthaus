import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { atSea, moveTo, newGame, startNight, step } from "../src/sea.js";
import { AWAY, DEEP, heldBy, isSquidNear, isUpThere, PACK, PULLS, SHALLOWS, slowedBy, SQUID_ROOM, squidOf } from "../src/squid.js";
import { setUp, usual } from "../src/trying.js";
import { leads, person, seeded, shareLost, WINDOWS } from "./player.js";

const AT = 1 / 30, NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
function night(size, seed, { squid = 1, lens = "clear", ...dangers } = {}) {
  const g = newGame(placeFor(...WINDOWS[size]), seeded(seed));
  setUp(g, { night: 4, dangers: { ...NONE, squid, ...dangers }, lens, ends: "never" });
  startNight(g);
  return g;
}
/** Plays on until `stop` says so, for `most` seconds. Answers with everything that happened. */
function play(g, act, stop = () => false, most = 200) {
  const all = [];
  for (let t = 0; t < most && g.mode === "play" && !stop(g, all); t += AT) {
    act?.(g);
    all.push(...step(g, AT));
  }
  return all;
}
/** One boat in the middle of the water with a pack that has just come up right by it, and no rocks or anybody else. */
function meeting(size = "computer", { lens = "clear", far = 0, ...more } = {}) {
  const g = night(size, 3, { lens }), { place } = g, boat = play(g, null, () => g.boats.some((b) => atSea(b) && b.x > 6)) && g.boats.find((b) => atSea(b) && b.x > 6);
  Object.assign(boat, { x: place.edge * 0.45, y: (place.horizon + place.low) / 2 }, more);
  const x = boat.x - far, squid = Array.from({ length: PACK }, (_, i) => ({ x: x + Math.cos(i * 1.05) * 11, y: boat.y + Math.sin(i * 1.05) * 7, a: 0, beat: i, on: null, slips: 0 }));
  Object.assign(g, { boats: [boat], due: [], rocks: [], duePacks: [], packs: [{ x, y: boat.y, t: DEEP, drawn: false, met: false, off: 0, last: null, went: 0, gone: 0, squid }] });
  return { g, boat };
}
const shine = (g, at) => Object.assign(g, { shining: true, aim: { x: at.x, y: at.y } }), dark = (g) => (g.shining = false);
const count = (all, what, by) => all.filter((one) => one.what === what && (!by || one.by === by)).length;

test("they come up far from every boat, and nobody is grabbed while they only flash", () => {
  for (const size of Object.keys(WINDOWS)) for (let seed = 1; seed <= 8; seed++) {
    const g = night(size, seed, { squid: 2 }), known = new Set();
    let came = 0;
    play(g, (g) => {
      leads(g, { lures: false });
      for (const pack of g.packs) if (!known.has(pack)) {
        known.add(pack);
        came++;
        // Boats have sailed on a bit in the same step.
        for (const b of g.boats.filter(atSea)) assert.ok(Math.hypot(b.x - pack.x, b.y - pack.y) > SQUID_ROOM - 3, `${size} ${seed}`);
      }
      for (const pack of g.packs) if (!isUpThere(pack)) assert.ok(pack.squid.every((one) => !one.on || pack.gone));
    }, () => false, 70);
    assert.ok(came >= 1, `${size} ${seed}`);
  }
});

test("with the light on a boat they grab it, slow it down and pull it under", () => {
  // Far out, or it would be in before they have it under.
  const { g, boat } = meeting("computer", { x: 40 });
  const all = play(g, () => shine(g, boat), () => boat.sunk > 0, 20);
  assert.equal(count(all, "squidGrab"), 1);
  assert.equal(count(all, "wrecked", "squid"), 1);
  // It takes a while even with all of them on it, so there's time to do something.
  assert.ok(PULLS >= 3);
});

test("they aren't led off when they only have no more boats left to pull under", () => {
  const { g, boat } = meeting("computer", { x: 40 });
  g.due = [900]; // The night isn't over.
  const gone = play(g, () => (boat.sunk ? dark(g) : shine(g, boat)), (_, all) => count(all, "squidGone") > 0, 30).find((one) => one.what === "squidGone");
  assert.equal(gone?.led, false);
});

test("they let go once the light is off it, and it comes back up", () => {
  const { g, boat } = meeting();
  play(g, () => shine(g, boat), () => heldBy(g, boat) >= 4 && boat.pulled > 0.4, 20);
  assert.ok(heldBy(g, boat) >= 4 && slowedBy(g, boat) < 0.7 && isSquidNear(g, boat));
  const down = boat.pulled, away = { x: boat.x + 60, y: boat.y };
  play(g, () => shine(g, away), () => false, 1);
  assert.equal(heldBy(g, boat), 0);
  play(g, () => shine(g, away), () => false, 3);
  assert.ok(boat.pulled < down);
  assert.equal(boat.sunk, 0);
});

test("they follow the light from where no boat does, and once they're far from every boat they lose track", () => {
  const { g, boat } = meeting();
  const all = play(g, () => {
    // A bit farther from the boat than they are, all the time.
    const [pack] = g.packs;
    if (pack) shine(g, { x: Math.max(20, Math.min(pack.x, boat.x - 30) - 20), y: pack.y });
  }, (_, all) => count(all, "squidGone") > 0, 30);
  assert.equal(count(all, "squidGone"), 1);
  assert.ok(all.find((one) => one.what === "squidGone").led);
  assert.equal(boat.sunk, 0);
  assert.ok(g.packs[0].x < boat.x - AWAY * 0.8);
  // They come up again later.
  assert.equal(g.duePacks.length, 1);
  assert.ok(g.duePacks[0].at > g.clock + 8);
});

test("they keep up with a light that's dragged away from a boat, and stay with it until it goes", () => {
  for (const size of Object.keys(WINDOWS)) for (const speed of [30, 70, 110]) {
    const { g, boat } = meeting(size, { far: 14 }), [pack] = g.packs, from = { x: pack.x, y: pack.y }, name = `${size} ${speed}`;
    // To the left of a boat that stays where it is, as far as there is room.
    const act = (g) => {
      Object.assign(boat, { x: from.x + 14, y: from.y });
      // As a phone does it that skips two frames out of three.
      if (n++ % 3 === 0) shine(g, { x: Math.max(14, from.x - speed * t), y: from.y });
      t += AT;
    };
    Object.assign(from, { x: g.place.edge * 0.6 });
    for (const one of pack.squid) one.x += from.x - pack.x;
    let t = 0, n = 0;
    const all = play(g, act, () => false, 7);
    assert.equal(count(all, "squidGone"), 0, name);
    assert.equal(count(all, "squidFar"), 1, name);
    assert.ok(pack.drawn && Math.abs(pack.x - g.aim.x) < 16, `${name}: ${pack.x} ${g.aim.x}`);
    // The light goes back to the boat, and they don't come along.
    const back = play(g, (g) => shine(g, boat), () => false, 1);
    assert.ok(back.find((one) => one.what === "squidGone")?.led, name);
    assert.equal(heldBy(g, boat), 0, name);
  }
});

test("another boat nearby doesn't make them lose track, and dragging the light back to one does", () => {
  for (const size of ["phone sideways", "computer"]) {
    const { g, boat } = meeting(size, { far: 14 }), [pack] = g.packs, y = boat.y, from = g.place.edge * 0.6;
    for (const one of pack.squid) one.x += from - pack.x;
    // The other one is ahead of them, below the way that they're going, and closer to the light than they are to the first.
    const other = { ...boat, x: 40, y: g.place.low - 2 };
    g.boats.push(other);
    let t = 0;
    const stay = () => (Object.assign(boat, { x: from + 14, y }), Object.assign(other, { x: 40, y: g.place.low - 2 }));
    const all = play(g, (g) => (stay(), shine(g, { x: Math.max(62, from - 60 * t), y: y - 8 }), (t += AT)), () => false, 5);
    assert.equal(count(all, "squidGone"), 0, size);
    assert.ok(pack.drawn, size);
    t = 0;
    const { x } = g.aim, back = play(g, (g) => (stay(), shine(g, { x: Math.min(boat.x, x + 80 * t), y }), (t += AT)), (_, all) => count(all, "squidGone") > 0, 3);
    assert.equal(count(back, "squidGone"), 1, `${size}, back`);
    assert.equal(count(back, "squidGrab"), 0, `${size}, back`);
  }
});

test("a light that jumps to another boat far away leaves them behind", () => {
  const { g, boat } = meeting(), [pack] = g.packs;
  play(g, () => shine(g, { x: boat.x - 10, y: boat.y }), () => pack.drawn, 1);
  play(g, () => shine(g, { x: boat.x + 80, y: boat.y }), () => false, 0.2);
  assert.equal(pack.drawn, false);
});

test("nobody at the dock, on the rope or tied up is pulled under", () => {
  for (const safe of [{ towed: true }, { tied: true }]) {
    const { g, boat } = meeting("computer", safe);
    // Only a lightship has a side to tie up at.
    if (safe.tied) g.specials.push({ kind: "lightship", x: boat.x, y: boat.y, a: Math.PI, left: true, speed: 12, age: 0, sunk: 0, rocking: 0 });
    for (let i = 0; i < 30 * 4; i++) {
      Object.assign(boat, safe, { sunk: 0 });
      shine(g, boat);
      step(g, AT);
      assert.equal(heldBy(g, boat), 0, Object.keys(safe)[0]);
    }
  }
  for (const size of Object.keys(WINDOWS)) {
    const g = night(size, 2), { dock } = g.place;
    play(g, () => {
      shine(g, dock);
      for (const one of squidOf(g)) assert.ok(one.on || Math.hypot(one.x - dock.x, (one.y - dock.y) * 1.3) > SHALLOWS - 1.5, size);
    }, () => false, 40);
  }
});

test("with a warning lens they're after a boat in the dark, and the light right on it gets them off", () => {
  const { g, boat } = meeting("computer", { lens: "warning" });
  play(g, () => dark(g), () => heldBy(g, boat) >= 4, 15);
  assert.ok(heldBy(g, boat) >= 4);
  play(g, () => shine(g, boat), () => false, 0.8);
  assert.equal(heldBy(g, boat), 0);
  const left = meeting("computer", { lens: "warning" });
  assert.equal(count(play(left.g, () => dark(left.g), () => left.boat.sunk > 0, 25), "wrecked", "squid"), 1);
});

test("they pull pirates under as well", () => {
  const { g, boat } = meeting(), ship = { ...boat, x: boat.x, y: boat.y, pirates: true, pulled: 0.98 };
  Object.assign(boat, { x: 20, y: g.place.low - 6 });
  g.pirates = [ship];
  const all = play(g, () => shine(g, ship), (_, all) => count(all, "piratesWrecked") > 0, 10);
  assert.equal(count(all, "piratesWrecked", "squid"), 1);
});

test("a run never has any", () => {
  for (const night of [1, 5, 9]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(night));
    g.night = night;
    startNight(g);
    play(g, leads, () => (assert.equal(g.packs.length + g.duePacks.length, 0), false), 90);
  }
});

test("they stay on the water when the window changes", () => {
  const { g } = meeting();
  moveTo(g, placeFor(...WINDOWS["phone upright"]));
  for (const one of squidOf(g)) assert.ok(one.x > 0 && one.x < g.place.W && one.y > g.place.horizon && one.y < g.place.H);
});

test("leading them off loses far fewer boats than taking no notice of them", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const share = (play) => shareLost({ night: 6, size, tonight: { set: { ...usual(6), load: 0, ship: 0, squid: 1 } }, play }, 30);
    const minds = share((g) => leads(g)), ignores = share((g) => leads(g, { lures: false }));
    assert.ok(minds + 0.15 < ignores, `${name}: ${minds} ${ignores}`);
  }
});
test("and so does somebody more like a person", () => {
  let minds = 0, ignores = 0;
  for (const size of Object.values(WINDOWS)) for (const night of [4, 6]) {
    const share = (how) => shareLost({ night, size, tonight: { set: { ...usual(night), load: 0, ship: 0, squid: 1 } }, play: person(how) }, 30);
    minds += share({}) / 6;
    ignores += share({ lures: false }) / 6;
  }
  assert.ok(minds + 0.04 < ignores, `${minds} ${ignores}`);
});
