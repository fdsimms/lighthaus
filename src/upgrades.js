// The upgrades: what there is, which three are offered in the morning, and which ones a run adds for the runs after it.
//
// Every run starts with none. What lasts is `found`: the ones that can be offered from now on (the owner's choice, 28 December
// 2026, over permanent boosts, which would make the first nights too easy after a few runs).
// What each one does is in sea.js, where `has` asks how many of it the player holds.

/**
 * `from` is the first night it's any use on.
 * `hidden` ones have to be found.
 */
export const UPGRADES = {
  rudder: { name: "New rudders", does: "Boats turn to the light faster." },
  rope: { name: "Longer rope", does: "One throw pulls in two boats." },
  bell: { name: "Bell", does: "Ring it once a night, and every ship stops for 5 seconds." },
  dock: { name: "Dock lamp", does: "Boats near the dock come in by themselves." },
  watch: { name: "Lookouts", does: "Boats slow down when there's a rock ahead." },
  dynamite: { name: "Dynamite boat", does: "Once a night, send it out and lead it into a rock to blow it up.", from: 3 },
  box: { name: "Toolbox", does: "The oil, rope and key are back every morning." },
  rings: { name: "Life rings", does: "Sailors wait all night, and boats reach them from farther away.", from: 2 },
  red: { name: "Red lens", does: "Light on bubbles scares the monster away.", from: 2, hidden: true },
  loot: { name: "Treasure", does: "Every second pirate ship you wreck gets you back a used tool.", from: 3, hidden: true },
  horn: { name: "Foghorn", does: "In the dark, boats sail straight on instead of toward a rock.", hidden: true },
  nets: { name: "Bigger nets", does: "A fishing boat comes every night. A full catch gets your tools back.", from: 5, hidden: true },
  wax: { name: "Beeswax", does: "Your sailors plug their ears. Only pirates hear the sirens.", from: 6, hidden: true },
  spare: { name: "Spare boat", does: "You can lose one more boat.", hidden: true },
  rescue: { name: "Rescue boat", does: "Once a night, lead it to sailors in the water and back.", from: 2, hidden: true },
  decoy: { name: "Decoy boat", does: "Pirates chase it into rocks, or take it and leave. It stays out.", from: 3, hidden: true },
  lightship: { name: "Lightship", does: "Send it out, and it stays. Two boats a night can wait at it.", from: 2, hidden: true },
};
const IDS = Object.keys(UPGRADES);

/** 1 if the player has it in this run, and 0 if not. */
export const has = (game, id) => game.has[id] ?? 0;

/** Only the ones there are, for a list that was kept by another version of the game. */
export const known = (ids) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => IDS.includes(id));

/** A spare boat is for a run that lost boats end (supplies.js). */
const canHave = (game, id) => !has(game, id) && !(id === "spare" && game.supplies !== null);

/** Up to `count` different ones out of a list, in any order. */
function some(game, ids, count) {
  const left = [...ids], out = [];
  while (left.length && out.length < count) out.push(...left.splice(Math.floor(game.random() * left.length), 1));
  return out;
}

/** The three to pick from before tonight. Fewer once there aren't three left. */
export function offerThree(game) {
  return some(game, IDS.filter((id) => (!UPGRADES[id].hidden || game.found.includes(id)) && (UPGRADES[id].from ?? 1) <= game.night && canHave(game, id)), 3);
}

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
