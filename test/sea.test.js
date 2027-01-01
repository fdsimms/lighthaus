import assert from "node:assert/strict";
import { test } from "node:test";
import { SURFACES } from "../src/comings.js";
import { placeFor, shore } from "../src/place.js";
import { ADRIFT, BOARDING, atSea, BLINDED, DUSK, farOut, FISHING, GUTTERS, isUp, newGame, onRocks, PIRATES_ROOM, pool, reaches, seenFrom, startNight, step, useTool } from "../src/sea.js";
import { leads, person, playNight, seeded, shareLost, WINDOWS } from "./player.js";

const game = (night = 1, seed = 1) => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(seed));
  // These are about one thing at a time, so nothing ends the night.
  Object.assign(g, { night, endless: true });
  startNight(g);
  return g;
};
const run = (g, seconds, watch = () => {}) => { const all = []; for (let i = 0; i < seconds * 30 && g.mode === "play"; i++) all.push(...step(g, 1 / 30)), watch(); return all; };

test("there are no monsters on night 1", () => {
  playNight({ night: 1, size: WINDOWS.computer, seed: 3, watch: (g) => assert.equal(g.monsters.length, 0) });
});

test("a monster sinks a boat it touches, but only once it's up, and never one on the rope", () => {
  for (const towed of [false, true]) {
    const g = game(2);
    run(g, 1);
    const [boat] = g.boats, x = g.place.W * 0.3, y = g.place.horizon + 50;
    g.rocks = [];
    g.nextMonster = Infinity;
    Object.assign(boat, { x, y, towed: false, speed: 0 });
    g.monsters = [{ x, y, rise: 1, stay: 3, t: 0, nextBubble: 9 }];
    assert.equal(run(g, 0.9).some((e) => e.what === "wrecked"), false);
    assert.ok(boat.warn, "it's marked as in danger while there are bubbles");
    boat.towed = towed;
    const after = run(g, 0.3);
    assert.ok(isUp(g.monsters[0]));
    assert.equal(after.some((e) => e.by === "monster"), !towed);
  }
});

test("pirates come in far from every boat, and there's always time to do something about them", () => {
  let came = 0, caught = 0;
  for (const size of Object.values(WINDOWS)) for (const night of [3, 5, 7, 8]) for (let seed = 1; seed <= 12; seed++) {
    playNight({ night, size, seed, play: (g) => leads(g, { fights: false }), watch: (g, all) => {
      for (const ship of g.pirates) if (ship.age < 0.04) {
        came++;
        for (const boat of g.boats.filter(atSea)) assert.ok(Math.hypot(boat.x - ship.x, boat.y - ship.y) > PIRATES_ROOM - 3);
      }
      for (const e of all) if (e.what === "wrecked" && e.by === "pirates") {
        caught++;
        const [ship] = g.pirates.filter((one) => !one.sunk).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y));
        assert.ok(ship.age >= 6, `after ${ship.age} seconds`);
      }
    } });
  }
  assert.ok(came > 100 && caught > 30, `${came} came, and caught ${caught}`);
});

test("shining the light on a rock wrecks the pirates, and doesn't count as a lost boat", () => {
  const g = game(3);
  Object.assign(g, { due: [99], duePirates: [0], nextMonster: Infinity, rocks: [{ x: 90, y: 110, r: 6 }], shining: true });
  run(g, 0.1);
  Object.assign(g.pirates[0], { x: 60, y: 112 });
  Object.assign(g.aim, { x: 90, y: 110 });
  assert.ok(run(g, 5).some((e) => e.what === "piratesWrecked" && e.by === "rocks"));
  assert.equal(g.lost, 0);
});

test("the light burns oil only while it's on, and a boat brings some back", () => {
  const g = game();
  run(g, 2);
  assert.equal(g.oil, 100);
  g.shining = true;
  run(g, 5);
  assert.ok(g.oil < 85 && g.oil > 75);
  g.oil = 10;
  g.shining = false;
  assert.ok(useTool(g, "rope"));
  assert.ok(run(g, 20).some((e) => e.what === "docked"));
  assert.equal(g.oil, 35);
});

