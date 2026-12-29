import assert from "node:assert/strict";
import { test } from "node:test";
import { inFog, rollIn } from "../src/fog.js";
import { placeFor } from "../src/place.js";
import { isHidden, moveTo, newGame, seenFrom, startNight, step } from "../src/sea.js";
import { person, playNight, seeded, shareLost, WINDOWS } from "./player.js";

const THICK = { more: "fog", none: "wind" };
function start({ size = WINDOWS.computer, night = 8, seed = 1, tonight = null, eased = {} } = {}) {
  const game = Object.assign(newGame(placeFor(...size), seeded(seed)), { night, tonight, eased, endless: true });
  startNight(game);
  return game;
}

test("there's no fog before night 7, or when the forecast says so, and more of it when it's thick", () => {
  assert.deepEqual(start({ night: 6 }).fog, []);
  assert.deepEqual(start({ tonight: { more: "wind", none: "fog" } }).fog, []);
  for (const size of Object.values(WINDOWS)) {
    const usual = start({ size, night: 7 }).fog.length, thick = start({ size, tonight: THICK }).fog.length;
    assert.ok(usual >= 2 && thick > usual, `${usual}, ${thick}`);
  }
});

test("every rock can be seen for a while before the fog gets there, and again once it has moved on", () => {
  for (const [name, size] of Object.entries(WINDOWS)) for (const tonight of [null, THICK]) {
    let hidden = 0, all = 0, longest = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const game = start({ size, seed, tonight }), since = new Map();
      assert.ok(game.fog.every((bank) => bank.x + bank.rx <= 1 || bank.x - bank.rx >= game.place.edge - 1), "it starts outside");
      while (game.clock < 60) {
        step(game, 1 / 30);
        for (const rock of game.rocks) {
          const now = isHidden(game, rock);
          if (now && !since.has(rock)) since.set(rock, game.clock);
          if (!now && since.delete(rock)) hidden++;
          if (now) longest = Math.max(longest, game.clock - since.get(rock));
          if (now) assert.ok(game.clock > 2, `${name}, after ${game.clock}`);
          all++;
        }
      }
    }
    assert.ok(all && hidden > 40, `${name}: ${hidden}`);
    assert.ok(longest < 35, `${name}: ${longest}`);
  }
});

test("it comes from where the wind does", () => {
  for (let seed = 1; seed <= 8; seed++) {
    const game = start({ seed });
    assert.ok(game.wind && game.fog.every((bank) => Math.sign(bank.vx) === Math.sign(game.wind)));
  }
});

test("only a clean lens shows the rocks in it, and only where the light is", () => {
  for (const eased of [{}, { fog: 1 }]) for (const tonight of [null, THICK]) {
    const game = start({ eased, tonight }), [rock] = game.rocks, other = { x: rock.x + 90, y: rock.y, r: 6 };
    assert.ok(game.fog.length, "a clean lens doesn't blow it away");
    game.fog = [rock, other].map(({ x, y }) => ({ x, y, rx: 30, ry: 15, vx: 0, seed: 1 }));
    assert.ok(isHidden(game, rock) && isHidden(game, other));
    Object.assign(game, { shining: true, lit: true, aim: { x: rock.x, y: rock.y } });
    assert.deepEqual([isHidden(game, rock), isHidden(game, other)], [!eased.fog, true]);
  }
  assert.equal(start({ eased: { fog: 1 } }).fog.length, start().fog.length);
});

test("boats see the light just as far in it", () => {
  assert.deepEqual(seenFrom(start({ tonight: THICK })), seenFrom(start({ tonight: { more: "wind", none: "fog" } })));
});

test("it's still over the same rocks in a window of another size", () => {
  const game = start(), [rock] = game.rocks;
  game.fog = [{ x: rock.x, y: rock.y, rx: 20, ry: 10, vx: 5, seed: 1 }];
  moveTo(game, placeFor(1000, 700));
  assert.ok(inFog(game, rock.x, rock.y));
});

test("the icy sea has none", () => {
  const game = newGame(placeFor(...WINDOWS.computer), seeded(1), { icy: true });
  startNight(game);
  assert.deepEqual([game.fog, rollIn(Object.assign(game, { night: 3 }))], [[], []]);
});

test("remembering where the rocks are brings in more boats than forgetting them", () => {
  const lost = (forgets) => Object.values(WINDOWS).reduce((sum, size) => sum + shareLost({ night: 8, size, tonight: THICK, play: person({ forgets }) }, 60), 0) / 3, remembers = lost(0.2), all = lost(1);
  assert.ok(all > remembers + 0.04, `${all} and ${remembers}`);
  // And without any fog there's nothing to forget.
  const clear = [0.2, 1].map((forgets) => playNight({ night: 5, size: WINDOWS.computer, seed: 4, play: person({ forgets }) }));
  assert.equal(clear[0].lost, clear[1].lost);
});
