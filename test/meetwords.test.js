import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { SEEN } from "../src/debuts.js";
import { cardOf, comesWhen, EXPLAINS, isStillOut, MEETS, whereIs } from "../src/meetwords.js";
import { PEOPLE } from "../src/people.js";
import { staged } from "../src/staged.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight } from "../src/sea.js";
import { NEW } from "../src/nightwords.js";
import { seeded, WINDOWS } from "./player.js";

const place = placeFor(390, 750);
/** A night with nobody out there yet. */
function night() {
  const game = newGame(place, seeded(5));
  game.night = 4;
  startNight(game);
  return Object.assign(game, { boats: [], monsters: [], pirates: [], drift: [], sirens: null });
}
const at = (more) => ({ x: 90, y: place.horizon + 60, ...more }), who = (game) => MEETS.filter((id) => whereIs(game, id));

test("somebody can be shown once all of them can be seen", () => {
  const game = night();
  assert.deepEqual(who(game), []);
  game.boats = [at({ x: 4 })];
  assert.deepEqual(who(game), []);
  game.boats[0].x = 20;
  assert.equal(whereIs(game, "boat"), game.boats[0]);
  for (const gone of [{ sunk: 1 }, { docked: true }, { x: place.W - 3 }]) assert.deepEqual(who({ ...game, boats: [at(gone)] }), []);
});
test("each of them is told from the others, and a boat with something of its own isn't a plain one", () => {
  const game = night(), rock = at({});
  assert.deepEqual(who({ ...game, boats: [at({ load: "rope" })] }), ["load"]);
  assert.deepEqual(who({ ...game, boats: [at({ ferry: true })] }), ["ferry"]);
  assert.deepEqual(who({ ...game, boats: [at({ ferry: true, y: place.horizon + 10 })] }), []);
  assert.deepEqual(who({ ...game, boats: [at({ fishing: true })] }), ["fishing"]);
  assert.deepEqual(who({ ...game, pirates: [at({})] }), ["pirates"]);
  for (const [id, { boat }] of Object.entries(PEOPLE)) assert.deepEqual(who({ ...game, [boat ? "boats" : "drift"]: [at({ who: id })] }), [id]);
  assert.deepEqual(who({ ...game, drift: [at({ who: "cook" })] }), []);
  assert.deepEqual(who({ ...game, sirens: { rock, t: 0, lit: 0, gone: 0, nextNote: 0 } }), []);
  assert.deepEqual(who({ ...game, sirens: { rock, t: 9, lit: 0, gone: 0, nextNote: 0 } }), ["sirens"]);
});
test("a powder keg isn't a boat of the player's own", () => {
  const game = night(), own = (more) => who({ ...game, specials: [at(more)] });
  for (const kind of ["dynamite", "rescue", "decoy", "lightship"]) assert.deepEqual(own({ kind }), [kind]);
  for (const none of [{ kind: "battleship" }, { kind: "dynamite", keg: true }, { kind: "decoy", takenBy: {} }]) assert.deepEqual(own(none), []);
});
test("everybody can be seen on the test page, in a night of their own", () => {
  for (const [w, h] of Object.values(WINDOWS)) for (const id of MEETS) {
    const { game, at: one } = staged(id, placeFor(w, h), seeded(3)) ?? {};
    assert.ok(one, `${id} ${w}`);
    assert.ok(cardOf(id, game, one).says.length);
  }
});
test("a sea monster is shown by itself while there are only bubbles, and squid while they still only flash", () => {
  const game = night(), monster = (t) => ({ ...game, monsters: [at({ t, rise: 4, stay: 3 })] }), pack = (more) => ({ ...game, packs: [at({ t: 2, gone: 0, squid: [], ...more })] });
  assert.deepEqual([0.1, 1, 3.5, 5, 9].map((t) => who(monster(t)).length), [0, 1, 0, 0, 0]);
  assert.deepEqual(who({ ...monster(1), tamed: true }), []);
  assert.deepEqual([{ t: 0.5 }, {}, { gone: 0.3 }].map((more) => who(pack(more)).length), [0, 1, 0]);
});
test("the whale is shown once she's all the way up, and the puffins once they're over a place", () => {
  const game = night(), whale = (more) => who({ ...game, cachalot: at({ t: 5, gone: 0, ...more }) }), flock = (more) => who({ ...game, flock: at({ over: {}, near: 1, ...more }) });
  assert.deepEqual([{ t: 1 }, {}, { gone: 0.3 }].map((more) => whale(more)), [[], ["whale"], []]);
  assert.deepEqual([{ over: null }, {}, { near: 0.2 }].map((more) => flock(more)), [[], ["puffins"], []]);
});
test("while sirens sing no boat is shown, because it wouldn't follow the light", () => {
  const game = { ...night(), boats: [at({}), at({ fishing: true })], sirens: { rock: at({}), t: 9, lit: 0, gone: 0, nextNote: 0 } };
  assert.deepEqual(who(game), ["sirens"]);
  assert.deepEqual(who({ ...game, sirens: null }).sort(), ["boat", "fishing"]);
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
test("whoever is seen the night before says when they come, on a card that still fits", () => {
  for (const [who, night] of [["monster", 1], ["pirates", 2], ["sirens", 5]]) assert.match(comesWhen(who, night), /tomorrow night\.$/);
  // Later in a run it may be the danger that stays away.
  for (const who of SEEN) assert.match(comesWhen(who, 6), /can come from tomorrow night on/);
  assert.match(comesWhen("ferry", 6), /night 8/);
  for (const who of [...SEEN, "ferry"]) for (const night of [1, 6]) assert.ok(comesWhen(who, night).length < 60 && !/[—·]/.test(comesWhen(who, night)));
});
test("what an evening leaves to an intro is something it would have said, and there's an intro for it", () => {
  for (const [id, who] of Object.entries(EXPLAINS)) {
    assert.ok(id in NEW || id === "lightship", id);
    assert.ok(MEETS.includes(who), who);
  }
});