test("with no oil the light goes out again and again, and it says so once", () => {
  const g = game(), full = pool(g).x, lit = [];
  Object.assign(g, { oil: 1, shining: true });
  assert.equal(run(g, 1).filter((e) => e.what === "dry").length, 1);
  assert.equal(run(g, GUTTERS.on + GUTTERS.off, () => lit.push(g.lit)).filter((e) => e.what === "dry").length, 0);
  assert.ok(Math.abs(lit.filter(Boolean).length / lit.length - GUTTERS.on / (GUTTERS.on + GUTTERS.off)) < 0.05);
  assert.equal(pool(g).x, full, "a small light would be a help");
  // A little is enough for it to stay on.
  g.oil = 10;
  run(g, GUTTERS.on + 0.5, () => assert.ok(g.lit));
});

test("running out of oil costs boats", () => {
  const lost = (oil) => shareLost({ night: 5, size: WINDOWS["phone upright"], play: ((play) => (g) => { if (!oil) g.oil = g.tools.oil = 0; play(g); })(person()) }, 40);
  assert.ok(lost(false) > lost(true) + 0.08);
});

test("each tool works once, and the rope isn't used up when there's no boat", () => {
  const g = game();
  assert.equal(useTool(g, "rope"), false);
  assert.equal(g.tools.rope, 1);
  g.oil = 20;
  assert.equal(useTool(g, "oil"), true);
  assert.equal(g.oil, 70);
  assert.equal(useTool(g, "oil"), false);
});

test("losing too many boats ends the run", () => {
  const g = Object.assign(game(4), { endless: false });
  const all = run(g, 120);
  assert.equal(g.mode, "over");
  assert.equal(all.at(-1).what, "over");
});

test("a boat that has just sailed in has time before the first rock, and doesn't turn to one right away", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const night of [2, 5, 8]) {
    let [came, wrecked] = [0, 0];
    for (let seed = 1; seed <= 25; seed++) {
      const g = newGame(placeFor(...size), seeded(seed), { fights: false });
      Object.assign(g, { night, endless: true });
      startNight(g);
      const known = new Set();
      while (g.mode === "play" && g.clock < 60) {
        const afloat = g.boats.filter((b) => !b.sunk), all = step(g, 1 / 30);
        for (const b of g.boats) if (!known.has(b)) known.add(b), came++;
        if (all.some((e) => e.what === "wrecked" && !["monster", "pirate", "boat"].includes(e.by))) wrecked += afloat.filter((b) => b.sunk && b.age < 3).length;
      }
    }
    assert.ok(came > 40 && wrecked <= came * 0.04, `${name}, night ${night}: ${wrecked} of ${came}`);
  }
});

test("boats stay on the water at every size", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 15; seed++) playNight({ night: 6, size, seed, play: (g) => leads(g), watch: (g) => {
    for (const b of g.boats.filter(atSea)) if (!b.towed) assert.ok(b.x <= g.place.edge && b.y >= g.place.horizon && b.y <= g.place.low + 4);
  } });
});

test("nothing comes before it's dark, and holding the light on makes it dark sooner", () => {
  const until = (shining) => {
    const g = newGame(placeFor(1280, 720), seeded(1));
    startNight(g, DUSK);
    g.shining = shining;
    let took = 0;
    while (g.dusk > 0) {
      took += 1 / 30;
      const happened = step(g, 1 / 30);
      assert.equal(g.boats.length, 0);
      assert.equal(g.oil, 100);
      assert.equal(happened.some((e) => e.what === "dark"), g.dusk === 0);
    }
    return took;
  };
  assert.ok(Math.abs(until(false) - DUSK) < 0.1);
  assert.ok(until(true) < DUSK / 3);
});

