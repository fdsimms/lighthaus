import test from "node:test";
import assert from "node:assert/strict";
import { isStruck, makeNote, RATE, SHAPES } from "../src/keys.js";

const loudest = (samples, from, to) => samples.slice(from * RATE, to * RATE).reduce((most, one) => Math.max(most, Math.abs(one)), 0);

test("every voice makes a note that can be heard, and none is too loud", () => {
  for (const voice of Object.keys(SHAPES)) for (const pitch of [73.4, 293.7, 987.8]) {
    const note = makeNote(voice, pitch, 1, 100);
    assert.equal(note.length, RATE);
    assert.ok(note.every(Number.isFinite), `${voice} at ${pitch}`);
    assert.ok(loudest(note, 0, 0.3) > 0.08 && loudest(note, 0, 1) < 0.75, `${voice} at ${pitch}: ${loudest(note, 0, 1)}`);
  }
});

test("a struck note fades, and a held one doesn't", () => {
  for (const voice of Object.keys(SHAPES)) {
    const note = makeNote(voice, 440, 3, 100), left = loudest(note, 2.5, 3) / loudest(note, 0, 0.5);
    assert.ok(isStruck(voice) ? left < 0.35 : left > 0.7, `${voice}: ${left}`);
  }
});

test("each is at the pitch it should be", () => {
  // How often it goes up through zero, which is once a wave for the ones that are mostly one sine.
  for (const voice of ["soft", "electricPiano"]) {
    const note = makeNote(voice, 220, 1, 60);
    let up = 0;
    for (let i = 1; i < note.length; i++) if (note[i - 1] < 0 && note[i] >= 0) up++;
    assert.ok(Math.abs(up - 220) <= 2, `${voice}: ${up}`);
  }
});
