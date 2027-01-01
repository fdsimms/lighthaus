// A night that nobody plays, for an intro that's played from its button on the test page: it goes on by itself until that one is there. So the picture can start and end with the little one in
// the game, as it does in a real night. Without it the buttons only had the close-ups, and nothing led up to them. It never touches the page.
import { MEETS, whoIsNew } from "./meetwords.js";
import { PEOPLE } from "./people.js";
import { shore } from "./place.js";
import { newGame, startNight, step, useTool } from "./sea.js";
import { FIGHT, setUp, usual } from "./trying.js";

const NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
/** What there has to be for each of them, `alone` when no other boats have to come, `sent` for the player's own, and what has happened when the ones in the fight get theirs. */
const NIGHTS = {
  boat: { night: 3 }, fishing: { dangers: { fish: 1 } }, monster: { dangers: { monsters: 2 } }, pirates: { dangers: { pirates: 2 } }, sirens: { dangers: { sirens: 2 } }, squid: { dangers: { squid: 1 } }, whale: { dangers: { squid: 1, whale: 1 } }, puffins: { dangers: { monsters: 2 }, puffins: true },
  ...Object.fromEntries(Object.keys(PEOPLE).map((who) => [who, { people: { [who]: "comes" }, alone: true }])),
  load: { dangers: { load: 1 }, alone: true }, ferry: { dangers: { ship: 1 }, alone: true },
  dynamite: { has: ["dynamite"], alone: true, sent: true }, rescue: { has: ["rescue"], alone: true, sent: true }, decoy: { has: ["decoy"], alone: true, sent: true }, lightship: { has: ["lightship"], alone: true },
  kaiju: { ...FIGHT, when: "rose" }, ship: { ...FIGHT, when: "shipComes" },
};
const STEP = 1 / 30, LONG = 60;

/** Whether that's a good moment for a picture of it: well inside the window, not about to hit something, and with no sailors in the water. */
const looksGood = ({ place, adrift }, { x, warn }) => x > place.W * 0.22 && x < place.W * 0.78 && !warn && !adrift.length;

/** One of the player's own boats, already out at sea: nobody is there to lead it. */
function sendOut(game) {
  const { W, horizon, low } = game.place;
  useTool(game, "boat");
  for (let tries = 0; tries < 60; tries++) {
    const x = W * (0.25 + 0.5 * game.random()), y = horizon + (low - horizon) * (0.3 + 0.45 * game.random());
    if (x < shore(game.place, y) - 26 && !game.rocks.some((rock) => Math.hypot(rock.x - x, (rock.y - y) * 1.4) < rock.r + 16)) return void Object.assign(game.specials.at(-1), { x, y });
  }
}

/** Answers `{ game, at }` for that one, or null when it didn't turn up in any of a few nights. */
export function staged(who, place, random = Math.random) {
  const { night = 4, dangers, people, when, alone, has, sent, puffins } = NIGHTS[who], met = new Set(MEETS.filter((id) => id !== who));
  for (const picky of [true, false]) for (let tries = 0; tries < 6; tries++) {
    const game = newGame(place, random);
    setUp(game, { night, from: "night", dangers: { ...NONE, ...dangers }, has, people, puffins, ends: "never" });
    startNight(game);
    // Nobody leads the others, so they'd be on the rocks before a boat that comes late is there.
    if (alone) game.due = [game.load || game.shipAt ? 1 : Infinity];
    if (game.load) game.load.at = 1;
    if (game.shipAt) game.shipAt = 1;
    game.keeper.inside = 60; // He's up at the lamp already.
    for (let t = 0; t < LONG && game.mode === "play"; t += STEP) {
      if (sent && !game.dusk && game.unsent.length) sendOut(game);
      const happened = step(game, STEP), one = when ? happened.some(({ what }) => what === when) && { at: null } : whoIsNew(game, met);
      if (one && (when || !picky || looksGood(game, one.at))) return { game, at: one.at };
    }
  }
  return null;
}
