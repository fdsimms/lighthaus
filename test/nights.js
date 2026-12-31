// Whole nights, played by the simulated player in one size of window. Each size has a file of its own, so that they run side by side.
import assert from "node:assert/strict";
import { test } from "node:test";
import { onRocks, reaches } from "../src/sea.js";
import { BOAT, CREW } from "../src/supplies.js";
import { leads, playNight, shareLost, WINDOWS } from "./player.js";

export function testNights(name) {
  const size = WINDOWS[name];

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

  test(`${name}: pirates never hit a rock by themselves, unless sirens sing`, () => {
    let came = 0;
    for (const night of [3, 8]) for (let seed = 1; seed <= 30; seed++) {
      const { game } = playNight({ night, size, seed, watch: (g, all) => assert.ok(g.sirens || !all.some((e) => e.what === "piratesWrecked" && e.by === "rocks")) });
      came += game.pirates.length;
    }
    assert.ok(came > 30);
  });

  test(`${name}: pirates are worth wrecking`, () => {
    // Fewer nights than this have too few boats to tell on a small screen.
    const over = (how) => [3, 4, 5].reduce((sum, night) => sum + shareLost({ night, size, play: (g) => leads(g, how) }, 80), 0) / 3;
    const fighting = over({}), ignoring = over({ fights: false });
    assert.ok(fighting < 0.3, `lost ${fighting} fighting them`);
    assert.ok(ignoring > fighting + 0.08, `lost ${ignoring} ignoring them, and ${fighting} fighting them`);
  });

  test(`${name}: there's time to chase sirens off before they wreck anybody`, () => {
    // Now and then a boat is right there when they start, less than one in fifty of the ones they get.
    let sang = 0, got = 0, soon = 0;
    for (const night of [6, 8]) for (let seed = 1; seed <= 40; seed++) {
      let since = Infinity;
      playNight({ night, size, seed, play: (g) => leads(g, { chases: false }), watch: (g, all) => {
        if (all.some((e) => e.what === "singing")) since = g.clock, sang++;
        if (all.some((e) => e.by === "sirens")) got++, soon += g.clock - since < 2.5 ? 1 : 0;
      } });
    }
    assert.ok(sang > 40, `they only sang ${sang} times`);
    assert.ok(got && soon <= got / 50, `${soon} of ${got} were lost within 2.5 seconds`);
  });

  test(`${name}: leading everyone in a bunch loses more boats than leading them one at a time`, () => {
    const over = (how) => [4, 5, 6, 7, 8].reduce((sum, night) => sum + shareLost({ night, size, play: (g) => leads(g, how) }, 30), 0) / 5, careful = over({}), bunched = over({ gathers: true });
    assert.ok(bunched > careful + 0.04, `lost ${bunched} in a bunch, and ${careful} one at a time`);
  });

  test(`${name}: sirens are worth chasing off, and sailors worth picking up`, () => {
    const over = (how) => [6, 7, 8].reduce((sum, night) => sum + shareLost({ night, size, play: (g) => leads(g, how) }, 60), 0) / 3, careful = over({});
    assert.ok(careful < 0.3, `lost ${careful} doing both`);
    assert.ok(over({ chases: false }) > careful + 0.25);
    // Going to get them doesn't save a boat, but it brings in a lot more sailors, and what those bring makes up for what's lost on the way. How many supplies come in
    // changes by up to 0.7 with which 180 nights are played, so that's only checked roughly. Over 900 of them it's 1.2 more on an upright phone, and even on one that's sideways.
    const brings = (how) => [6, 7, 8].reduce((sum, night) => {
      for (let seed = 1; seed <= 60; seed++) playNight({ night, size, seed, play: (g) => leads(g, how), watch: (g, all) => { for (const e of all) {
        const sailors = e.what === "docked" || e.what === "rescued" ? e.crews : 0;
        sum.sailors += sailors / 180;
        sum.supplies += ((e.what === "docked" && !e.ferry && !e.who ? BOAT : 0) + sailors * CREW) / 180;
      } } });
      return sum;
    }, { sailors: 0, supplies: 0 });
    const picks = brings({}), leaves = brings({ rescues: false });
    assert.ok(picks.sailors > leaves.sailors + 0.25, `${picks.sailors} sailors a night, and ${leaves.sailors} when they're left there`);
    assert.ok(picks.supplies > leaves.supplies - 0.75, `${picks.supplies} supplies a night, and ${leaves.supplies} when they're left there`);
  });
}
