import assert from "node:assert/strict";
import { test } from "node:test";
import { hereOf } from "../src/comings.js";
import { debutOf, eveOf, isAdrift, knownEve, sailsIn, SEEN, waits } from "../src/debuts.js";
import { FOES, MEETS } from "../src/meetwords.js";
import { PEOPLE } from "../src/people.js";
import { placeFor } from "../src/place.js";
import { atSea, DUSK, isUp, newGame, onRocks, singing, startNight, step } from "../src/sea.js";
import { setUp } from "../src/trying.js";
import { person, playRun, seeded, WINDOWS } from "./player.js";

const game = (more = {}) => ({ met: [], night: 1, has: {}, eased: {}, people: [], tonight: null, eve: null, fights: true, ...more }), but = (...who) => MEETS.filter((id) => !who.includes(id));
/** A whole run by somebody who meets everybody for the first time, the way main.js keeps count. `each` is called at every step. */
function firstRun(seed, size = WINDOWS.computer, { met = [], each = () => {}, how = person(), ...more } = {}) {
  const nights = [];
  let night = 0, last = null;
  const end = playRun({ size, seed, ...more, watch: (g) => (g.met = [...met]), play(g) {
    if (g.night !== night) {
      nights.push((last = { night: (night = g.night), start: g.debut, end: null }));
      if (g.debut) g.met.push(g.debut), met.push(g.debut);
    }
    if (g.keeper.bed && g.eve && !last.end) met.push((last.end = g.eve));
    each(g, last);
    if (!g.keeper.bed) how(g);
  } });
  return { nights, met, end };
}

test("in a first run there's one new thing a night, and a danger is seen the night before it comes", () => {
  const order = [];
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 4; seed++) {
    const { nights, met } = firstRun(seed, size);
    assert.equal(new Set(met).size, met.length, "nobody gets one twice");
    // A danger only starts a night when nobody could show it before.
    for (const { night, start } of nights) assert.ok(!SEEN.includes(start), `${start} on night ${night}`);
    assert.deepEqual(nights[0], { night: 1, start: "boat", end: nights.length > 1 || nights[0].end ? "monster" : null });
    if (nights[1]?.end) assert.deepEqual([nights[1].start, nights[1].end], [null, "pirates"]);
    for (const { night, end } of nights) if (end === "sirens") assert.ok(night >= 5);
    order.push(...nights.filter(({ end }) => end).map(({ night, end }) => `${night} ${end}`));
  }
  for (const one of ["5 sirens", "6 ferry", "7 kaiju"]) assert.ok(order.includes(one), `${one} in ${[...new Set(order)]}`);
});

test("nothing that nobody has met comes on a night when something else is new", () => {
  for (let seed = 1; seed <= 8; seed++) {
    const known = new Set();
    firstRun(seed, WINDOWS.computer, { each(g, { start, end }) {
      for (const who of [start, end]) if (who) known.add(who);
      for (const b of g.boats) if (atSea(b) && b.x > 6) {
        const who = b.who ?? (b.ferry ? "ferry" : b.load && b.load !== "food" ? "load" : b.fishing ? "fishing" : "boat");
        assert.ok(known.has(who), `${who} on night ${g.night}`);
      }
      for (const one of g.drift) assert.ok(known.has(one.who), `${one.who} on night ${g.night}`);
      if (g.monsters.some(isUp)) assert.ok(known.has("monster"));
      if (g.pirates.length) assert.ok(known.has("pirates"));
      if (singing(g)) assert.ok(known.has("sirens"));
    } });
  }
});

test("nights are what they always were for somebody who has met everybody, and for one who wants no intros", () => {
  const night = (met, night, seed) => {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(seed));
    Object.assign(g, { met, night });
    startNight(g, DUSK);
    const { rocks, due, duePirates, dueGuests, load, fish, boats, drift, debut, quiet } = g;
    return { rocks, due, duePirates, dueGuests, load, fish, boats, drift, debut, quiet };
  };
  for (let n = 1; n <= 8; n++) for (let seed = 1; seed <= 5; seed++) assert.deepEqual(night([...MEETS, ...FOES], n, seed), night(null, n, seed));
});

