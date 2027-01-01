import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { COATS, coatOf } from "../src/coats.js";
import { shadesIn } from "../src/dye.js";
import { DYES, PLACES } from "../src/filmparts.js";
import { goodbye } from "../src/goodbye.js";
import { newLog } from "../src/log.js";
import { isFirst, opening } from "../src/opening.js";
import { PAINTS } from "../src/paint.js";
import { PATTERNS } from "../src/keepsakes.js";
import { faceOf, stareIn } from "../src/stare.js";
import { barLength, barOf, pitchOf, SCENES } from "../src/tunes.js";

const there = (folder) => readdirSync(new URL(`../${folder}/`, import.meta.url)).map((file) => `${folder}/${file.replace(".webp", "")}`).sort();
const farewell = goodbye({ coat: "yellow", next: "teal" }), called = (one) => one.name ?? one, sum = (list) => list.reduce((all, long) => all + long, 0);
/** When each part of a scene starts, in seconds. */
const starts = (scene) => scene.plan().map((one, i, plan) => ({ ...one, at: sum(plan.slice(0, i).map(({ long }) => long)) }));

test("the opening and the goodbye have all of their pictures, and nothing is there that they don't use", () => {
  // With every way to paint the lighthouse, and in either hat (keepsakes.js).
  const farewells = Object.keys(PATTERNS).flatMap((pattern) => [true, false].map((hat) => goodbye({ coat: "yellow", next: "teal", keepsakes: { things: [], pattern, hat } })));
  assert.deepEqual([...new Set([opening, farewell, ...farewells].flatMap(({ names }) => names.map(called)))].sort(), there("film"));
  assert.deepEqual([null, { keepsakes: { hat: true } }].flatMap((game) => stareIn(game).names).sort(), there("face"));
  // Only what's needed is loaded.
  assert.ok(![...farewell.names, ...stareIn(null).names].map(called).some((name) => /knit|\d-/.test(name)));
  for (const name of Object.keys(PLACES)) assert.ok([...there("film"), ...there("face")].includes(name), name);
});

test("the opening's tune stops a bar early, before there's anything to see far out", () => {
  const { bars } = SCENES.opening, [far] = starts(opening).filter(({ shot }) => shot === "night").slice(1);
  assert.equal(bars, 7);
  assert.ok(sum(Array.from({ length: bars }, (_, bar) => barLength("opening", bar))) < far.at);
  assert.deepEqual(barOf("opening", bars), []);
});

test("more starts to play in the opening just when the lamp catches", () => {
  const { enters } = SCENES.opening, lit = starts(opening).filter(({ shot }) => shot === "lights").at(-1).at;
  assert.deepEqual([...new Set(Object.values(enters))], [Math.round(lit / barLength("opening"))]);
  assert.ok(Math.abs(enters.box * barLength("opening") - lit) < 0.01);
  const who = (bar) => [...new Set(barOf("opening", bar).map((note) => note.with))].sort();
  assert.deepEqual([who(enters.box - 1), who(enters.box)], [["bass", "reed", "strum"], ["bass", "box", "harp", "pad", "reed", "strum"]]);
});

test("the goodbye gets the last bar, just when the lamp finds him", () => {
  const { bars } = SCENES.goodbye, night = starts(farewell).find(({ shot }) => shot === "night"), last = barOf("goodbye", bars - 1);
  assert.equal(bars, SCENES.opening.bars + 1);
  assert.equal(SCENES.goodbye.parts, SCENES.opening.parts);
  assert.ok(Math.abs(sum(Array.from({ length: bars - 1 }, (_, bar) => barLength("goodbye", bar))) - night.at) < 0.01);
  assert.ok(last.some(({ pitch }) => pitch === pitchOf("D6")));
  assert.deepEqual(barOf("goodbye", bars), []);
});

test("each takes about 20 seconds, and the parts of one shot follow each other", () => {
  for (const scene of [opening, farewell]) {
    const plan = scene.plan(), shots = plan.map(({ shot }) => shot).filter((shot, i, all) => shot !== all[i - 1]);
    assert.ok(sum(plan.map(({ long }) => long)) > 17 && sum(plan.map(({ long }) => long)) < 22);
    assert.ok(plan.every(({ long }) => long > 0));
    assert.equal(new Set(shots).size, shots.length);
  }
});

const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
test("his coat and the paint can have every color there is, and the first ones are what's in the pictures", () => {
  const painted = ["go", "last"];
  for (const name of Object.keys(DYES)) {
    const colors = painted.includes(name) ? Object.values(PAINTS).map(({ day }) => day[1]) : Object.values(COATS).map(([light]) => light), seen = new Set();
    for (const [i, color] of colors.entries()) {
      const shades = shadesIn(`film/${name}2`, color);
      assert.equal(shades.length, Object.keys(DYES[name].shades).length);
      if (!i) for (const [was, now] of shades) assert.ok(far(was, now) < 9, `${name} ${was} ${now}`);
      for (const [, now] of shades) assert.ok(now.every((v) => Number.isInteger(v) && v >= 0 && v <= 255));
      seen.add(String(shades));
    }
    assert.equal(seen.size, colors.length);
    // A browser may read each of them as 1 more or less.
    const all = shadesIn(name, colors[0]).map(([was]) => was);
    all.forEach((one, i) => all.slice(i + 1).forEach((other) => assert.ok(far(one, other) > 2, `${name} ${one}`)));
  }
  assert.equal(shadesIn("film/night", "#ffffff"), null);
});

test("everybody is in their own coat", () => {
  const game = { homes: 3, coat: null }, scene = goodbye({ coat: coatOf(game, 1), next: coatOf(game) }), dyeOf = (name) => scene.names.find((one) => called(one) === name).dye;
  assert.deepEqual([dyeOf("film/rail0"), dyeOf("film/fd7"), dyeOf("film/hand2")], [COATS.pink[0], COATS.pink[0], COATS.purple[0]]);
  assert.equal(dyeOf("film/go3"), PAINTS.red.day[1]);
  assert.ok(faceOf("eyes2", game).every(({ dye }) => dye === COATS.purple[0]));
  assert.deepEqual(faceOf("face1", null).map(({ name, dye }) => [name, dye]), [["face/face1", COATS.yellow[0]]]);
});

test("the opening is only for somebody who has never played", () => {
  const kept = { homes: 0, best: 0 };
  assert.ok(isFirst(newLog(), kept));
  assert.ok(!isFirst({ ...newLog(), runs: 1 }, kept));
  assert.ok(!isFirst(newLog(), { homes: 1, best: 9 }) && !isFirst(newLog(), { homes: 0, best: 3 }));
});
