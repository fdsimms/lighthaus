import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { eveningOf, welcomeOf } from "../src/eveningwords.js";
import { PEOPLE } from "../src/people.js";
import { placeFor, shore } from "../src/place.js";
import { newGame, startNight, step } from "../src/sea.js";
import { cleanVillage, loseFrom, takeUpVillage, villageOf, canFetch, canSend, comeHome, countMissing, dangersOf, everybody, isDone, leakIn, newMorning, NIGHTS, pickFind, POT, send, startVillage, talk, WANTS, whoCame } from "../src/village.js";
import { aboardWords, AT_NIGHT, findWords, foundWords, goneWords, inWords, morningWords, nightWords, sankWords, talkWords } from "../src/villagewords.js";
import { playVillage, seeded, villager, WINDOWS } from "./player.js";

const THREE = ["cook", "carpenter", "pirate"];
/** A village on some night, with these people home and these missing. */
function village(night, people, gone = [], rest = {}) {
  const game = newGame(placeFor(390, 844, 3), seeded(1), { fights: false });
  startVillage(game);
  Object.assign(game, { night, people: [...people] });
  Object.assign(game.village, { missing: gone.map((who) => ({ who, since: night - 1, back: null })), ...rest });
  newMorning(game);
  return game;
}
const groups = (list) => list.reduce((all, one) => [...all, ...all.map((group) => [...group, one])], [[]]);

test("five nights always end, and the cook always gets in on the first", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const seed of [1, 2]) {
    const mornings = [], game = playVillage({ size, seed, watch: (one, happened) => { if (happened.some(({ what }) => what === "morning")) mornings.push([...one.people]); } });
    assert.ok(isDone(game), name);
    assert.ok(mornings[0].includes("cook"), `${name}: the cook isn't there`);
    const all = everybody(game).map(({ who }) => who);
    assert.equal(new Set(game.people).size, game.people.length, "somebody is there twice");
    assert.ok(all.every((who) => game.people.includes(who) !== game.village.missing.some((one) => one.who === who)), "somebody is home and missing");
    for (const { who } of game.village.trips) assert.ok(all.includes(who), `${who} is gone without being missing`);
  }
});

test("on the first night the cook always hits a rock when nobody leads him, and then the sea brings him to the beach", () => {
  for (const [name, size] of [...Object.entries(WINDOWS), ["small phone", [320, 568, 2]]]) for (let seed = 1; seed <= 40; seed++) for (const dusk of [0, 5]) {
    const game = newGame(placeFor(...size), seeded(seed), { fights: false }), at = {}, on = `${name}, ${seed}`;
    startVillage(game);
    game.tonight = { set: dangersOf(game) };
    startNight(game, dusk);
    for (let t = 0; t < 90 && game.mode === "play"; t += 1 / 30) for (const { what } of step(game, 1 / 30)) at[what] ??= game.clock;
    assert.ok(at.wrecked > 7.5 && at.wrecked < 13, `${on}: ${at.wrecked}`);
    const [{ x, y }] = game.drift, { dock } = game.place;
    assert.ok(y > dock.y + 4 && Math.abs(x - shore(game.place, y)) < 12, `${on}: not on the beach`);
    assert.ok(at.washedUp > at.wrecked && at.washedUp < at.wrecked + 20, `${on}: ${at.wrecked}, ${at.washedUp}`);
    assert.deepEqual([game.mode, game.people, game.village.washed, game.village.missing], ["ashore", ["cook"], true, []], on);
  }
});

test("leading the cook around the rock gets him in on his own boat", () => {
  for (const [name, size] of Object.entries(WINDOWS)) {
    let fetched = 0;
    for (let seed = 1; seed <= 20; seed++) fetched += playVillage({ size, seed, nights: 1 }).village.fetched.includes("cook");
    assert.ok(fetched >= 16, `${name}: ${fetched} of 20`);
  }
});

test("somebody who was sent brings in who they were sent for", () => {
  let fetched = 0;
  for (let seed = 1; seed <= 6; seed++) fetched += playVillage({ size: WINDOWS.computer, seed, nights: 2 }).village.fetched.includes("carpenter");
  assert.ok(fetched >= 3, `only ${fetched} of 6`);
});

test("leading the rowboats out and back gets in more people than leaving them where they are", () => {
  const fetched = (minds) => [1, 2, 3, 4, 5, 6].reduce((all, seed) => all + playVillage({ size: WINDOWS["phone sideways"], seed, play: villager({ minds }) }).village.fetched.length, 0);
  assert.ok(fetched(true) > fetched(false) * 1.2);
});

