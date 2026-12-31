// The upgrades: what there is, which three can be made in a day, and which ones a run adds for the runs after it.
//
// Every run starts with none. What lasts is `found`: the ones that can be offered from now on (the owner's choice, 28 December
// 2026, over permanent boosts, which would make the first nights too easy after a few runs). Runs may keep other things too (30 December 2026; ruin.js).
// What each one does is in sea.js, where `has` asks how many of it the player holds.

import { isWarning } from "./lens.js";

/**
 * `from` is the first night it's any use on.
 * `needs` is what it's made of in the shed (day.js).
 * `hidden` ones have to be found.
 * `trial` ones are only on the test page so far (29 December 2026). Each gives something and takes something away, so that a whole run is played another way,
 * where the others mostly make it safer. No run finds them, and the log doesn't know them. The shed doesn't make them either, but for the next ones, and only
 * in a run that was set up on the test page.
 * `with` is the upgrade that one goes with. Once the player has that, one of the three in the shed is always one that goes with it, so a run can be
 * built around it (the owner's idea, 29 December 2026: "dynamite runs").
 */
export const UPGRADES = {
  rudder: { name: "New rudders", does: "Boats turn faster.", needs: ["plank", "iron"] },
  rope: { name: "Longer rope", does: "One throw pulls in two boats.", needs: ["rope", "rope"] },
  bell: { name: "Bell", does: "Ring it once a night, and every ship stops for 5 seconds.", needs: ["iron", "rope"] },
  dock: { name: "Dock lamp", does: "Boats near the dock come in by themselves.", needs: ["iron", "glass"] },
  watch: { name: "Lookouts", does: "Boats slow down when there's a rock ahead.", needs: ["plank", "glass"] },
  dynamite: { name: "Dynamite boat", does: "Once a night, send it out and lead it into a rock to blow it up.", needs: ["plank", "plank", "iron"], from: 3 },
  box: { name: "Toolbox", does: "The oil and the rope are back every morning.", needs: ["plank", "plank"] },
  rings: { name: "Life rings", does: "Sailors wait all night, and boats reach them from farther away.", needs: ["plank", "rope"], from: 2 },
  red: { name: "Red lamp", does: "Light on bubbles scares the monster away.", needs: ["glass", "glass"], from: 2, hidden: true },
  loot: { name: "Treasure", does: "Every second pirate ship you wreck gets you back a used tool.", needs: ["rope", "rope", "iron"], from: 3, hidden: true },
  horn: { name: "Foghorn", does: "In the dark, boats sail straight on instead of toward a rock.", needs: ["iron", "iron"], hidden: true },
  nets: { name: "Bigger nets", does: "A fishing boat comes every night. A full catch gets your tools back.", needs: ["rope", "rope", "plank"], from: 5, hidden: true },
  wax: { name: "Beeswax", does: "Your sailors plug their ears. Only pirates hear the sirens.", needs: ["glass", "rope"], from: 6, hidden: true },
  spare: { name: "Spare boat", does: "One more boat brings supplies every night.", needs: ["plank", "plank", "plank"], hidden: true },
  rescue: { name: "Rescue boat", does: "Once a night, lead it to sailors in the water and back.", needs: ["plank", "rope", "iron"], from: 2, hidden: true },
  decoy: { name: "Decoy boat", does: "Pirates chase it into rocks, or take it and leave. It stays out.", needs: ["plank", "plank", "rope"], from: 3, hidden: true },
  lightship: { name: "Lightship", does: "Every night it's out at sea. Two boats can wait at it until morning.", needs: ["plank", "plank", "glass"], from: 2, hidden: true },
  giant: { name: "Giant lamp", does: "Twice as wide, and it shows boats the rocks. It uses 3 times the oil.", trial: true },
  heavy: { name: "Full holds", does: "Boats bring 8 supplies instead of 4, but they're slow to turn.", trial: true },
  blast: { name: "Big blast", does: "It reaches twice as far, and the rocks stay gone. That brings pirates.", needs: ["iron", "glass"], from: 3, trial: true, with: "dynamite" },
  kegs: { name: "Powder kegs", does: "Every pirate ship that sinks leaves a keg to lead into something.", needs: ["plank", "rope"], from: 3, trial: true, with: "dynamite" },
};
const IDS = Object.keys(UPGRADES);
export const TRIALS = IDS.filter((id) => UPGRADES[id].trial);

/** 1 if the player has it in this run, and 0 if not. */
export const has = (game, id) => game.has[id] ?? 0;

/** Only the ones there are, for a list that was kept by another version of the game. */
export const known = (ids) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => IDS.includes(id));

/** Nothing more has to scare the sea monster away once it's on the keeper's side (day.js), or with a warning lens. */
const canHave = (game, id) => !has(game, id) && !(id === "red" && (game.tamed || isWarning(game)));

/** Up to `count` different ones out of a list, in any order. */
function some(game, ids, count) {
  const left = [...ids], out = [];
  while (left.length && out.length < count) out.push(...left.splice(Math.floor(game.random() * left.length), 1));
  return out;
}

/** All that the shed could make today, and in `more` the ones that go with one there is. `trials` is a run from the test page. */
function couldMake(game) {
  const can = IDS.filter((id) => (UPGRADES[id].from ?? 1) <= game.night && canHave(game, id)), more = game.trials ? can.filter((id) => has(game, UPGRADES[id].with)) : [];
  const usual = can.filter((id) => !UPGRADES[id].trial && (!UPGRADES[id].hidden || game.found.includes(id)));
  return { more, usual };
}
/** The three that the shed can make today. Fewer once there aren't three left. */
export function offerThree(game) {
  const { more, usual } = couldMake(game);
  return more.length ? some(game, [...some(game, more, 1), ...some(game, usual, 2)], 3) : some(game, usual, 3);
}

/** Whether there's any left to get. */
export const anyLeft = (game) => Object.values(couldMake(game)).some((ids) => ids.length > 0);

/** Takes one of the ones on offer. Answers whether it was one of them. */
export function choose(game, id) {
  if (!game.offer.includes(id)) return false;
  game.has[id] = has(game, id) + 1;
  game.offer = [];
  return true;
}

/** At the end of a run: one more that can be offered from now on, and two when it was the longest run yet. Ones for something they've met come first. */
export function findNew(game, longest) {
  const left = IDS.filter((id) => UPGRADES[id].hidden && !game.found.includes(id)), met = left.filter((id) => (UPGRADES[id].from ?? 1) <= game.night);
  const count = longest ? 2 : 1, first = some(game, met, count), found = [...first, ...some(game, left.filter((id) => !met.includes(id)), count - first.length)];
  game.found = [...game.found, ...found];
  return found;
}