test("a sea monster holds on to a boat, and goes under with it", () => {
  const g = game(2);
  Object.assign(g, { due: [99], nextMonster: Infinity, rocks: [], boats: [], monsters: [{ x: 80, y: 110, t: 4, rise: 4, stay: 3 }] });
  g.due = [0];
  run(g, 0.1);
  Object.assign(g.boats[0], { x: 80, y: 110 });
  run(g, 0.1);
  assert.ok(g.boats[0].grabbed);
  run(g, 1);
  assert.equal(g.monsters.length, 1);
  run(g, 1.2);
  assert.equal(g.monsters.length, 0);
});

test("a boat that has seen the light ties up wherever it touches the dock, and one that hasn't sails by", () => {
  for (const size of Object.values(WINDOWS)) for (const seen of [0, 0.1]) for (const [dx, dy] of [[0, 0], [-10, 2], [12, 0], [6, -7], [8, 11], [14, 8]]) {
    const g = newGame(placeFor(...size), seeded(1));
    startNight(g);
    Object.assign(g, { due: [0], rocks: [], nextMonster: Infinity });
    run(g, 0.05);
    // The light has been off it for a while.
    Object.assign(g, { due: [99], clock: 20 });
    Object.assign(g.boats[0], { x: g.place.dock.x + dx, y: g.place.dock.y + dy, a: Math.PI, seen });
    assert.equal(run(g, 0.05).some((e) => e.what === "docked"), !!seen, `${size}: ${dx}, ${dy}`);
  }
});

test("docked boats lie next to each other, in the water and off the rocks", () => {
  for (const size of Object.values(WINDOWS)) for (let seed = 1; seed <= 60; seed++) {
    const g = newGame(placeFor(...size), seeded(seed)), { place } = g;
    g.night = 9;
    startNight(g);
    // All six, one after another, from wherever they come.
    Object.assign(g, { due: [0, 0, 0, 0, 0, 0], duePirates: [], nextMonster: Infinity, nextSirens: Infinity });
    step(g, 1 / 1000);
    assert.equal(g.boats.length, 6);
    for (const [i, boat] of g.boats.entries()) Object.assign(boat, { x: place.dock.x - 11 + i * 2, y: place.dock.y - 6 + ((i * 7) % 18), towed: true });
    g.due = [99];
    run(g, 4);
    for (const [i, a] of g.boats.entries()) {
      assert.ok(a.docked && a.y < place.low && a.x + 9 < shore(place, a.y) && a.x > 9, `${size}: ${a.x}, ${a.y}`);
      assert.ok(!onRocks(g, a.x, a.y, 6));
      for (const b of g.boats.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) > 17 || Math.abs(a.y - b.y) > 8, `${size}: ${a.x}, ${a.y} and ${b.x}, ${b.y}`);
    }
  }
});

// ===== Boats and each other =====

/** Two boats sailing straight at each other, `apart` from each other, far from everything else. */
function meeting({ apart = 60, at, light = true, ...more } = {}) {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(3));
  startNight(g);
  Object.assign(g, { due: [0, 0], nextMonster: Infinity, rocks: [], lost: 0 });
  run(g, 0.05);
  const { x, y } = at ?? { x: 80, y: 115 };
  g.boats.forEach((b, i) => Object.assign(b, { x: x + (i ? apart : -apart) / 2, y, a: i ? Math.PI : 0, age: 9, speed: 9 }));
  return Object.assign(g, { due: [99], shining: light, aim: { x, y }, ...more });
}
const hits = (g, seconds) => run(g, seconds).filter((e) => e.what === "collided");