test("nobody has to go, and only somebody who's there can be sent", () => {
  const game = village(3, ["cook", "carpenter"]);
  assert.deepEqual(send(game, []), []);
  assert.deepEqual(send(game, ["pirate"]), []);
  // There's one person out there, so there's one boat.
  assert.deepEqual(send(game, ["cook", "carpenter"]), ["cook"]);
  assert.equal(canSend(village(1, [])), false);
  assert.equal(canSend(village(4, [])), false);
  assert.equal(canSend(village(NIGHTS + 1, ["cook"])), false);
  const last = village(5, THREE);
  assert.deepEqual(last.village.targets, ["balloonist", "singer"]);
  assert.equal(send(last, THREE).length, 2);
});

test("the first one who goes missing comes back, and no later one does", () => {
  const game = village(3, ["cook", "carpenter"]);
  send(game, ["cook"]);
  game.people = ["carpenter"];
  assert.deepEqual(countMissing(game), ["cook"]);
  Object.assign(game, { night: 4 });
  newMorning(game);
  assert.deepEqual(game.people, ["carpenter"]);
  assert.deepEqual(game.village.day.finds, [{ what: "hat", who: "cook" }]);
  pickFind(game, 0);
  assert.deepEqual(game.village.left, ["cook"]);
  send(game, ["carpenter"]);
  game.people = [];
  countMissing(game);
  Object.assign(game, { night: 5 });
  newMorning(game);
  assert.deepEqual([game.people, game.village.day.back, game.village.left, game.village.returned], [["cook"], ["cook"], [], "cook"]);
  Object.assign(game, { night: 6 });
  newMorning(game);
  assert.deepEqual(everybody(game), [{ who: "cook", here: true }, { who: "carpenter", here: false }]);
});

test("nobody who goes missing on the last night comes back", () => {
  const game = village(NIGHTS, ["cook"]);
  send(game, ["cook"]);
  game.people = [];
  countMissing(game);
  assert.equal(game.village.missing[0].back, null);
});

test("the big pot isn't a person", () => {
  const game = village(4, ["cook"]);
  assert.deepEqual(game.village.targets, [POT]);
  send(game, ["cook"]);
  game.people = [];
  comeHome(game, { guests: ["cook", POT] });
  assert.deepEqual([game.people, game.village.pot], [["cook"], true]);
});

test("the carpenter's boat fills up once she's away, and no other boat does", () => {
  const hers = { who: "carpenter", away: false, wet: 0 };
  for (let i = 0; i < 200; i++) assert.equal(leakIn(hers, 1), false);
  hers.away = true;
  assert.equal(leakIn(hers, 30), false);
  assert.ok(hers.wet > 0.2);
  assert.equal(leakIn(hers, 60), true);
  assert.equal(leakIn({ who: "cook", away: true, wet: 0 }, 1000), false);
});

test("a boat that passes by can't see who's out there, while there's somebody to send", () => {
  assert.equal(canFetch({}, { low: true }), false);
  assert.equal(canFetch({ rower: true }, { low: true }), true);
  assert.equal(canFetch({}, { low: false }), true);
});

test("what somebody lost washes up after they've said so, and they're glad to get it back", () => {
  const game = village(3, ["cook"]);
  assert.deepEqual(game.village.day.finds, []);
  assert.equal(talk(game, "cook").asks, true);
  newMorning(game);
  assert.deepEqual(pickFind(game, 0), { what: WANTS.cook, for: "cook" });
  assert.equal(talk(game, "cook").gives, "ladle");
  assert.equal(talk(game, "cook").gives, null);
  newMorning(game);
  assert.deepEqual(game.village.day.finds, []);
  // On the last morning there's no time left to look for anything.
  assert.equal(talk(village(NIGHTS + 1, ["carpenter"]), "carpenter").asks, false);
});

test("no danger that only other nights have comes into a village", () => {
  for (let night = 1; night <= NIGHTS; night++) assert.equal(dangersOf(village(night, ["cook"])).kaiju, 0);
});

