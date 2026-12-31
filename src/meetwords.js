// Who gets an intro (meet.js) the first time that they turn up, and what the card at the end of it says. That's where it's explained what they do (the owner's idea, 31 December 2026).
import { upOf } from "./comings.js";
import { isAwake } from "./cachalot.js";
import { COOKED } from "./day.js";
import { isOn, much } from "./forecasts.js";
import { COOKS_DINNER, inOil } from "./oilwords.js";
import { isAlone } from "./kaiju.js";
import { isWarning } from "./lens.js";
import { areFed } from "./puffins.js";
import { isDragged, LANTERNS, singing } from "./sea.js";
import { has, UPGRADES } from "./upgrades.js";

/** All of it is on the screen, not only its bow. */
const isThere = ({ place }, { x, y }) => x > 13 && x < place.W - 13 && y > place.horizon + 7;
/** Somebody who can move in: on a boat of their own, or holding on to something. */
const comes = (who, own) => (game) => (own ? !singing(game) && out(game, game.boats.filter((b) => b.who === who)) : out(game, game.drift.filter((one) => one.who === who && upOf(one) === 1)));
/** One of the player's own, once it's out. Powder kegs aren't boats. */
const own = (kind) => (game) => !game.dusk && out(game, game.specials.filter((s) => s.kind === kind && !s.keg && !s.takenBy));
const out = (game, list) => list.find((one) => !one.sunk && !one.docked && isThere(game, one));

/** Where somebody like that is right now, in the order that they'd be shown in. Boats wait until the sirens are done, because what their cards say isn't true before that. A sea monster is shown while there are only bubbles, because that's when there's something to do about it. */
const WHERE = {
  boat: (game) => !singing(game) && out(game, game.boats.filter((b) => !b.fishing && !b.load && !b.ferry && !b.who)),
  fishing: (game) => !singing(game) && out(game, game.boats.filter((b) => b.fishing)),
  monster: (game) => !game.tamed && game.monsters.find((m) => m.t > 0.6 && m.t < m.rise - 1),
  squid: (game) => game.packs.find((pack) => pack.t > 1 && !pack.gone && isThere(game, pack)),
  // Once all of her is up.
  whale: (game) => isAwake(game.cachalot) && isThere(game, game.cachalot) && game.cachalot,
  // Over the place already, because that's what there is to see.
  puffins: (game) => game.flock?.over && game.flock.near > 0.9 && isThere(game, game.flock) && game.flock,
  pirates: (game) => out(game, game.pirates),
  sirens: (game) => singing(game) && game.sirens.rock,
  cook: comes("cook", true), carpenter: comes("carpenter"), pirate: comes("pirate"), balloonist: comes("balloonist"), singer: comes("singer", true),
  // The one with food for the cook has no upgrade to show. What it brings is said when it comes (`FOOD_BOAT`, oilwords.js).
  load: (game) => !singing(game) && out(game, game.boats.filter((b) => b.load && b.load !== "food")),
  // As soon as it's more than a speck on the horizon.
  ferry: (game) => !singing(game) && out(game, game.boats.filter((b) => b.ferry && b.y > game.place.horizon + 13)),
  dynamite: own("dynamite"), rescue: own("rescue"), decoy: own("decoy"), lightship: own("lightship"),
};
/** Their cards say what to do about them, so these come right away. All the others wait while a boat is about to hit something, because that's a bad moment to look at anything else. */
const HURRY = ["monster", "squid", "pirates", "sirens"];
/** The first one that isn't in `met` yet, and where. Nobody gets in the way of the fight with the kaiju. */
export function whoIsNew(game, met) {
  // Not in a fight, or right over the end of one either.
  if (game.mode !== "play" || isAlone(game) || (game.kaiju && game.clock - game.restFrom < REST)) return null;
  const busy = game.boats.some((b) => b.warn && !b.sunk && !b.docked);
  for (const [who, where] of Object.entries(WHERE)) {
    const at = !met.has(who) && !(busy && !HURRY.includes(who)) && where(game);
    if (at) return { who, at };
  }
  return null;
}
/** Whether whoever got an intro is still out there, for the name over them. */
export const isStillOut = (game, one) => !one.sunk && !one.docked && !one.gone && (game.sirens?.rock === one || game.cachalot === one || (game.flock === one && one.out) || [game.boats, game.specials, game.pirates, game.monsters, game.packs, game.drift].some((list) => list.includes(one)));
const isDue = (id) => (game) => isOn(game, id) && much(game, id) > 0;
/** Whether they may turn up on the night that has just started. People aren't here: `dueGuests` has them. */
const COMES = {
  boat: () => true, fishing: (game) => !!game.fish, monster: (game) => isOn(game, "monsters") && !game.tamed, // One can still come after it was fed.
  squid: isDue("squid"), whale: (game) => isDue("squid")(game) && isDue("whale")(game), puffins: areFed, pirates: isDue("pirates"), sirens: isDue("sirens"),
  load: (game) => !!game.load, ferry: (game) => !!game.shipAt,
  ...Object.fromEntries(["dynamite", "rescue", "decoy", "lightship"].map((kind) => [kind, (game) => has(game, kind)])),
};
/** These two have scenes of their own in the fight (kaijuwords.js), and those come up once, too. */
export const FOES = ["kaiju", "ship"];
/** For how many seconds nobody gets one after the kaiju is beaten. */
const REST = 5;
/** Everybody who may, so that only their pictures are loaded. */
export const whoComes = (game) => MEETS.filter((who) => COMES[who]?.(game) ?? game.dueGuests.some((one) => one.who === who));
/** What an evening leaves to an intro when there's one tonight (`NEW`, nightwords.js), and whose. */
export const EXPLAINS = { boats: "boat", monsters: "monster", pirates: "pirates", fish: "fishing", sirens: "sirens", lightship: "lightship" };

