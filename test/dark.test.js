import assert from "node:assert/strict";
import { test } from "node:test";
import { afterglow, FADES, FLASH, flashOn, SHOWN, shownPart } from "../src/dark.js";
import { darkWords } from "../src/nightwords.js";
import { placeFor } from "../src/place.js";
import { isHidden, lookAt, moveTo, newGame, seenFrom, startNight, step } from "../src/sea.js";
import { cleaned, setUp } from "../src/trying.js";
import { person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

/** A night in the dark, with one rock and nothing else on it but what the test puts there. */
function empty({ size = WINDOWS.computer, ...more } = {}) {
  const g = newGame(placeFor(...size), seeded(2), { darkRocks: true });
  startNight(g);
  const rock = { x: 90, y: g.place.horizon + 50, r: 6, seen: 0 };
  return Object.assign(g, { rocks: [rock], boats: [], due: [1e9], fog: [], wind: 0, nextMonster: 1e9, ...more });
}
const boat = (x, y, more = {}) => ({ x, y, a: 0, speed: 9, color: 0, rocking: 0, age: 9, seen: 0, left: false, warn: false, towed: false, docked: 0, sunk: 0, aboard: 0, guests: [], shy: 0, net: 0, ...more });
const run = (g, seconds) => { const all = []; for (let i = 0; i < Math.round(seconds * 30); i++) all.push(...step(g, 1 / 30)); return all; };

test("rocks come up where they can be seen, and then the dark hides them", () => {
  for (const size of Object.values(WINDOWS)) {
    const g = Object.assign(newGame(placeFor(...size), seeded(3), { darkRocks: true }), { night: 5 });
    startNight(g, 4);
    run(g, 3.9);
    assert.ok(g.rocks.length > 3 && g.rocks.every((rock) => shownPart(g, rock) === 1), "all of dusk");
    run(g, SHOWN - FADES);
    assert.ok(g.rocks.every((rock) => !isHidden(g, rock)));
    run(g, FADES + 0.3);
    const hidden = g.rocks.filter((rock) => isHidden(g, rock));
    assert.ok(hidden.length >= g.rocks.length - 1 && hidden.every((rock) => !shownPart(g, rock)));
  }
});

test("a tap shows the rocks there for a while, costs oil, and they fade", () => {
  const g = empty(), [rock] = g.rocks, far = { x: rock.x + flashOn(g.place).x * 1.5, y: rock.y, r: 6, seen: 0 };
  g.rocks.push(far);
  assert.ok(isHidden(g, rock) && isHidden(g, far));
  assert.ok(lookAt(g, { x: rock.x + 20, y: rock.y + 5 }));
  assert.equal(g.oil, 100 - FLASH.oil);
  run(g, 0.1);
  assert.ok(!isHidden(g, rock) && isHidden(g, far), "only the ones there");
  run(g, FLASH.lasts);
  assert.equal(g.looks.length, 0);
  assert.equal(shownPart(g, rock), 1);
  const early = afterglow(g, rock);
  run(g, SHOWN - FADES / 2);
  assert.ok(shownPart(g, rock) > 0 && shownPart(g, rock) < 1 && afterglow(g, rock) < early, "it says how long there is left");
  run(g, FADES);
  assert.ok(isHidden(g, rock));
});

test("a quick second tap somewhere else counts, and one in the same place costs nothing", () => {
  const g = empty(), at = { x: 60, y: g.place.horizon + 40 };
  assert.ok(lookAt(g, at) && !lookAt(g, { x: at.x + 5, y: at.y }));
  assert.equal(g.oil, 100 - FLASH.oil);
  assert.ok(lookAt(g, { x: at.x + 70, y: at.y }) && g.looks.length === 2);
});

test("no boat goes by a tap, and it goes by the light that's held there", () => {
  const goes = (tap) => {
    const g = empty({ rocks: [] }), y = g.place.horizon + 45, one = boat(60, y), at = { x: 60, y: y + 16 };
    assert.ok(at.y - y < seenFrom(g).y, "close enough to see it");
    g.boats = [one];
    if (tap) for (let i = 0; i < 4; i++) lookAt(g, at), run(g, 0.7);
    else Object.assign(g, { shining: true, aim: at }), run(g, 2.8);
    return { seen: one.seen, y: one.y - y };
  };
  const tapped = goes(true), held = goes(false);
  assert.ok(!tapped.seen && held.seen, JSON.stringify([tapped, held]));
  assert.ok(held.y > tapped.y + 3, JSON.stringify([tapped, held]));
});

test("the light that leads boats shows rocks too, and there's no looking without oil or before it's dark", () => {
  const g = empty(), [rock] = g.rocks;
  Object.assign(g, { shining: true, aim: { x: rock.x, y: rock.y } });
  run(g, 1);
  assert.ok(!isHidden(g, rock));
  assert.ok(!lookAt(Object.assign(empty(), { oil: 0 }), rock));
  assert.ok(!lookAt(Object.assign(empty(), { dusk: 2 }), rock));
  assert.ok(!lookAt(Object.assign(empty(), { darkRocks: false }), rock));
});

test("the fog keeps a tap off the rocks in it, unless the lens is clean", () => {
  for (const eased of [{}, { fog: 1 }]) {
    const g = empty(), [rock] = g.rocks;
    Object.assign(g, { eased, fog: [{ x: rock.x, y: rock.y, rx: 30, ry: 15, vx: 0, seed: 1 }] });
    lookAt(g, rock);
    run(g, 0.2);
    assert.equal(isHidden(g, rock), !eased.fog);
  }
});

test("a wreck shows the rock it was on, and a lantern or sirens show theirs", () => {
  const g = empty(), [rock] = g.rocks;
  g.boats = [boat(rock.x - 14, rock.y)];
  assert.ok(run(g, 3).some((e) => e.what === "wrecked"));
  assert.ok(rock.seen > 0);
  const lit = empty();
  lit.rocks[0].lantern = true;
  run(lit, 1);
  assert.ok(!isHidden(lit, lit.rocks[0]));
});

test("looking works clearly better than never looking", () => {
  const lost = (how) => {
    let sum = 0;
    for (const size of Object.values(WINDOWS)) for (const night of [2, 4]) sum += shareLost({ night, size, darkRocks: true, play: person(how) }, 40);
    return sum / 6;
  };
  const looks = lost({}), never = lost({ blind: true });
  assert.ok(looks < never * 0.8, `${looks}, ${never}`);
});

test("it stays the same in a window of another size, and in every later night of the run", () => {
  const g = empty();
  lookAt(g, g.rocks[0]);
  const was = g.looks[0].x / g.place.W;
  moveTo(g, placeFor(...WINDOWS["phone upright"]));
  assert.ok(Math.abs(g.looks[0].x / g.place.W - was) < 0.001);
  const end = playRun({ size: WINDOWS.computer, seed: 4, darkRocks: true, longest: 4 });
  assert.ok(end.darkRocks && end.night > 1);
});

test("the test page can hide the rocks, and in the game they can be seen", () => {
  assert.ok(!cleaned({}).dark && cleaned({ dark: true }).dark);
  const g = newGame(placeFor(...WINDOWS.computer), seeded(1));
  assert.ok(!g.darkRocks);
  setUp(g, { night: 5, dark: true });
  assert.ok(g.darkRocks);
  setUp(g, { night: 5 });
  startNight(g);
  run(g, SHOWN + 3);
  assert.ok(!g.darkRocks && g.rocks.every((rock) => shownPart(g, rock) === 1 && !afterglow(g, rock)));
  const { game } = playNight({ night: 4, size: WINDOWS.computer, seed: 1, play: person() });
  assert.equal(game.looks.length, 0);
});

test("what's said about it is true with a warning lens too", () => {
  assert.match(darkWords("Tap", false), /^Tap the water .*\nHold it to lead boats\.$/);
  assert.match(darkWords("Click", true), /^Click the water .*\nHold it to push boats away/);
});
