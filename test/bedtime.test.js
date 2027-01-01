import assert from "node:assert/strict";
import { test } from "node:test";
import { bedOf, darkFor, isHome, isThere, afterIt } from "../src/bedtime.js";
import { hereOf } from "../src/comings.js";
import { isAt } from "../src/island.js";
import { FOES, MEETS } from "../src/meetwords.js";
import { placeFor } from "../src/place.js";
import { isUp, newGame, startNight, step, useTool } from "../src/sea.js";
import { sceneOf } from "../src/mood.js";
import { seeded, WINDOWS } from "./player.js";

const AT = 1 / 30;
/** A night whose last boat is in, or gone. */
function over(more = {}, size = WINDOWS.computer) {
  const g = Object.assign(newGame(placeFor(...size), seeded(2)), { supplies: 99, ...more });
  startNight(g);
  return Object.assign(g, { rocks: [], due: [], boats: [], duePirates: [], fog: [] });
}
/** Until it's morning. Answers what happened, and every part of it that there was with how long it took. */
function sleep(g, each = () => {}) {
  const all = [], parts = {};
  for (let i = 0; i < 30 / AT && g.mode === "play"; i++) {
    const happened = step(g, AT), part = bedOf(g)?.part;
    all.push(...happened);
    if (part) parts[part] = (parts[part] ?? 0) + AT;
    each(g, happened);
  }
  return { all, parts, whats: all.map(({ what }) => what) };
}

test("every night that's won ends with him going to bed in the cottage, while it's still dark", () => {
  for (const size of Object.values(WINDOWS)) {
    const g = over({}, size), far = [];
    let longest = 0;
    const { whats, parts } = sleep(g, () => {
      if (g.mode === "play" && !isHome(g)) far.push(g.keeper.far);
      if (g.dawn && g.mode === "play") assert.equal(bedOf(g).part, "asleep");
      longest += AT;
    });
    assert.deepEqual(Object.keys(parts), ["quiet", "down", "there", "home", "dark", "asleep"]);
    assert.equal(whats[0], "bed");
    assert.equal(whats.at(-1), "morning");
    assert.ok(!whats.includes("sees"), "there's nobody new to see");
    assert.ok(longest < 9, `${longest} seconds`);
    for (const [i, at] of far.entries()) if (i) assert.ok(Math.abs(at - far[i - 1]) < 2, "he walks all the way");
    assert.deepEqual([isAt(g), g.keeper.bed, g.keeper.inside, g.mode], ["cottage", 0, 0, "ashore"]);
  }
});

test("a run that's lost ends right away, without him going to bed", () => {
  const g = over({ night: 5, supplies: 0 }), { whats } = sleep(g);
  assert.equal(g.mode, "over");
  assert.ok(!whats.includes("bed") && isAt(g) === "lighthouse");
});

test("holding on makes it go faster, and shines no light", () => {
  const time = (shining) => {
    const g = over({ shining });
    let long = 0;
    sleep(g, () => ((long += AT), assert.ok(!g.keeper.bed || !g.lit)));
    return long;
  };
  assert.ok(time(true) < time(false) - 2);
});

test("whatever could still harm a boat leaves, and nobody new comes", () => {
  const g = over({ night: 7 }), y = g.place.horizon + 50;
  const boat = { x: 60, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, sure: 0, tied: 1 };
  Object.assign(g, {
    monsters: [{ x: 90, y, t: 5, rise: 4, stay: 60, nextBubble: 99 }, { x: 70, y, t: 1, rise: 4, stay: 60, nextBubble: 99 }],
    pirates: [{ pirates: true, x: 30, y, a: 0, speed: 9, rocking: 0, age: 9, seen: -9, left: false, sunk: 0 }], nextMonster: 0, nextSirens: 0,
  });
  g.specials = [{ kind: "lightship", x: 60, y: y + 6, a: 0, rocking: 0, age: 9, sunk: 0, speed: 9, left: false }];
  g.boats = [boat];
  const before = g.pirates[0], up = [];
  const { whats } = sleep(g, () => {
    assert.equal(boat.sunk, 0);
    up.push(g.monsters.filter(isUp).length);
    if (g.keeper.bed) assert.ok(!g.sirens || g.sirens.gone);
  });
  assert.ok(whats.includes("bed"));
  assert.ok(up.every((n) => n < 2) && up.at(-1) === 0, "the one that was up goes under, and the other one never comes up");
  assert.ok(before.x < 30);
});

test("he's in bed when something comes up, and only the player sees it", () => {
  const g = over({ night: 1, met: [] }), seen = [];
  sleep(g, (_, happened) => {
    for (const { what, who } of happened) if (what === "sees") {
      seen.push(who);
      assert.ok(isHome(g) && !darkFor(g));
      afterIt(g); // What main.js does once it's been shown.
      assert.ok(darkFor(g) > 0 && bedOf(g).part === "asleep");
    }
  });
  assert.deepEqual(seen, ["monster"]);
  assert.equal(g.eve, "monster");
});

test("nobody is still being carried off by the current when the view moves on to something else", () => {
  const g = over({ night: 1, met: [] }), y = g.place.horizon + 50;
  g.drift = [{ who: "cook", x: 90, y, a: 0, t: 1, speed: 4, to: { x: 90, y }, up: 0 }];
  let seen = 0, last = 0;
  const { all } = sleep(g, (_, happened) => {
    for (const one of g.drift) last = Math.max(last, hereOf(one));
    if (happened.some(({ what }) => what === "sees")) seen++, assert.ok(g.drift.every((one) => hereOf(one) === 0)), afterIt(g);
  });
  assert.deepEqual([seen, last], [1, 1]);
  assert.deepEqual(all.find(({ what }) => what === "morning").adrift, ["cook"]);
});

test("he's still at his door when the kaiju is out there, and he leaves the light on", () => {
  const g = over({ night: 7, met: [...MEETS] });
  let seen = 0, morning = false;
  sleep(g, (_, happened) => {
    if (happened.some(({ what, who }) => what === "sees" && who === "kaiju")) {
      seen++;
      assert.ok(!isHome(g));
      assert.equal(isAt(g), "cottage");
    }
    if (g.dawn) morning = true, assert.equal(darkFor(g), 0);
  });
  assert.ok(seen === 1 && morning);
  assert.equal(g.keeper.awake, false, "that's only for one night");
});

test("somebody who has asked for less that moves sees him there already", () => {
  for (const [met, home] of [[[], true], [[...MEETS], false]]) {
    const g = over({ night: home ? 1 : 7, met });
    let steps = 0;
    for (let i = 0; i < 20 && !steps; i++) if (step(g, AT).some(({ what }) => what === "bed")) isThere(g), (steps = i + 1);
    const next = step(g, AT);
    assert.ok(next.some(({ what }) => what === "sees") && isHome(g) === home);
  }
});

test("nothing can be used once he's on his way to bed, and the music is quiet", () => {
  const g = over({ night: 3, has: { rescue: 1 } });
  g.tools.boat = 1;
  for (let i = 0; i < 200 && !g.keeper.bed; i++) step(g, AT);
  assert.ok(g.keeper.bed);
  for (const tool of Object.keys(g.tools)) assert.equal(useTool(g, tool), false, tool);
  assert.notEqual(sceneOf(g), "fight");
});
