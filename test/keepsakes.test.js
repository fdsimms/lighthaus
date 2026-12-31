import assert from "node:assert/strict";
import { test } from "node:test";
import { goHome, shipIsIn } from "../src/home.js";
import { isAt } from "../src/island.js";
import { isPattern, KEEPSAKES, knownKeepsakes, leaveBehind, nothingLeft, offerKeepsakes, PATTERNS, wordsFor } from "../src/keepsakes.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { faceOf } from "../src/stare.js";
import { markSpot } from "../src/traces.js";
import { cleaned, HOMEWARD, setUp, SIGHTS } from "../src/trying.js";
import { seeded, WINDOWS } from "./player.js";

const game = (seed = 1) => newGame(placeFor(...WINDOWS["phone upright"]), seeded(seed));

test("he picks from three, which are never there already, and one is another way to paint the lighthouse", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = game(seed);
    g.keepsakes = nothingLeft();
    // Every time he sails home, until there's nothing left to bring.
    for (let home = 0; home < Object.keys(KEEPSAKES).length; home++) {
      const three = offerKeepsakes(g);
      assert.equal(new Set(three).size, 3);
      assert.ok(three.every((id) => !g.keepsakes.things.includes(id) && id !== g.keepsakes.pattern && id !== "bands" && wordsFor(id).name && wordsFor(id).says));
      assert.ok(three.some(isPattern));
      const thing = three.find((id) => !isPattern(id));
      assert.ok(thing && leaveBehind(g, thing) && !leaveBehind(g, thing));
      if (home === 2) assert.ok(leaveBehind(g, three.find(isPattern)));
    }
    assert.deepEqual([...g.keepsakes.things].sort(), Object.keys(KEEPSAKES).sort());
    assert.equal(offerKeepsakes(g).length, 3);
  }
});

test("a new way to paint the lighthouse takes the place of the one before", () => {
  const g = game();
  g.keepsakes = nothingLeft();
  for (const id of ["spiral", "checks"]) assert.ok(leaveBehind(g, id)), assert.equal(g.keepsakes.pattern, id);
  assert.ok(!leaveBehind(g, "a parrot"));
  assert.deepEqual(g.keepsakes, { things: [], pattern: "checks", hat: false });
});

test("only what there is comes back from what was kept", () => {
  assert.deepEqual(knownKeepsakes(undefined), nothingLeft());
  assert.deepEqual(knownKeepsakes({ things: ["whale", "a parrot", "whale"], pattern: "plaid", hat: 1 }), { things: ["whale"], pattern: "bands", hat: false });
  const kept = { things: Object.keys(KEEPSAKES), pattern: "tentacle", hat: true };
  assert.deepEqual(knownKeepsakes(JSON.parse(JSON.stringify(kept))), kept);
});

test("a run in the game has none of it, and it changes nothing about a night", () => {
  assert.equal(game().keepsakes, null);
  const play = (keepsakes) => {
    const g = game(5);
    setUp(g, { night: 6, keepsakes });
    startNight(g);
    for (let i = 0; i < 1800; i++) step(g, 1 / 30);
    return JSON.stringify({ ...g, keepsakes: null });
  };
  assert.equal(play(nothingLeft()), play({ things: Object.keys(KEEPSAKES), pattern: "spiral", hat: true }));
});

test("on the test page he's at the dock with his ship in, and can sail home right away", () => {
  const g = game(), kept = { things: ["whale"], pattern: "diamonds", hat: true };
  setUp(g, { ...HOMEWARD, keepsakes: kept });
  assert.deepEqual(g.keepsakes, kept);
  assert.ok(shipIsIn(g) && isAt(g) === "dock" && goHome(g));
  const happened = [];
  for (let i = 0; i < 600 && g.mode !== "over"; i++) happened.push(...step(g, 1 / 30));
  assert.equal(happened.find(({ what }) => what === "home").nights, HOMEWARD.night);
  assert.deepEqual(g.keepsakes, kept);
  // Both ways to look at the island are nights that there are.
  for (const sight of Object.values(SIGHTS)) assert.equal(cleaned(sight).night, sight.night);
  // Nobody's intro stops a night that's only for looking.
  assert.equal(cleaned({ intros: true, ...SIGHTS.night }).intros, false);
});

test("in the knit hat too, his eyes have a whole picture under what's different", () => {
  for (const hat of [false, true]) for (const face of ["head", "face1", "face2", "eyes1", "eyes2", "eyes3"]) {
    const names = faceOf(face, { homes: 0, coat: null, keepsakes: { hat } }).map(({ name }) => name), knit = hat ? "knit-" : "";
    assert.deepEqual(names, [...(/eyes[23]/.test(face) ? [`face/${knit}eyes1`] : []), `face/${knit}${face}`]);
  }
});

test("chalk marks never go past where something else is on the rock, and never over each other", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    const place = placeFor(...size), first = markSpot(place, 0), until = first.x + 22;
    // Without anything there they're all in one row.
    assert.deepEqual([1, 5].map((five) => markSpot(place, five)), [1, 5].map((five) => ({ x: first.x + five * 12, y: first.y })), name);
    const spots = [0, 1, 2, 3].map((five) => markSpot(place, five, until));
    assert.deepEqual(spots[0], first);
    assert.equal(new Set(spots.map(({ x, y }) => `${x},${y}`)).size, spots.length);
    for (const { x, y } of spots) assert.ok(x + 8 <= until && y > place.top + 3, `${name} ${x},${y}`);
  }
});
