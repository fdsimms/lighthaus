import assert from "node:assert/strict";
import { test } from "node:test";
import { DANGERS, knownForecasts, offerForecasts, pickForecast } from "../src/forecasts.js";
import { placeFor } from "../src/place.js";
import { newGame, reaches, startNight, step } from "../src/sea.js";
import { isThick } from "../src/veil.js";
import { person, playNight, playRun, seeded, shareLost, WINDOWS } from "./player.js";

const game = (night, seed = 1) => Object.assign(newGame(placeFor(...WINDOWS.computer), seeded(seed), { fights: false }), { night });
const start = (night, tonight, seed) => {
  const g = Object.assign(game(night, seed), { tonight });
  startNight(g);
  return g;
};

test("there are two different forecasts from night 4, and only of what the player has met", () => {
  for (const night of [1, 2, 3]) assert.deepEqual(offerForecasts(game(night)), []);
  const seen = new Set();
  for (const night of [4, 5, 6, 7, 8, 12]) for (let seed = 1; seed <= 30; seed++) {
    const two = offerForecasts(game(night, seed));
    assert.equal(new Set(two).size, 2);
    for (const id of two) assert.ok(DANGERS[id].from < night, `${id} on night ${night}`);
    two.forEach((id) => seen.add(id));
  }
  assert.equal(seen.size, Object.keys(DANGERS).length);
});

/** What drifts in. There's fog on every rock as well (veil.js), whatever the forecast says. */
const drifting = (g) => g.fog.filter((bank) => !bank.home);

test("the one that's picked comes in force, and the other one stays away", () => {
  const g = game(8);
  g.forecasts = ["fog", "pirates"];
  assert.equal(pickForecast(g, "wind"), false);
  assert.equal(pickForecast(g, "pirates"), true);
  assert.deepEqual([g.tonight, g.forecasts], [{ more: "pirates", none: "fog" }, []]);
  assert.equal(pickForecast(g, "fog"), false);
  startNight(g);
  assert.equal(g.duePirates.length, 3);
  assert.deepEqual(drifting(g), []);
  assert.ok(g.fog.length, "the fog on the rocks is always there");
  assert.equal(start(8, null).duePirates.length, 2);
  assert.equal(start(8, { more: "fog", none: "pirates" }).duePirates.length, 0);
});

test("each danger is more of what it says, or stays away", () => {
  const usual = start(8, null), more = (id) => start(8, { more: id }), none = (id) => start(8, { none: id });
  assert.ok(isThick(more("fog")) && !isThick(usual) && drifting(usual).length);
  assert.deepEqual(drifting(none("fog")), []);
  // A strong one always blows toward the dock, because away from it there's only more time to steer.
  for (let seed = 1; seed < 9; seed++) assert.ok(start(8, { more: "wind" }, seed).wind > Math.abs(usual.wind) * 2);
  assert.ok(none("wind").wind == 0);
  assert.ok(more("sirens").nextSirens < usual.nextSirens && none("sirens").nextSirens === Infinity);
  const bubbles = (tonight) => {
    let all = 0;
    for (let seed = 1; seed <= 40; seed++) playNight({ night: 8, size: WINDOWS.computer, seed, tonight, play: person(), watch: (g, happened) => {
      for (const e of happened) if (e.what === "surfaced") all++, assert.equal(!!e.big, tonight?.more === "monsters");
    } });
    return all;
  };
  // Never none of them: that was so much easier that they were never the ones to pick. With more of them there aren't many more, but they're all big.
  const [fewer, as, extra] = [{ none: "monsters" }, null, { more: "monsters" }].map(bubbles);
  assert.ok(fewer > 0 && fewer < as * 0.85 && extra > as * 0.9, `${fewer}, ${as}, ${extra}`);
});

test("a forecast is for one night, and a new run starts without one", () => {
  let most = 0;
  for (const seed of [1, 2, 3]) {
    const picked = [];
    playRun({ size: WINDOWS.computer, seed, forecast: (g) => {
      assert.equal(g.tonight, null);
      picked.push(g.night);
      return g.forecasts[1];
    } });
    // Once the sea monster is on his side there can be a night without two to pick from.
    assert.ok(picked.every((night, i) => (i ? night > picked[i - 1] : night === 4)), `${picked}`);
    most = Math.max(most, picked.length);
  }
  assert.ok(most > 1);
});

test("only a whole pair of forecasts is taken from another version of the game", () => {
  assert.deepEqual(knownForecasts(["fog", "wind"]), ["fog", "wind"]);
  for (const bad of [undefined, [], ["fog"], ["fog", "fog"], ["fog", "hail"], "fog"]) assert.deepEqual(knownForecasts(bad), []);
});

test("big sea monsters cost boats, minding their bubbles is still worth it, and once one is fed there are only smaller ones", () => {
  const lost = (more, play = {}) => Object.values(WINDOWS).reduce((sum, size) => sum + shareLost({ night: 6, size, has: { dock: 1 }, play: person(play), ...more }, 60), 0) / 3;
  const usual = lost({}), big = lost({ tonight: { more: "monsters" } }), ignored = lost({ tonight: { more: "monsters" } }, { dodges: false });
  assert.ok(big > usual + 0.03 && ignored > big + 0.08, `${usual} as usual, ${big} with big ones, and ${ignored} for somebody who doesn't look at the bubbles`);
  for (const [eased, tamed, is] of [[{}, 0, true], [{ monsters: 1 }, 0, false], [{}, 1, false]]) {
    const g = start(6, { more: "monsters" }, 2);
    Object.assign(g, { eased, tamed, nextMonster: 0, duePirates: [0] });
    for (let i = 0; i < 1200 && !g.monsters.length; i++) step(g, 1 / 30);
    if (!tamed) assert.ok(g.monsters.length);
    for (const m of g.monsters) assert.ok(!!m.big === is && m.rise >= 3 && !reaches(m, g.place.dock.x, g.place.dock.y, 4));
  }
});