/** With a warning lens they flee from the light. Without a game it's the lens that everybody starts with. */
const CARDS = {
  boat: (pushes) => ({ name: "Boat", says: pushes ? ["It flees from your light.", "Push it around the rocks and to the dock, from behind.", "It brings supplies."] : ["Hold on the water to shine the light, and it sails there.", "Lead it around the rocks to the dock.", "It brings supplies."] }),
  fishing: (pushes) => ({ name: "Fishing boat", says: [`${pushes ? "Push" : "Lead"} it to the jumping fish first. It stays there until its nets are full.`, `Then ${pushes ? "push" : "lead"} it to the dock. Its fish are worth extra oil.`, "Keep pirates away from it while it fishes."] }),
  monster: (pushes) => ({ name: "Sea monster", says: ["Bubbles mean that it's coming up.", pushes ? "Shine the light on the bubbles to scare it away." : "Steer your boats away from the bubbles.", "It sinks whatever it can reach, and that goes for pirates too."] }),
  squid: (pushes) => ({ name: "Squid", says: pushes ? ["They go after your boats in the dark, and pull them under.", "Shine the light right on the squid to scare them off.", "When they're far from every boat, they lose track and leave."] : ["They come to your light, and see it from farther away than boats do.", "While the light is on a boat, they grab the boat and pull it under.", "Shine the light somewhere else, and lead them far away from your boats."] }),
  whale: (pushes) => ({ name: "Whale", says: ["She comes up when there are squid, and she eats them.", pushes ? "She flees from your light, and so do the squid, so push them to her." : "She follows your light, and so do the squid, so bring them together.", "When squid are close to her, she goes after them by herself.", "The squid that she eats don't come back."] }),
  puffins: () => ({ name: "Puffins", says: ["You fed them, so they're on watch.", "They circle over the place where danger is about to come.", "Keep your boats away from there."] }),
  pirates: (pushes) => ({ name: "Pirates", says: ["They go after your boats, and sink them.", pushes ? "They flee from your light too, so push them onto a rock." : "They follow your light too, so lead them onto a rock."] }),
  sirens: (pushes, wax) => ({ name: "Sirens", says: wax ? ["They sing, and whoever hears them sails onto the rocks.", "Your boats can't hear them, but pirates can."] : [`While they sing, boats sail to them and don't ${pushes ? "flee from" : "follow"} your light.`, "Shine it on the sirens until they leave."] }),
  cook: () => ({ name: "Cook", says: ["He's looking for a home.", "Bring his houseboat in, and he'll live on your island.", `By day he can make soup, and that's ${COOKED} more supply.`] }),
  carpenter: () => ({ name: "Carpenter", says: ["Her boat sank an hour ago, and she has built a porch out of it.", "Get another boat to her, and she'll live on your island.", "By day she can help you in the shed, and then what you make needs one part less."] }),
  pirate: () => ({ name: "Retired pirate", says: ["She's done with it all.", "Get a boat to her, and she'll live on your island.", "By day she can have a word with the others, and then the first boat they catch gets away."] }),
  balloonist: () => ({ name: "Balloonist", says: ["His balloon came down in the sea.", "Get a boat to him, and he'll live on your island.", `By day he can put up lanterns, and then boats steer around the ${LANTERNS} farthest rocks.`] }),
  singer: () => ({ name: "Singer", says: ["She sings very loud and very badly, and she thinks it's lovely.", "Bring her boat in, and she'll live on your island.", "By day you can ask her to sing from the rocks, and she drowns the sirens out.", "Then only boats close to the sirens hear them."] }),
  // What's on it isn't the same every time.
  load: (pushes, wax, boat) => ({ name: "Upgrade boat", says: [`The boat with the green lamp has an upgrade${boat ? `: ${UPGRADES[boat.load].name}` : ""}.`, `${pushes ? "Push" : "Lead"} it to the dock, and it's yours for the rest of the run.`, "It has no supplies, so think about which boat to bring in first."] }),
  ferry: (pushes) => ({ name: "Your ship home", says: ["The ship that you've been waiting for.", `${pushes ? "Push" : "Lead"} it to the dock like any other boat.`, "Once it's in, you can sail home in the morning."] }),
  // These follow the light with any lens.
  dynamite: (pushes, wax, boat, dragged) => ({ name: "Dynamite boat", says: [dragged ? "Press on it and drag it." : "It follows your light.", `${dragged ? "Get" : "Lead"} it into a rock, a sea monster or pirates, and it blows them up.`, "Keep your other boats away from it.", "You can send one out every night."] }),
  rescue: () => ({ name: "Rescue boat", says: ["It follows your light.", "Lead it to sailors in the water, and then back to the dock.", "You can send it out every night."] }),
  decoy: () => ({ name: "Decoy boat", says: ["Pirates think it's full of gold, and they chase it instead of your boats.", "Lead it away from the dock with your light, and leave it behind some rocks.", "If they catch it, they take it and go home."] }),
  lightship: () => ({ name: "Lightship", says: ["Every night it's out at sea, all by itself.", "Two boats can wait at it. They come in when it's morning.", "Your light can move it, too."] }),
};
export const MEETS = Object.keys(CARDS);
/** `at` is the one that it's about, when there is one. */
export function cardOf(who, game = null, at = null) {
  const card = CARDS[who](!!game && isWarning(game), !!game && has(game, "wax"), at, !!game && isDragged(game, { kind: who }));
  if (!game?.oily) return card;
  return { ...card, says: who === "cook" ? [...card.says.slice(0, -1), COOKS_DINNER] : card.says.map(inOil) };
}
