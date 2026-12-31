// Who gets an intro (meet.js) the first time that they turn up, and what the card at the end of it says. That's where it's explained what they do (the owner's idea, 31 December 2026).
import { isFighting } from "./kaiju.js";
import { isWarning } from "./lens.js";
import { LANTERNS, singing } from "./sea.js";
import { has } from "./upgrades.js";

/** All of it is on the screen, not only its bow. */
const isThere = ({ place }, { x, y }) => x > 9 && x < place.W - 9 && y > place.horizon + 7;
const out = (game, list) => list.find((one) => !one.sunk && !one.docked && isThere(game, one));

/** Where somebody like that is right now, in the order that they'd be shown in. Boats wait until the sirens are done, because what their cards say isn't true before that. A sea monster is shown while there are only bubbles, because that's when there's something to do about it. */
const WHERE = {
  boat: (game) => !singing(game) && out(game, game.boats.filter((b) => !b.fishing && !b.load && !b.ferry && !b.who)),
  fishing: (game) => !singing(game) && out(game, game.boats.filter((b) => b.fishing)),
  monster: (game) => !game.tamed && game.monsters.find((m) => m.t > 0.6 && m.t < m.rise - 1),
  squid: (game) => game.packs.find((pack) => pack.t > 1 && !pack.gone && isThere(game, pack)),
  pirates: (game) => out(game, game.pirates),
  sirens: (game) => singing(game) && game.sirens.rock,
  balloonist: (game) => out(game, game.drift.filter(({ who }) => who === "balloonist")),
};
/** The first one that isn't in `met` yet, and where. Nobody gets in the way of the fight with the kaiju. */
export function whoIsNew(game, met) {
  if (game.mode !== "play" || isFighting(game)) return null;
  for (const [who, where] of Object.entries(WHERE)) {
    const at = !met.has(who) && where(game);
    if (at) return { who, at };
  }
  return null;
}
/** What an evening doesn't have to explain when there are intros (`NEW`, nightwords.js). */
export const EXPLAINED = ["boats", "monsters", "pirates", "fish", "sirens"];

/** With a warning lens they flee from the light. Without a game it's the lens that everybody starts with. */
const CARDS = {
  boat: (pushes) => ({ name: "Boat", says: pushes ? ["It flees from your light.", "Push it around the rocks and to the dock, from behind.", "It brings supplies."] : ["Hold on the water to shine the light, and it sails there.", "Lead it around the rocks to the dock.", "It brings supplies."] }),
  fishing: (pushes) => ({ name: "Fishing boat", says: [`${pushes ? "Push" : "Lead"} it to the jumping fish first. It stays there until its nets are full.`, `Then ${pushes ? "push" : "lead"} it to the dock. Its fish are worth extra oil.`, "Keep pirates away from it while it fishes."] }),
  monster: (pushes) => ({ name: "Sea monster", says: ["Bubbles mean that it's coming up.", pushes ? "Shine the light on the bubbles to scare it away." : "Steer your boats away from the bubbles.", "It sinks whatever it can reach, and that goes for pirates too."] }),
  squid: (pushes) => ({ name: "Squid", says: pushes ? ["They go after your boats in the dark, and pull them under.", "Shine the light right on the squid to scare them off.", "When they're far from every boat, they lose track and leave."] : ["They come to your light, and see it from farther away than boats do.", "While the light is on a boat, they grab the boat and pull it under.", "Shine the light somewhere else, and lead them far away from your boats."] }),
  pirates: (pushes) => ({ name: "Pirates", says: ["They go after your boats, and sink them.", pushes ? "They flee from your light too, so push them onto a rock." : "They follow your light too, so lead them onto a rock."] }),
  sirens: (pushes, wax) => ({ name: "Sirens", says: wax ? ["They sing, and whoever hears them sails onto the rocks.", "Your boats can't hear them, but pirates can."] : [`While they sing, boats sail to them and don't ${pushes ? "flee from" : "follow"} your light.`, "Shine it on the sirens until they leave."] }),
  balloonist: () => ({ name: "Balloonist", says: ["His balloon came down in the sea.", "Get a boat to him, and he'll live on your island.", `By day he can put up lanterns, and then boats steer around the ${LANTERNS} farthest rocks.`] }),
};
export const MEETS = Object.keys(CARDS);
export const cardOf = (who, game = null) => CARDS[who](!!game && isWarning(game), !!game && has(game, "wax"));