/** A fire with nobody at it: it takes `choose`'s pick every time, and keeps what was said. */
function fakeStage(here, choose) {
  const said = [], s = {
    here: [...here], has: (...who) => who.every((one) => s.here.includes(one)),
    shot() {}, sit() {}, fire() {}, row() {}, wait: async () => {}, cut: async (change) => void change(),
    say: async (who, text) => { if (!who || s.has(who)) said.push([who, text]); },
    told: async (text) => void said.push([null, text]),
    pick: async (options) => {
      assert.ok(options.length > 0 && options.length <= 4, `${options.length} boards don't fit`);
      said.push(...options.map(([, words]) => [null, words]));
      return options[choose(options.length)][0];
    },
  };
  return { s, said };
}
const fine = (words, where) => {
  assert.equal(typeof words, "string", where);
  assert.ok(words.length > 0, where);
  // Nobody explains how to play (docs/village.md).
  assert.doesNotMatch(words, /\b(lead|steer|bring|shine|hold on the water|look for|your light in front|it follows|follows your light|get (a|another) boat|put your light)\b/i, where);
  assert.doesNotMatch(words, /undefined|null|NaN|\[object|—|–|  /, where);
};

test("every evening gets to the end, whoever is there, missing or back", async () => {
  for (let night = 1; night <= NIGHTS + 1; night++) for (const people of night === 1 ? [[]] : groups(night > NIGHTS ? [...THREE, "balloonist"] : THREE)) for (const extra of [0, 1, 2, 3]) for (const seed of [1, 2, 3, 4]) {
    const gone = extra % 2 ? THREE.filter((who) => !people.includes(who)) : [], random = seeded(seed * 31 + extra), game = village(night, people, gone, { left: extra > 1 ? gone : [], pot: extra > 1, trips: night > 2 ? [...people, ...gone].map((who) => ({ who, night: night - 1, whom: [POT] })) : [] });
    if (extra > 1 && people.length) Object.assign(game.village, { returned: people[0] }), game.village.day.back.push(people[0]);
    const { s, said } = fakeStage(people, (many) => (seed === 1 ? 0 : seed === 2 ? many - 1 : Math.floor(random() * many))), where = `night ${night} with ${people.join(", ") || "nobody"}, ${gone.join(", ") || "nobody"} missing, ${extra} ${seed}`;
    const sent = (await eveningOf(game)(s)) ?? [];
    for (const [, words] of said) fine(words, `${where}: ${words}`);
    assert.ok(said.length > 1, where);
    assert.ok(sent.every((who) => people.includes(who)) && new Set(sent).size === sent.length, where);
    assert.deepEqual(send(game, sent), sent, where);
  }
});

test("whoever gets here sits down at the fire before anybody goes to bed, whoever else is there", async () => {
  for (const came of [["cook"], ["carpenter"], ["pirate"], ["singer"], ["singer", "balloonist"], ["carpenter", "pirate"]]) for (const others of [[], ["cook"], ["carpenter"], ["cook", "carpenter"]]) for (const lost of [[], ["pirate"]]) for (const washed of [false, true]) for (const first of [true, false]) {
    const here = [...new Set([...others, ...came])].filter((who) => THREE.includes(who)), where = `${came} with ${others}, ${lost} missing`, { s, said } = fakeStage(here, (many) => (first ? 0 : many - 1));
    await welcomeOf(came, { washed, lost })(s);
    for (const [, words] of said) fine(words, `${where}: ${words}`);
    assert.ok(said.length > 1, where);
  }
});

test("who came is who wasn't there before and wasn't sent, and the cook even when he lost his boat", () => {
  const game = village(3, ["cook", "carpenter"]);
  game.village.sent = ["cook"];
  assert.deepEqual(whoCame(game, []), ["carpenter"]);
  assert.deepEqual(whoCame(game, ["carpenter"]), []);
  assert.deepEqual(whoCame(village(1, []), []), ["cook"]);
});

test("a village that's kept goes on where it was, and nothing that isn't one is taken up", () => {
  const game = village(3, ["cook", "carpenter"], ["pirate"], { asked: ["cook"], held: ["ladle"], trips: [{ who: "pirate", night: 2, whom: ["carpenter"] }] });
  for (const part of ["evening", "night", "day"]) {
    const kept = villageOf(game, part), again = village(1, []);
    assert.deepEqual(cleanVillage(JSON.parse(JSON.stringify(kept))), kept, part);
    assert.equal(takeUpVillage(again, cleanVillage(kept)), part);
    assert.deepEqual([again.night, again.people, again.village, again.mode], [game.night, game.people, game.village, "ashore"]);
  }
  for (const not of [null, undefined, 3, {}, { part: "night" }, { ...villageOf(game, "day"), night: 99 }, { ...villageOf(game, "noon") }]) assert.equal(cleanVillage(not), null);
  const odd = villageOf(game, "evening");
  Object.assign(odd, { people: ["cook", "nobody", "cook"] });
  Object.assign(odd.village, { sent: ["pirate"], held: ["sword"], targets: ["cook", "moon"], missing: [{ who: "nobody", since: 1 }] });
  const clean = cleanVillage(odd);
  assert.deepEqual([clean.people, clean.village.sent, clean.village.held, clean.village.targets, clean.village.missing], [["cook"], [], [], [], []]);
});

test("closing the page doesn't bring back somebody who was sent and is lost", () => {
  const game = village(3, ["cook", "carpenter"]);
  send(game, ["carpenter"]);
  const kept = villageOf(game, "night");
  loseFrom(kept, "pirate");
  assert.deepEqual(kept, villageOf(game, "night"), "somebody who wasn't sent");
  loseFrom(kept, "carpenter");
  takeUpVillage(game, cleanVillage(kept));
  assert.deepEqual([game.people, game.village.sent, game.village.missing], [["cook"], [], [{ who: "carpenter", since: 3, back: 5 }]]);
  assert.deepEqual(countMissing(game), ["carpenter"]);
  assert.equal(game.village.missing.length, 1);
});

test("there are words for everybody by day and at night", () => {
  const all = Object.keys(PEOPLE), flat = (words) => [words].flat().filter((one) => one !== undefined);
  for (const who of THREE) {
    const game = village(4, THREE);
    for (const what of [talk(game, who), talk(game, who), { who, first: true, gives: WANTS[who], back: false }, { who, first: true, gives: null, back: true }]) for (const words of flat(talkWords(game, what))) fine(words, who);
  }
  for (const who of all) for (const words of [...flat(goneWords(who, true)), ...flat(goneWords(who, false))]) fine(words, who);
  for (const find of [{ what: "hat", who: "cook" }, { what: "oar", who: "carpenter" }, { what: "boot", who: "pirate" }, { what: "level", for: "carpenter" }]) for (const words of [...Object.values(findWords(find)), ...flat(foundWords(find))]) fine(words, find.what);
});

test("whatever happens at night has words, the pot included", () => {
  const all = new Set();
  for (const [name, size] of Object.entries(WINDOWS)) for (const seed of [3, 4, 5]) playVillage({ size, seed, watch: (game, happened) => {
    for (const one of happened) {
      const guests = one.guests ?? [], words = one.what === "aboard" && one.who ? aboardWords(one.who, game.boats.find((boat) => boat.guests?.includes(one.who))) : one.what === "docked" ? inWords(guests, one.rower, one.who, one.crews) : one.what === "driftedOff" ? goneWords(one.who, game.village.sent.includes(one.who)) : one.what === "wrecked" && one.rower ? sankWords(one.by, one.who, guests) : null;
      if (words === null) continue;
      all.add(one.what);
      fine(words, `${name} ${seed} ${one.what}`);
    }
  } });
  assert.ok(all.has("aboard") && all.has("docked"));
  for (const by of ["rocks", "monster", "pirates", "leak"]) for (const guests of [["cook", POT], ["cook"], ["carpenter", "singer"]]) fine(sankWords(by, guests[0], guests), by);
  for (const night of [1, 2, 4, 5]) for (const sent of [[], ["cook"], ["cook", "carpenter"]]) {
    const game = village(night, THREE.slice(0, 2));
    game.village.sent = sent.slice(0, game.village.targets.length);
    fine(nightWords(game), `night ${night}`);
  }
  for (const words of [AT_NIGHT.sailors, AT_NIGHT.aboard, AT_NIGHT.veiled, AT_NIGHT.dry(0), AT_NIGHT.dry(1)]) fine(words, "at night");
  for (const line of morningWords({ missing: THREE, fetched: ["singer", "balloonist"], pot: true })) fine(line, "morning");
});

test("the fire has every picture that it asks for", () => {
  const code = readFileSync(new URL("../src/evening.js", import.meta.url), "utf8"), list = code.match(/PICTURES = \[([^\]]+)\]/)[1].match(/[\w-]+/g);
  for (const name of list) assert.ok(existsSync(new URL(`../fire/${name}.webp`, import.meta.url)), name);
});