test("two boats led into each other both sink, after a warning, and one boat can save both crews", () => {
  const g = meeting();
  let warned = 0;
  while (!g.lost && g.clock < 9) step(g, 1 / 30), (warned += g.boats[0].warn && g.boats[1].warn ? 1 / 30 : 0);
  assert.ok(warned > 1.5, `${warned} seconds`);
  assert.equal(g.lost, 2);
  assert.ok(g.boats.every((b) => b.sunk));
  assert.deepEqual(g.adrift.map((c) => c.crews), [2]);
  g.due = [0];
  run(g, 0.05);
  Object.assign(g.boats[2], g.adrift[0]);
  run(g, 0.05);
  assert.equal(g.boats[2].aboard, 2);
  Object.assign(g.boats[2], { x: g.place.dock.x, y: g.place.dock.y, seen: 1 });
  run(g, 0.05);
  assert.equal(g.lost, 0);
});

test("boats that nobody leads watch out for each other", () => {
  for (const apart of [40, 60, 80]) assert.equal(hits(meeting({ apart, light: false }), 9).length, 0);
});

test("boats don't hit each other by the dock, on the rope, or when sirens have them", () => {
  const { dock } = newGame(placeFor(...WINDOWS.computer)).place;
  assert.equal(hits(meeting({ at: { x: dock.x - 16, y: dock.y }, apart: 16 }), 3).length, 0);
  const roped = meeting({ apart: 40 });
  roped.boats[0].towed = true;
  assert.equal(hits(roped, 2).length, 0);
  const rock = { x: 40, y: 150, r: 6 };
  assert.equal(hits(meeting({ apart: 24, rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 }, light: false }), 2).length, 0);
});

test("the light leads a boat close to it, and leaves one farther off alone", () => {
  const g = meeting({ apart: 60 });
  // Right in front of the first one.
  Object.assign(g.aim, { x: g.boats[0].x + 8, y: g.boats[0].y });
  run(g, 0.1);
  assert.deepEqual(g.boats.map((b) => b.seen > 0), [true, false]);
});

test("a boat that sails off the side comes back", () => {
  for (const wind of [-3.4, 0, 3.4]) {
    const g = meeting({ light: false, wind });
    Object.assign(g.boats[0], { x: 3, a: Math.PI });
    let out = 0;
    for (let i = 0; i < 300; i++) step(g, 1 / 30), (out += g.boats[0].x < -4 ? 1 / 30 : 0);
    assert.ok(g.boats[0].x > 6 && out < 3, `${out} seconds out of sight`);
  }
});

// ===== The fishing boat =====

/** Night 4 with nothing else in it: just the fishing boat, right where the fish are, with the light on it. */
function fishing() {
  const g = game(4);
  Object.assign(g, { due: [0], duePirates: [], nextMonster: Infinity, rocks: [], fish: { x: 90, y: 110 } });
  run(g, 0.1);
  Object.assign(g.boats[0], { x: 90, y: 110 });
  Object.assign(g.aim, { x: 90, y: 110 });
  g.shining = true;
  return g;
}

test("the fishing boat stays with the fish until its nets are full, wherever the light goes", () => {
  for (const light of ["on it", "off", "next to it", "comes back"]) {
    const g = fishing(), [boat] = g.boats;
    run(g, 0.2);
    assert.ok(boat.down);
    if (light === "next to it") g.aim.x += 25;
    const happened = [];
    for (let i = 0; i < FISHING + 0.5; i += 0.5) {
      g.shining = light === "comes back" ? i % 2 > 0.5 : light !== "off";
      happened.push(...run(g, 0.5));
      if (boat.down) assert.ok(Math.hypot(boat.x - 90, boat.y - 110) < 2);
    }
    assert.equal(happened.filter((e) => e.what === "netsUp").length, 1, light);
    assert.equal(boat.net, 1);
  }
});

test("neither sirens nor the rope get a boat away from its nets", () => {
  const g = fishing(), [boat] = g.boats, rock = { x: 40, y: 150, r: 6 };
  run(g, 0.2);
  Object.assign(g, { rocks: [rock], sirens: { rock, t: 5, lit: 0, gone: 0, nextNote: 0 }, shining: false });
  assert.ok(!useTool(g, "rope"));
  run(g, 3);
  assert.ok(boat.down && !boat.warn && Math.hypot(boat.x - 90, boat.y - 110) < 2);
});

