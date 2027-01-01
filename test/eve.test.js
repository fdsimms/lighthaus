import assert from "node:assert/strict";
import { test } from "node:test";
import { hereOf, upOf } from "../src/comings.js";
import { eveOut, LEAVES, spotFor } from "../src/eve.js";
import { SEEN } from "../src/debuts.js";
import { placeFor } from "../src/place.js";
import { isUp, newGame, onRocks, startNight } from "../src/sea.js";
import { seeded, WINDOWS } from "./player.js";

const ALL = [...SEEN, "ferry", "kaiju"], SIZES = [...Object.values(WINDOWS), [320, 568], [390, 660]], AT = 1 / 30;
const night = (size, seed, n = 5) => {
  const g = Object.assign(newGame(placeFor(...size), seeded(seed)), { night: n });
  startNight(g);
  return Object.assign(g, { boats: [] });
};

test("there's a place for everybody in nearly every night, and it's open water", () => {
  let none = 0, tries = 0;
  for (const size of SIZES) for (let seed = 1; seed <= 25; seed++) for (const n of [1, 2, 5, 7]) {
    const g = night(size, seed, n), { place } = g;
    for (const who of ALL) {
      const at = spotFor(g, who);
      tries++;
      if (!at) { none++; continue; }
      assert.ok(at.x > 8 && at.x < place.edge && at.y > place.horizon && at.y < place.low, `${who} ${at.x} ${at.y}`);
      if (who === "monster" || who === "pirates") assert.ok(!onRocks(g, at.x, at.y, 8));
      if (who === "sirens") assert.ok(g.rocks.includes(at));
    }
  }
  assert.ok(none / tries < 0.03, `${none} of ${tries}`);
});

test("it's all in a copy, and the night itself stays as it was", () => {
  for (const who of ALL) {
    const g = night(WINDOWS.computer, 4, 6), was = JSON.stringify(g), out = eveOut(g, who);
    if (!out) continue;
    for (let i = 0; i < 12 / AT; i++) out.moves(AT, i > 8 / AT);
    assert.equal(JSON.stringify(g), was, who);
  }
});

test("they're there before the !, stay for as long as it takes, and are gone again when it's over", () => {
  for (const size of SIZES) for (let seed = 1; seed <= 6; seed++) for (const who of ALL) for (const tonight of who === "ferry" || who === "kaiju" ? [false] : [false, true]) {
    const g = night(size, seed, 6), out = eveOut(g, who, { tonight });
    if (!out) continue;
    const { night: at, long, alert } = out, isUpNow = () => ({ monster: () => at.monsters.some(isUp), pirates: () => at.pirates[0].x > 12, sirens: () => at.sirens.t > 1.4 && !at.sirens.gone, ferry: () => at.boats.at(-1).x > 10, kaiju: () => ["rises", "wades"].includes(at.kaiju.part) })[who]();
    assert.ok(alert < long && long < 10, `${who} ${long}`);
    let t = 0;
    for (; t < alert; t += AT) out.moves(AT);
    assert.ok(isUpNow(), `${who} isn't there`);
    for (const one of [...at.pirates, ...at.boats, ...at.monsters]) assert.equal(hereOf(one) * upOf(one), 1, `${who} can't be seen`);
    for (; t < long; t += AT) out.moves(AT);
    // It doesn't move while its close-up and its card are up.
    assert.ok(isUpNow());
    for (let left = 0; left < LEAVES[who]; left += AT) out.moves(AT, true);
    assert.ok({ monster: () => !at.monsters.some(isUp), pirates: () => at.pirates[0].a === Math.PI && at.pirates[0].x < out.spot.x - 30, sirens: () => at.sirens.gone > 0.6, ferry: () => at.boats.at(-1).x < out.spot.x - 20, kaiju: () => ["sinks", "under"].includes(at.kaiju.part) }[who](), `${who} is still there`);
  }
});

test("the view begins at the cottage and ends up on them, without a jump", () => {
  for (const who of ALL) {
    const g = night(WINDOWS["phone upright"], 3, 6), { cam, moves, long, at } = eveOut(g, who), { place } = g;
    assert.ok(Math.abs(cam.x - place.doors.cottage) < 3);
    let last = { ...cam };
    for (let t = 0; t < long; t += AT) {
      moves(AT);
      assert.ok(Math.hypot(cam.x - last.x, cam.y - last.y) < 8, `${who} jumps at ${t}`);
      last = { ...cam };
    }
    assert.ok(Math.hypot(cam.x - at.x, cam.y - at.y) < 1);
  }
});

test("somebody who presses right away sees them come and go all the same", () => {
  for (const who of ALL) {
    const g = night(WINDOWS.computer, 5, 6), out = eveOut(g, who);
    if (!out) continue;
    for (let t = 0; t < 0.6; t += AT) out.moves(AT);
    out.moves(AT, true);
    if (who === "monster") assert.ok(out.night.monsters.some(isUp));
    if (who === "sirens") assert.ok(out.night.sirens.t > 1);
    for (let t = 0; t < LEAVES[who]; t += AT) out.moves(AT, true);
    if (who === "monster") assert.ok(!out.night.monsters.some(isUp));
  }
});
