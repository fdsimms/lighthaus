import assert from "node:assert/strict";
import { test } from "node:test";
import { goHome, shipIsIn } from "../src/home.js";
import { isAt } from "../src/island.js";
import { ALL_KEEPSAKES, isPattern, KEEPSAKES, knownKeepsakes, leaveBehind, nothingLeft, offerKeepsakes, PATTERNS, wasLeft, wordsFor } from "../src/keepsakes.js";
import { cleanLog, hasHat, keepsakesIn, newLog, note } from "../src/log.js";
import { placeFor } from "../src/place.js";
import { makeSaves } from "../src/saves.js";
import { newGame, startNight, step } from "../src/sea.js";
import { faceOf } from "../src/stare.js";
import { markSpot } from "../src/traces.js";
import { cleaned, HOMEWARD, setUp, SIGHTS } from "../src/trying.js";
import { seeded, WINDOWS } from "./player.js";

const game = (seed = 1) => newGame(placeFor(...WINDOWS["phone upright"]), seeded(seed));

test("he picks from three things that aren't there yet, one of them another way to paint the lighthouse, until everything is there", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = game(seed), order = seeded(seed + 100);
    g.keepsakes = nothingLeft();
    for (let home = 0; home < ALL_KEEPSAKES.length; home++) {
      const offer = offerKeepsakes(g), looks = offer.filter(isPattern).length, left = ALL_KEEPSAKES.length - home;
      assert.equal(new Set(offer).size, Math.min(3, left));
      assert.ok(offer.every((id) => ALL_KEEPSAKES.includes(id) && !wasLeft(g.keepsakes, id) && wordsFor(id).name && wordsFor(id).says));
      if (left > 3) assert.ok(looks > 0 || g.keepsakes.painted.length === Object.keys(PATTERNS).length - 1);
      assert.ok(looks < 2 || Object.keys(KEEPSAKES).length - g.keepsakes.things.length < 2);
      const id = offer[Math.floor(order() * offer.length)];
      assert.ok(leaveBehind(g, id) && !leaveBehind(g, id) && wasLeft(g.keepsakes, id));
    }
    // Then he just sails home.
    assert.deepEqual(offerKeepsakes(g), []);
  }
});

test("the lighthouse is painted the new way right away, and the ways from before can be picked again", () => {
  const g = game();
  g.keepsakes = nothingLeft();
  for (const id of ["spiral", "checks"]) assert.ok(leaveBehind(g, id)), assert.equal(g.keepsakes.pattern, id);
  assert.ok(!leaveBehind(g, "a parrot") && !leaveBehind(g, "bands") && !leaveBehind(g, "toString"));
  assert.deepEqual(g.keepsakes, { things: [], painted: ["spiral", "checks"], pattern: "checks", hat: false });
  const log = newLog(), shown = (pattern) => keepsakesIn(Object.assign(log, { pattern }), g.keepsakes).pattern;
  assert.deepEqual(["bands", "spiral", "checks", "tentacle"].map(shown), ["bands", "spiral", "checks", "bands"]);
});

test("the knit hat comes from making friends with the sea monster, and he only has it on when it's picked", () => {
  const log = newLog(), hasItOn = () => keepsakesIn(log, nothingLeft()).hat;
  assert.ok(!hasItOn());
  log.hat = "knit";
  assert.ok(!hasHat(log, "knit") && !hasItOn());
  note(log, game(), { what: "dock", tamed: true });
  assert.ok(hasHat(log, "knit") && hasItOn());
  assert.equal(cleanLog(JSON.parse(JSON.stringify(log))).hat, "knit");
  log.hat = null;
  assert.ok(!hasItOn());
});

test("what was left lasts from one run to the next, and is gone when everything is erased", () => {
  const all = new Map(), was = globalThis.localStorage;
  globalThis.localStorage = { getItem: (key) => all.get(key) ?? null, setItem: (key, value) => all.set(key, String(value)), removeItem: (key) => all.delete(key) };
  try {
    const saves = makeSaves({});
    assert.deepEqual(saves.kept().keepsakes, nothingLeft());
    const g = newGame(placeFor(...WINDOWS["phone upright"]), seeded(1), { keepsakes: keepsakesIn(newLog(), saves.kept().keepsakes) });
    leaveBehind(g, "whale"), leaveBehind(g, "spiral");
    // Not before he's on his way.
    assert.deepEqual(saves.kept().keepsakes, nothingLeft());
    saves.keep({ ...saves.kept(), keepsakes: { things: g.keepsakes.things, painted: g.keepsakes.painted } });
    assert.deepEqual(makeSaves({}).kept().keepsakes, { things: ["whale"], painted: ["spiral"], pattern: "bands", hat: false });
    assert.equal(makeSaves({ kind: "ice-" }).kept().keepsakes, null);
    saves.erase();
    assert.deepEqual(saves.kept().keepsakes, nothingLeft());
  } finally {
    globalThis.localStorage = was;
  }
});

test("a game doesn't share what was left with what's kept, or something that he didn't sail home after would stay", () => {
  const kept = nothingLeft(), g = newGame(placeFor(...WINDOWS["phone upright"]), seeded(1), { keepsakes: keepsakesIn(newLog(), kept) });
  leaveBehind(g, "whale"), leaveBehind(g, "spiral");
  assert.deepEqual(kept, nothingLeft());
});

test("only what there is comes back from what was kept", () => {
  assert.deepEqual(knownKeepsakes(undefined), nothingLeft());
  assert.deepEqual(knownKeepsakes({ things: ["whale", "a parrot", "whale"], painted: ["bands", "plaid", "checks"], pattern: "plaid", hat: 1 }), { things: ["whale"], painted: ["checks"], pattern: "bands", hat: false });
  const kept = { things: Object.keys(KEEPSAKES), painted: ["spiral", "tentacle"], pattern: "tentacle", hat: true };
  assert.deepEqual(knownKeepsakes(JSON.parse(JSON.stringify(kept))), kept);
});

test("it changes nothing about a night", () => {
  const play = (keepsakes) => {
    const g = game(5);
    setUp(g, { night: 6, keepsakes });
    startNight(g);
    for (let i = 0; i < 1800; i++) step(g, 1 / 30);
    return JSON.stringify({ ...g, keepsakes: null });
  };
  assert.equal(play(nothingLeft()), play({ things: Object.keys(KEEPSAKES), painted: ["spiral"], pattern: "spiral", hat: true }));
});

test("on the test page he's at the dock with his ship in, and can sail home right away", () => {
  const g = game(), kept = { things: ["whale"], painted: ["diamonds"], pattern: "diamonds", hat: true };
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