test("no sea monster comes up where it reaches a boat that's fishing", () => {
  let fished = 0, monsters = 0;
  for (const size of Object.values(WINDOWS)) for (const night of [4, 6, 8]) for (let seed = 1; seed <= 25; seed++) {
    const met = new Set();
    playNight({ night, size, seed, play: (g) => leads(g), watch: (g, all) => {
      const boat = g.boats.find((b) => b.down && !b.sunk);
      fished += all.some((e) => e.what === "netsDown");
      for (const m of g.monsters) if (boat && !met.has(m) && met.add(m)) monsters++, assert.ok(!reaches(m, boat.x, boat.y, 6));
      assert.ok(!g.boats.some((b) => b.net && b.net < 1 && b.grabbed));
    } });
  }
  assert.ok(fished > 80 && monsters > 40, `${fished} fished, with ${monsters} monsters`);
});

test("the more fish it has, the more oil it brings", () => {
  const oil = [0, 0.5, 1].map((net) => {
    const g = fishing(), [boat] = g.boats, { dock } = g.place;
    Object.assign(boat, { x: dock.x, y: dock.y, net, seen: g.clock });
    g.oil = 10;
    g.shining = false;
    assert.ok(run(g, 0.05).some((e) => e.what === "docked"));
    return Math.round(g.oil);
  });
  assert.deepEqual(oil, [35, 60, 85]);
});

// ===== Sailors in the water =====

/** Two boats, one of them on a rock. */
function wreck() {
  const g = game(2);
  Object.assign(g, { due: [0, 0], nextMonster: Infinity, rocks: [{ x: 90, y: 110, r: 6 }], lost: 0 });
  run(g, 0.05);
  Object.assign(g.boats[0], { x: 90, y: 110 });
  Object.assign(g.boats[1], { x: 40, y: 80, speed: 0 });
  assert.ok(run(g, 0.05).some((e) => e.what === "wrecked" && e.adrift));
  assert.equal(g.lost, 1);
  return g;
}

test("a boat that picks up the sailors and gets in takes their boat off the count", () => {
  const g = wreck(), [, boat] = g.boats, [crew] = g.adrift;
  assert.ok(!onRocks(g, crew.x, crew.y, 8), "a boat can't get to them");
  Object.assign(boat, { x: crew.x, y: crew.y });
  assert.ok(run(g, 0.05).some((e) => e.what === "aboard"));
  assert.equal(g.lost, 1);
  Object.assign(boat, { x: g.place.dock.x, y: g.place.dock.y, seen: g.clock });
  assert.ok(run(g, 0.05).some((e) => e.what === "docked" && e.crews === 1));
  assert.equal(g.lost, 0);
});

test("sailors are seen climbing onto the boat that picks them up, unless it sinks first", () => {
  for (const sinks of [false, true]) {
    const g = wreck(), [, boat] = g.boats, [crew] = g.adrift;
    g.rocks = [];
    Object.assign(boat, { x: crew.x, y: crew.y });
    run(g, 0.05);
    assert.equal(boat.aboard, 1);
    assert.equal(g.boarding.length, 1);
    if (sinks) boat.sunk = 0.01;
    // They have only just gone into the water, so they come up first.
    assert.equal(run(g, SURFACES + BOARDING + 0.1).some((e) => e.what === "boarded"), !sinks);
    assert.equal(g.boarding.length, 0);
  }
});

test("sailors still in the water when the night is over drown before the morning", () => {
  const g = wreck();
  g.rocks = [];
  // The last boat gets in without them.
  Object.assign(g.boats[1], { x: g.place.dock.x, y: g.place.dock.y, seen: g.clock });
  Object.assign(g, { due: [], duePirates: [] });
  assert.equal(g.adrift.length, 1);
  const all = run(g, 1);
  assert.ok(all.some((e) => e.what === "drowned" && e.over));
  assert.equal(g.adrift.length, 0);
  assert.equal(g.under.length, 1);
  assert.equal(g.mode, "play");
  // He goes to bed first (bedtime.js).
  const [morning] = run(g, 9).filter((e) => e.what === "morning");
  assert.equal(morning.drowned, 1);
  assert.equal(g.under.length, 0);
  assert.equal(g.lost, 1);
});

