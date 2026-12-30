import assert from "node:assert/strict";
import test from "node:test";
import { flames, snaps } from "../src/campfire.js";
import { seeded } from "./player.js";

const RATE = 24000;
const size = (all) => Math.sqrt(all.reduce((sum, v) => sum + v * v, 0) / all.length), peak = (all) => all.reduce((most, v) => Math.max(most, Math.abs(v)), 0);

test("the fire snaps in uneven runs, mostly faintly, with quiet in between", () => {
  const all = snaps(RATE, 20, seeded(1)), { when } = all, gaps = when.slice(1).map((at, i) => at - when[i]);
  assert.ok(peak(all) <= 1 && peak(all) > 10 * size(all), "loud for a moment, and quiet most of the time");
  assert.ok(when.length > 100 && when.length < 300, `${when.length} in 20 seconds`);
  assert.ok(gaps.filter((gap) => gap < 0.05).length > when.length * 0.35, "one sets off the next");
  assert.ok(gaps.filter((gap) => gap > 0.3).length > 8, "and then it's quiet");
  const parts = Array.from({ length: 400 }, (_, i) => peak(all.subarray(i * RATE * 0.05, (i + 1) * RATE * 0.05)));
  const heard = parts.filter((v) => v > 0.03), loud = parts.filter((v) => v > 0.35);
  assert.ok(loud.length >= 3 && loud.length < heard.length * 0.3, `${loud.length} loud of ${heard.length}`);
});

test("the flames flicker, and nothing clicks where they start over", () => {
  const all = flames(RATE, 5, seeded(2)), parts = Array.from({ length: 50 }, (_, i) => size(all.subarray(i * RATE * 0.1, (i + 1) * RATE * 0.1)));
  assert.ok(Math.max(...parts) > 1.5 * Math.min(...parts));
  const steps = all.slice(1).map((v, i) => Math.abs(v - all[i]));
  assert.ok(Math.abs(all[0] - all.at(-1)) <= peak(steps));
  assert.ok(all.every(Number.isFinite) && peak(all) < 1);
});
