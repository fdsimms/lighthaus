import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFor } from "../src/place.js";
import { atSea, DUSK, isUp, MOST_LOST, newGame, onRocks, pool, reaches, startNight, step, useTool } from "../src/sea.js";
import { leads, playNight, seeded, shareLost, WINDOWS } from "./player.js";

const game = (night = 1, seed = 1) => {
  const g = newGame(placeFor(...WINDOWS.computer), seeded(seed));
  g.night = night;
  startNight(g);
  return g;
};
const run = (g, seconds) => { const all = []; for (let i = 0; i < seconds * 30 && g.mode === "play"; i++) all.push(...step(g, 1 / 30)); return all; };

for (const [name, size] of Object.entries(WINDOWS)) {
  test(`${name}: a boat left in the dark never finds the dock`, () => {
    for (const night of [1, 3, 5]) for (let seed = 1; seed <= 30; seed++) {
      const end = playNight({ night, size, seed });
      assert.equal(end.brought, 0);
      assert.ok(end.ended, "the night ends by itself");
    }
  });

  test(`${name}: night 1 can be won`, () => {
    assert.ok(shareLost({ night: 1, size, play: (g) => leads(g) }) < 0.05);
  });

  test(`${name}: the bubbles are worth steering away from`, () => {
    const dodging = shareLost({ night: 2, size, play: (g) => leads(g) }), ignoring = shareLost({ night: 2, size, play: (g) => leads(g, { dodges: false }) });
    assert.ok(dodging < 0.15, `lost ${dodging} dodging them`);
    assert.ok(ignoring > 0.4, `lost ${ignoring} ignoring them`);
  });

  test(`${name}: a monster gives at least three seconds' warning, away from the dock and the rocks`, () => {
    const seen = new Set();
    for (let seed = 1; seed <= 30; seed++) playNight({ night: 8, size, seed, play: (g) => leads(g), watch: (g) => {
      for (const m of g.monsters) if (!seen.has(m)) {
        seen.add(m);
        assert.ok(m.rise >= 3);
        assert.ok(!reaches(m, g.place.dock.x, g.place.dock.y, 4));
        assert.ok(!onRocks(g, m.x, m.y, 8));
      }
    } });
    assert.ok(seen.size > 20);
  });
}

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

for (const [name, size] of Object.entries(WINDOWS)) {
  test(`${name}: pirates never hit a rock by themselves`, () => {
    let came = 0;
    for (const night of [3, 8]) for (let seed = 1; seed <= 30; seed++) {
      const { game } = playNight({ night, size, seed, watch: (g, all) => assert.ok(!all.some((e) => e.what === "piratesWrecked" && e.by === "rocks")) });
      came += game.pirates.length;
    }
    assert.ok(came > 30);
  });

  test(`${name}: pirates are worth wrecking`, () => {
    // One night has too few boats to tell on a small screen.
    const over = (how) => [3, 4, 5].reduce((sum, night) => sum + shareLost({ night, size, play: (g) => leads(g, how) }), 0) / 3;
    const fighting = over({}), ignoring = over({ fights: false });
    assert.ok(fighting < 0.3, `lost ${fighting} fighting them`);
    assert.ok(ignoring > fighting + 0.08, `lost ${ignoring} ignoring them, and ${fighting} fighting them`);
  });
}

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

test("with no oil the light is small, and it says so once", () => {
  const g = game(), full = pool(g).x;
  Object.assign(g, { oil: 1, shining: true });
  assert.equal(run(g, 2).filter((e) => e.what === "dry").length, 1);
  assert.ok(pool(g).x < full);
});

test("each tool works once, and the rope isn't used up when there's no boat", () => {
  const g = game();
  assert.equal(useTool(g, "rope"), false);
  assert.equal(g.tools.rope, 1);
  g.oil = 20;
  assert.equal(useTool(g, "oil"), true);
  assert.equal(g.oil, 70);
  assert.equal(useTool(g, "oil"), false);
  const narrow = pool(g).x;
  assert.equal(useTool(g, "key"), true);
  assert.ok(pool(g).x > narrow);
});

test("losing three boats ends the game", () => {
  const g = game(4);
  g.lost = MOST_LOST - 1;
  const all = run(g, 120);
  assert.equal(g.mode, "over");
  assert.equal(all.at(-1).what, "over");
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