test("a boat that sinks with sailors on it leaves all of them in the water", () => {
  const g = wreck(), [, boat] = g.boats;
  Object.assign(boat, { aboard: 1, x: 90, y: 110 });
  g.adrift = [];
  g.due = [99];
  run(g, 0.05);
  assert.equal(g.lost, 2);
  assert.equal(g.adrift[0].crews, 2);
});

test("sailors drown when nobody comes for too long, and there are none when no boat is left to pick them up", () => {
  const g = wreck();
  g.rocks = [];
  const all = run(g, ADRIFT + 1);
  assert.equal(g.adrift.length, 0);
  assert.deepEqual(all.filter((e) => e.what === "drowned").map((e) => e.over), [false]);
  const alone = game(2);
  Object.assign(alone, { due: [0], nextMonster: Infinity, rocks: [{ x: 90, y: 110, r: 6 }] });
  run(alone, 0.05);
  Object.assign(alone.boats[0], { x: 90, y: 110 });
  assert.ok(run(alone, 0.05).some((e) => e.what === "wrecked" && !e.adrift));
});

// ===== Sirens =====

/** A boat, a rock with sirens singing on it, and the light on the boat. */
function sirens() {
  const g = game(6), rock = { x: 90, y: 110, r: 6 };
  Object.assign(g, { due: [0], duePirates: [], nextMonster: Infinity, fish: null, wind: 0, rocks: [rock], nextSirens: Infinity });
  run(g, 0.05);
  Object.assign(g.boats[0], { x: 20, y: 110, a: 0 });
  g.sirens = { rock, t: 2, lit: 0, gone: 0, nextNote: 0 };
  return g;
}

test("sirens only ever sing far from the dock, so that listening to them isn't a way in", () => {
  for (const size of Object.values(WINDOWS)) for (const night of [6, 8, 10]) for (let seed = 1; seed <= 15; seed++) playNight({ night, size, seed, play: (g) => leads(g, { chases: false }), watch: (g, all) => {
    if (!all.some((e) => e.what === "singing")) return;
    const { dock } = g.place, { rock } = g.sirens;
    assert.ok(Math.hypot(rock.x - dock.x, (rock.y - dock.y) * 1.3) >= farOut(g.place));
  } });
});

test("boats don't follow the light while sirens sing", () => {
  const g = sirens(), [boat] = g.boats;
  Object.assign(g.aim, { x: 20, y: 80 });
  g.shining = true;
  run(g, 2.5);
  assert.ok(boat.x > 34 && Math.abs(boat.y - 110) < 8, `${boat.x}, ${boat.y}`);
  assert.ok(run(g, 8).some((e) => e.what === "wrecked" && e.by === "sirens"));
});

test("the light chases sirens off, and a boat close to them turns around", () => {
  const g = sirens(), [boat] = g.boats;
  // A fast one this close would hit the rock before it had turned.
  Object.assign(boat, { x: 62, speed: 8 });
  Object.assign(g.aim, { x: 90, y: 110 });
  g.shining = true;
  const happened = run(g, BLINDED + 2.5);
  assert.ok(happened.some((e) => e.what === "sirensGone"));
  assert.ok(!happened.some((e) => e.what === "wrecked"));
  assert.equal(g.sirens, null);
});


test("the light goes out when the run is lost", () => {
  const g = game(4);
  Object.assign(g, { shining: true, due: [900], endless: false, supplies: 30 });
  run(g, 0.2);
  assert.ok(g.lit);
  Object.assign(g, { supplies: 0, due: [] });
  run(g, 0.2);
  assert.ok(!g.lit && g.mode === "play", "there's time to see it before the run is over");
});