test("one of the player's own goes before whoever could move in, and what was seen last night is enough for tonight", () => {
  assert.equal(debutOf(game()), "boat");
  assert.equal(debutOf(game({ met: null })), null);
  assert.equal(debutOf(game({ icy: true })), null);
  assert.equal(debutOf(game({ night: 8, met: but("rescue"), has: { rescue: 1 } })), null, "the kaiju is enough for a night");
  const night = game({ night: 5, met: but("rescue", "cook", "load", "fishing"), has: { rescue: 1 } });
  assert.equal(debutOf(night, { guest: "cook" }), "rescue");
  assert.equal(debutOf({ ...night, has: {} }, { guest: "cook" }), "cook");
  assert.equal(debutOf({ ...night, has: {} }), "load");
  assert.equal(debutOf({ ...night, has: {} }, { load: false }), "fishing");
  assert.equal(debutOf({ ...night, has: {}, night: 2 }), null);
  assert.equal(debutOf({ ...night, has: {}, eve: "pirates" }, { guest: "cook" }), null);
  // Your own boats are already waiting at the dock.
  assert.equal(debutOf({ ...night, eve: "pirates" }, { guest: "cook" }), "rescue");
  assert.ok(waits(night, "cook", "rescue") && !waits(night, "rescue", "rescue") && !waits(night, "boat", "rescue") && !waits(game({ met: null }), "cook", null));
});

test("a danger that nobody saw the night before gets its intro as its own night starts", () => {
  assert.equal(debutOf(game({ night: 3, met: but("pirates") })), "pirates");
  assert.equal(debutOf(game({ night: 3, met: but("monster", "pirates") })), "monster");
  assert.equal(debutOf(game({ night: 3, met: but("monster"), tamed: true })), null);
});

test("what's out there at the end of a night is what comes tomorrow", () => {
  assert.deepEqual([1, 2, 3, 5].map((night) => eveOf(game({ night }))), ["monster", "monster", "monster", "monster"]);
  assert.deepEqual([1, 2, 3, 5].map((night) => eveOf(game({ night, met: ["monster"] }))), [null, "pirates", "pirates", "pirates"]);
  assert.deepEqual([4, 5, 6].map((night) => eveOf(game({ night, met: ["monster", "pirates"] }))), [null, "sirens", "sirens"]);
  assert.deepEqual([5, 6, 7, 8].map((night) => eveOf(game({ night, met: ["monster", "pirates", "sirens"] }))), [null, "ferry", "kaiju", null]);
  assert.equal(eveOf(game({ night: 7, met: [] })), "kaiju");
  for (const nobody of [{ met: null }, { icy: true }, { met: [...MEETS, ...FOES], night: 7 }]) assert.equal(eveOf(game(nobody)), null);
});

