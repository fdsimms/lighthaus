import test from "node:test";
import assert from "node:assert/strict";
import { barLength, barOf, BEATS, CHORDS, chordsIn, pitchOf, SCENES } from "../src/tunes.js";

const parts = [...new Set(Object.values(SCENES).flatMap(({ parts }) => Object.values(parts)))];

test("a note's name is its pitch", () => {
  assert.equal(pitchOf("A4"), 440);
  assert.equal(Math.round(pitchOf("D5") * 100), 58733);
  assert.equal(Math.round(pitchOf("F#4") * 100), 36999);
});

test("every tune is eight whole bars, with a chord for each", () => {
  for (const part of parts) {
    assert.equal(part.tune.length, 8);
    assert.equal(chordsIn(part).length, 8);
    for (const bar of part.tune) assert.equal(bar.reduce((sum, { beats }) => sum + beats, 0), BEATS);
  }
});

test("on the strong beats, the tune is in its chord", () => {
  const name = (note) => note.replace(/\d/, "");
  for (const part of parts) part.tune.forEach((bar, i) => {
    const halves = chordsIn(part)[i];
    for (const { note, at } of bar) if (note !== "-" && at % 3 === 0) {
      const chord = halves[at ? halves.length - 1 : 0], notes = CHORDS[chord].map(name);
      // A seventh over A wants to go home, and one over G is a bit wistful.
      assert.ok([...notes, ...({ A: ["G"], G: ["F#"] }[chord] ?? [])].includes(name(note)), `${note} over ${chord} in bar ${i + 1}`);
    }
  });
});

test("everything is in the same key, so any tune can follow any other", () => {
  const key = ["D", "E", "F#", "G", "A", "B", "C#"].map((note) => Math.round(12 * Math.log2(pitchOf(`${note}4`) / 440)) + 48);
  for (const name of Object.keys(SCENES)) for (let bar = 0; bar < 64; bar++) for (const { pitch } of barOf(name, bar, 1)) {
    const step = Math.round(12 * Math.log2(pitch / 440)) + 48;
    assert.ok(key.some((one) => (one - step) % 12 === 0), `${pitch} in ${name}`);
  }
});

test("a bar is the same every time, and only what's near adds the heartbeat", () => {
  for (const name of Object.keys(SCENES)) {
    assert.deepEqual(barOf(name, 5), barOf(name, 5));
    assert.ok(barLength(name) > 1 && barLength(name) < 2.5);
  }
  const hearts = (danger) => barOf("night", 0, danger).filter((note) => note.with === "heart").length;
  assert.deepEqual([hearts(0), hearts(0.4), hearts(1)], [0, 2, 4]);
});
