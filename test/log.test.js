import test from "node:test";
import assert from "node:assert/strict";
import { COAT_NAMES, coatOf, COATS } from "../src/coats.js";
import { HATS } from "../src/keepsakes.js";
import { FEATS, giverOf } from "../src/feats.js";
import { cleanLog, hasCoat, hasPaint, newLog, note } from "../src/log.js";
import { FIRST_PAINT, PAINTS } from "../src/paint.js";
import { placeFor } from "../src/place.js";
import { newGame, startNight } from "../src/sea.js";

const place = placeFor(1280, 720, 1), game = (more = {}) => Object.assign(newGame(place, () => 0.5), more);
const docked = { what: "docked", net: 0, crews: 0, ferry: false, who: null, guests: [] }, morning = { what: "morning", brought: 0, waited: 0, of: 1 };

test("what happens is counted, for the run and for every run together", () => {
  const log = newLog(), one = game();
  note(log, one, { what: "began" });
  note(log, one, { what: "night" });
  assert.deepEqual(note(log, one, docked), ["boat"]);
  assert.deepEqual(note(log, one, docked), [], "a feat is done once");
  note(log, one, { ...docked, crews: 1 });
  note(log, one, { ...morning, of: 4, waited: 1 });
  assert.deepEqual({ runs: log.runs, boats: log.boats, sent: log.sent, sailors: log.sailors, nights: log.nights }, { runs: 1, boats: 4, sent: 4, sailors: 1, nights: 1 });
  note(log, one, { what: "began" });
  assert.equal(log.runs, 2);
  assert.equal(log.run.boats, 0);
  assert.equal(log.boats, 4);
});

test("a night with every boat in, by light alone and in the fog", () => {
  const done = (more, before = () => {}) => {
    const log = newLog(), one = game({ night: 8, ...more });
    startNight(one);
    note(log, one, { what: "night" });
    before(log, one);
    one.night++;
    return note(log, one, { ...morning, brought: 5, of: 5 });
  };
  for (const id of ["all", "light", "fog"]) assert.ok(done({}).includes(id), id);
  assert.ok(!done({}, (log, one) => note(log, one, { what: "used" })).includes("light"));
  assert.ok(!done({ tonight: { more: "pirates", none: "fog" } }).includes("fog"));
  const log = newLog();
  note(log, game(), { what: "night" });
  assert.ok(!note(log, game({ night: 2 }), { ...morning, brought: 1, of: 1 }).includes("all"), "one boat isn't all of them");
});

test("two pirate ships have to be wrecked in the same night", () => {
  const log = newLog(), one = game(), wreck = { what: "piratesWrecked", by: "rocks" };
  note(log, one, { what: "night" });
  assert.deepEqual(note(log, one, wreck), ["pirates"]);
  note(log, one, { what: "night" });
  assert.deepEqual(note(log, one, wreck), []);
  assert.deepEqual(note(log, one, { ...wreck, by: "monster" }), ["two", "eaten"]);
});

test("the dangers there were are remembered", () => {
  const log = newLog();
  note(log, game({ night: 3 }), { what: "night" });
  assert.deepEqual(log.met, ["monsters", "pirates"]);
});

test("every coat and paint can be had, and none before its feat", () => {
  const log = newLog();
  for (const [kind, all, has] of [["coat", COAT_NAMES, (id) => hasCoat(log, 0, id)], ["paint", Object.keys(PAINTS), (id) => hasPaint(log, id)]]) {
    assert.deepEqual(all.filter(has), [kind === "coat" ? "yellow" : FIRST_PAINT]);
  }
  assert.ok(hasCoat(log, 2, "pink") && !hasCoat(log, 2, "purple"));
  log.feats = Object.keys(FEATS);
  for (const id of Object.keys(PAINTS)) assert.ok(hasPaint(log, id), id);
  for (const id of COAT_NAMES) assert.ok(hasCoat(log, 5, id), id);
  for (const [id, { gives }] of Object.entries(FEATS)) for (const [kind, what] of Object.entries(gives ?? {})) {
    assert.ok({ coat: COATS, paint: PAINTS, hat: HATS }[kind][what], `${id} gives ${what}`);
    assert.equal(giverOf(kind, what), id);
  }
});

test("he wears what was picked, or the next coat in turn", () => {
  assert.equal(coatOf({ coat: null, homes: 0 }), "yellow");
  assert.equal(coatOf({ coat: null, homes: 7 }), "teal");
  assert.equal(coatOf({ coat: null, homes: 1 }, 1), "yellow");
  assert.equal(coatOf({ coat: "navy", homes: 3 }), "navy");
});

test("a log that was kept wrong is still a log", () => {
  assert.deepEqual(cleanLog(null), newLog());
  assert.deepEqual(cleanLog("no"), newLog());
  const log = cleanLog({ runs: -3, boats: 12, feats: ["boat", "boat", "gone", "toString"], met: "fog", paint: "plaid", coat: "constructor", run: 4 });
  assert.deepEqual({ runs: log.runs, boats: log.boats, feats: log.feats, met: log.met, paint: log.paint, coat: log.coat }, { runs: 0, boats: 12, feats: ["boat"], met: [], paint: FIRST_PAINT, coat: null });
  assert.deepEqual(cleanLog(JSON.parse(JSON.stringify(log))), log);
});
test("whoever has had an intro is kept, and only somebody there is one for", () => {
  assert.deepEqual(newLog().introduced, []);
  assert.deepEqual(cleanLog({ introduced: ["boat", "boat", "cook", "toString", "kraken", 3] }).introduced, ["boat", "cook"]);
  assert.deepEqual(cleanLog({ introduced: "boat" }).introduced, []);
  const log = cleanLog({ introduced: ["boat"] });
  note(log, newGame(placeFor(390, 750)), { what: "began" });
  assert.deepEqual(log.introduced, ["boat"], "a new run doesn't start over");
});
