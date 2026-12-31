import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { cardOf, EXPLAINS, isStillOut, MEETS, whoComes, whoIsNew } from "../src/meetwords.js";
import { PEOPLE } from "../src/people.js";
import { staged } from "../src/staged.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight, step, useTool } from "../src/sea.js";
import { setUp, usual } from "../src/trying.js";
import { NEW } from "../src/nightwords.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";

const place = placeFor(390, 750);
/** A night with nobody out there yet. */
function night() {
  const game = newGame(place, seeded(5));
  game.night = 4;
  startNight(game);
  return Object.assign(game, { boats: [], monsters: [], pirates: [], drift: [], sirens: null });
}
const at = (more) => ({ x: 90, y: place.horizon + 60, ...more }), who = (game, met = []) => whoIsNew(game, new Set(met))?.who;

test("somebody new gets an intro once, when all of them can be seen", () => {
  const game = night();
  assert.equal(whoIsNew(game, new Set()), null);
  game.boats = [at({ x: 4 })];
  assert.equal(who(game), undefined);
  game.boats[0].x = 20;
  assert.deepEqual(whoIsNew(game, new Set()), { who: "boat", at: game.boats[0] });
  assert.equal(who(game, ["boat"]), undefined);
  for (const gone of [{ sunk: 1 }, { docked: true }, { x: place.W - 3 }]) assert.equal(who({ ...game, boats: [at(gone)] }), undefined);
});
test("each of them is told from the others, and a boat with something of its own isn't a plain one", () => {
  const game = night(), rock = at({});
  assert.equal(who({ ...game, boats: [at({ load: "rope" })] }), "load");
  assert.equal(who({ ...game, boats: [at({ ferry: true })] }), "ferry");
  assert.equal(who({ ...game, boats: [at({ ferry: true, y: place.horizon + 10 })] }), undefined);
  assert.equal(who({ ...game, boats: [at({ fishing: true })] }), "fishing");
  assert.equal(who({ ...game, pirates: [at({})] }), "pirates");
  for (const [id, { boat }] of Object.entries(PEOPLE)) assert.equal(who({ ...game, [boat ? "boats" : "drift"]: [at({ who: id })] }), id);
  assert.equal(who({ ...game, drift: [at({ who: "cook" })] }), undefined);
  assert.equal(who({ ...game, sirens: { rock, t: 0, lit: 0, gone: 0, nextNote: 0 } }), undefined);
  assert.equal(who({ ...game, sirens: { rock, t: 9, lit: 0, gone: 0, nextNote: 0 } }), "sirens");
});
test("the player's own boats get theirs once they're out, and a powder keg isn't a boat", () => {
  const game = night(), own = (more) => who({ ...game, specials: [at(more)] });
  for (const kind of ["dynamite", "rescue", "decoy", "lightship"]) assert.equal(own({ kind }), kind);
  for (const none of [{ kind: "battleship" }, { kind: "dynamite", keg: true }, { kind: "decoy", takenBy: {} }]) assert.equal(own(none), undefined);
  // The lightship sails out in the evening, and there's enough to look at then.
  assert.equal(who({ ...game, dusk: 2, specials: [at({ kind: "lightship" })] }), undefined);
});
test("everybody can be seen on the test page, in a night of their own", () => {
  for (const [w, h] of Object.values(WINDOWS)) for (const id of MEETS) {
    const { game, at: one } = staged(id, placeFor(w, h), seeded(3)) ?? {};
    assert.ok(one, `${id} ${w}`);
    assert.ok(cardOf(id, game, one).says.length);
  }
});
test("a sea monster gets its intro while there are only bubbles, and not once it's a friend", () => {
  const game = night(), monster = (t) => ({ ...game, monsters: [at({ t, rise: 4, stay: 3 })] });
  assert.equal(who(monster(0.1)), undefined);
  assert.equal(who(monster(1)), "monster");
  for (const t of [3.5, 5, 9]) assert.equal(who(monster(t)), undefined);
  assert.equal(who({ ...monster(1), tamed: true }), undefined);
});
test("squid get theirs while they still only flash, deep down", () => {
  const game = night(), pack = (more) => ({ ...game, packs: [at({ t: 2, gone: 0, squid: [], ...more })] });
  assert.equal(who(pack({ t: 0.5 })), undefined);
  assert.equal(who(pack({})), "squid");
  assert.equal(who(pack({ gone: 0.3 })), undefined);
});
test("the whale gets hers once she's all the way up", () => {
  const game = night(), whale = (more) => ({ ...game, cachalot: at({ t: 5, gone: 0, ...more }) });
  assert.equal(who(whale({ t: 1 })), undefined);
  assert.equal(who(whale({})), "whale");
  assert.equal(who(whale({ gone: 0.3 })), undefined);
  // She doesn't come without squid, so her pictures aren't loaded then either.
  for (const squid of [0, 1]) {
    const next = newGame(place, seeded(1));
    setUp(next, { night: 4, dangers: { ...usual(4), squid, whale: 1 } });
    startNight(next);
    assert.equal(whoComes(next).includes("whale"), !!squid);
  }
});
test("while sirens sing no boat gets an intro, because it wouldn't follow the light", () => {
  const game = { ...night(), boats: [at({}), at({ fishing: true })], sirens: { rock: at({}), t: 9, lit: 0, gone: 0, nextNote: 0 } };
  assert.equal(who(game, ["sirens"]), undefined);
  assert.equal(who({ ...game, sirens: null }, ["sirens"]), "boat");
});
test("nobody gets in the way of the fight, of the win, or of the morning", () => {
  const game = { ...night(), boats: [at({})] };
  for (const part of ["comes", "swims"]) assert.equal(who({ ...game, kaiju: { part } }), undefined);
  const beaten = { ...game, kaiju: { part: "gone" }, restFrom: 60 };
  assert.deepEqual([60.5, 63, 66].map((clock) => who({ ...beaten, clock })), [undefined, undefined, "boat"]);
  for (const mode of ["dawn", "ashore", "over"]) assert.equal(who({ ...game, mode }), undefined);
});
test("on nights with everything, all of them turn up", () => {
  const met = new Set();
  for (const [w, h] of Object.values(WINDOWS)) for (let n = 0; n < 24 && met.size < MEETS.length; n++) {
    const game = newGame(placeFor(w, h), seeded(n + 1));
    const many = n % 2 ? 0 : 2; // One night with every danger, and then one with everybody who can move in.
    setUp(game, { night: 6, from: "night", puffins: !!many, has: n % 4 > 1 ? ["dynamite", "rescue", "decoy", "lightship"] : [], dangers: { ...usual(6), monsters: many, pirates: many, sirens: many, squid: many / 2, whale: 1, load: 1, ship: 1 }, people: many ? {} : Object.fromEntries(Object.keys(PEOPLE).map((id) => [id, "comes"])), ends: "never" });
    startNight(game);
    for (let i = 0; i < 60 * 30 && game.mode === "play"; i++) {
      if (game.tools.boat && i % 90 === 0) useTool(game, "boat");
      step(game, 1 / 30);
      const one = whoIsNew(game, met);
      if (one) met.add(one.who);
    }
  }
  assert.deepEqual([...met].sort(), [...MEETS].sort());
});
test("the name goes away with whoever it's over", () => {
  const boat = at({}), monster = at({ t: 1 }), rock = at({}), game = { ...night(), boats: [boat], monsters: [monster], sirens: { rock } };
  for (const one of [boat, monster, rock]) assert.ok(isStillOut(game, one));
  for (const gone of [{ sunk: 0.1 }, { docked: true }]) assert.ok(!isStillOut({ ...game, boats: [Object.assign(at({}), gone)] }, { ...boat, ...gone }));
  const pack = at({ t: 5, gone: 0 });
  assert.ok(isStillOut({ ...game, packs: [pack] }, pack) && !isStillOut({ ...game, packs: [Object.assign(pack, { gone: 0.1 })] }, pack));
  const cachalot = at({ t: 5, gone: 0 });
  assert.ok(isStillOut({ ...game, cachalot }, cachalot) && !isStillOut({ ...game, cachalot: null }, cachalot));
  assert.ok(!isStillOut({ ...game, monsters: [] }, monster) && !isStillOut({ ...game, sirens: null }, rock));
});
test("a card says what's true of the light there is", () => {
  const warning = Object.assign(night(), { lens: "warning" });
  for (const id of ["boat", "fishing", "monster", "squid", "whale", "pirates", "sirens"]) assert.notDeepEqual(cardOf(id, warning), cardOf(id), id);
  assert.deepEqual(cardOf("boat", night()), cardOf("boat"));
  assert.match(cardOf("sirens", Object.assign(night(), { has: { wax: 1 } })).says.join(" "), /can't hear/);
  assert.match(cardOf("load", null, { load: "rope" }).says[0], /: /);
  assert.notDeepEqual(cardOf("dynamite", Object.assign(night(), { has: { dynamite: 1, blast: 1 } })), cardOf("dynamite", night()));
  for (const id of MEETS) for (const line of [...cardOf(id).says, ...cardOf(id, warning).says]) assert.ok(line.length < 100 && !/[—·]/.test(line), line);
});
test("every picture that's named is there", () => {
  const read = (name) => readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8"), src = read("meet") + read("meetpeople") + read("meetboats"), sails = JSON.parse(/ SAILS = (.+);/.exec(read("pictures"))[1]), named = [...src.matchAll(/"(meet\/[a-z0-9-]+)"/g)].map(([, name]) => name);
  // The boat has one picture for each color of sail.
  const layered = [...src.matchAll(/layers\("([a-z-]+)"(, sail\(at\))?\)/g)].flatMap(([, name, colors]) => ["back", ...(colors ? sails.map((_, i) => `body${i}`) : ["body"]), "front"].map((part) => `meet/${name}-${part}`));
  assert.ok(named.length >= 14 && layered.length === 68, `${named.length} ${layered.length}`);
  for (const name of [...named, ...layered]) assert.ok(existsSync(new URL(`../${name}.webp`, import.meta.url)), name);
});
test("while a boat is about to hit something only a danger gets an intro, because its card says what to do", () => {
  const near = at({ warn: true }), game = { ...night(), boats: [near] };
  assert.equal(who(game), undefined);
  assert.equal(who({ ...game, boats: [{ ...near, warn: false }] }), "boat");
  assert.equal(who({ ...game, boats: [{ ...near, sunk: 1 }, at({})] }), "boat");
  assert.equal(who({ ...game, pirates: [at({})] }), "pirates");
  assert.equal(who({ ...game, monsters: [at({ t: 1, rise: 4, stay: 3 })] }), "monster");
});
test("nobody turns up whose pictures weren't loaded when the night started, over whole runs", () => {
  const seen = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    const how = person();
    let night = 0, coming;
    playRun({ size: WINDOWS.computer, seed, has: seed % 2 ? { decoy: 1, lightship: 1, rescue: 1 } : {}, play(game) {
      how(game);
      if (night !== game.night) [night, coming] = [game.night, whoComes(game)];
      const met = new Set(coming), one = whoIsNew(game, met);
      // An upgrade that came on a boat can be used the same night.
      if (one && !(one.who in game.has)) assert.fail(`${one.who} on night ${night}`);
      for (const who of coming) seen.add(who);
    } });
  }
  for (const who of ["boat", "monster", "pirates", "fishing", "load"]) assert.ok(seen.has(who), who);
});
test("what an evening leaves to an intro is something it would have said, and there's an intro for it", () => {
  for (const [id, who] of Object.entries(EXPLAINS)) {
    assert.ok(id in NEW || id === "lightship", id);
    assert.ok(MEETS.includes(who), who);
  }
});