test("tonight's new one is there before anybody else, in open water, and has sailed in", () => {
  for (const [w, h] of Object.values(WINDOWS)) for (const who of ["boat", "fishing", "load", ...Object.keys(PEOPLE)]) for (let seed = 1; seed <= 6; seed++) {
    const g = newGame(placeFor(w, h), seeded(seed));
    Object.assign(g, { night: 5, met: but(who), visitor: who in PEOPLE ? who : null });
    startNight(g, DUSK);
    assert.equal(g.debut, who);
    const [one] = isAdrift(who) ? g.drift : g.boats, { x } = one;
    assert.deepEqual([g.boats.length, g.drift.length], isAdrift(who) ? [0, 1] : [1, 0]);
    assert.ok(x < 0 || one.y < g.place.horizon + 7, "it comes from outside the window, or from far away");
    let last = x;
    let here = hereOf(one);
    while (g.dusk) {
      step(g, 1 / 30);
      assert.ok(Math.abs(hereOf(one) - here) < 0.1, "it comes into sight gently");
      here = hereOf(one);
      assert.ok(Math.abs(one.x - last) < 3, "it never jumps");
      last = one.x;
    }
    assert.ok(one.x > 8 && one.x < 105 + g.place.shift && one.y > g.place.horizon + 7, `${who} ${one.x} ${one.y}`);
    assert.ok(!onRocks(g, one.x, one.y, 4) && !one.goes);
    assert.equal(here, 1);
    if (who === "load") assert.equal(one.load, g.load.id);
    if (who === "fishing") assert.ok(one.fishing && g.fish);
    for (const other of g.due) assert.ok(other > 0);
    // Nothing happens to it right away.
    for (let i = 0; i < 90; i++) step(g, 1 / 30);
    assert.ok(!one.sunk, `${who} ${w} ${seed}`);
  }
});

test("a new boat is one of the night's boats, and somebody who can move in is one more", () => {
  const boats = (night, met, more = {}) => {
    const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(3)), { night, met, ...more });
    startNight(g, DUSK);
    return g.boats.length + g.due.length;
  };
  for (const who of ["boat", "fishing"]) assert.equal(boats(5, but(who)), boats(5, null));
  assert.equal(boats(5, but("cook"), { visitor: "cook" }), boats(5, null) + 1);
});

test("whoever has to wait for a night of their own comes on the next one", () => {
  const g = Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(3)), { night: 4, met: but("rescue", "cook"), has: { rescue: 1 }, visitor: "cook" });
  startNight(g);
  assert.deepEqual([g.debut, g.dueGuests, g.quiet], ["rescue", [], 2]);
});

test("on the test page, whoever is picked comes, and one of them is new when intros are asked for", () => {
  for (const who of [["cook"], ["balloonist"], ["cook", "carpenter"]]) {
    const g = newGame(placeFor(...WINDOWS.computer), seeded(3));
    setUp(g, { night: 6, from: "night", dangers: { monsters: 0, pirates: 0, sirens: 0, squid: 0 }, people: Object.fromEntries(who.map((id) => [id, "comes"])) });
    g.met = but(...who);
    startNight(g);
    assert.ok(who.includes(g.debut), `${g.debut}`);
    for (const one of who) assert.ok(one === g.debut || g.dueGuests.some((due) => due.who === one), one);
  }
});

test("the squid are new before the whale that eats them, and the puffins are once he has fed them", () => {
  const set = (more) => ({ ...Object.fromEntries(["monsters", "pirates", "sirens"].map((id) => [id, 0])), ...more }), all = (...who) => but("squid", "whale", "puffins", ...who).concat(who);
  const g = (met, more, eased = {}) => debutOf(game({ night: 4, met, tonight: { set: set(more) }, eased }), { fish: false, load: false });
  assert.equal(g(all(), { squid: 1, whale: 1 }), "squid");
  assert.equal(g(all("squid"), { squid: 1, whale: 1 }, { puffins: 1 }), "whale");
  // She doesn't come without squid.
  assert.equal(g(all("squid"), { squid: 0, whale: 1 }), null);
  assert.equal(g(all("squid"), { squid: 0, whale: 1 }, { puffins: 1 }), "puffins");
  assert.equal(g(all("squid", "whale", "puffins"), { squid: 1, whale: 1 }, { puffins: 1 }), null);
  for (const who of ["squid", "whale", "puffins"]) assert.ok(!sailsIn(who));
});

test("only who can have been out there is kept with a run", () => {
  for (const who of [...SEEN, "ferry", "kaiju"]) assert.equal(knownEve(who), who);
  for (const who of [null, undefined, "boat", "squid", "toString", 3]) assert.equal(knownEve(who), null);
  assert.ok(sailsIn("boat") && sailsIn("cook") && !sailsIn("rescue") && !sailsIn("lightship"));
});
