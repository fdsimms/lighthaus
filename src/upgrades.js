// The upgrades: what there is, which three are offered in the morning, and which ones a run adds for the runs after it.
//
// Every run starts with none. What lasts is `found`: the ones that can be offered from now on (the owner's choice, 28 December
// 2026, over permanent boosts, which would make the first nights too easy after a few runs).
// What each one does is in sea.js, where `has` asks how many of it the player holds.

/**
 * `most` is how many of it one run can have, and `again` is what the second one does. `from` is the first night it's any use on.
 * `hidden` ones have to be found.
 */
export const UPGRADES = {
  beam: { name: "Wider beam", does: "The light is wider.", again: "The light gets wider again.", most: 2 },
  rope: { name: "Longer rope", does: "One throw pulls in two boats." },
  bell: { name: "Bell", does: "Ring it once a night, and every ship stops for 5 seconds." },
  dock: { name: "Dock lamp", does: "Boats near the dock come in by themselves." },
  watch: { name: "Lookouts", does: "Boats slow down when there's a rock ahead." },
  rocks: { name: "Dynamite", does: "There are 2 fewer rocks every night.", again: "Another 2 fewer rocks every night.", from: 3, most: 2 },
  box: { name: "Toolbox", does: "The oil, rope and key are back every morning." },
  rings: { name: "Life rings", does: "Sailors wait all night, and boats reach them from farther away.", from: 2 },
  red: { name: "Red lens", does: "Light on bubbles scares the monster away.", from: 2, hidden: true },
  loot: { name: "Treasure", does: "Wreck a pirate ship on a rock, and get back a tool you used.", from: 3, hidden: true },
  horn: { name: "Foghorn", does: "In the dark, boats sail straight on instead of toward a rock.", hidden: true },
  nets: { name: "Bigger nets", does: "A fishing boat comes every night. A full catch gets your tools back.", from: 5, hidden: true },
  wax: { name: "Beeswax", does: "Your sailors plug their ears. Only pirates hear the sirens.", from: 6, hidden: true },
  spare: { name: "Lifeboat", does: "You can lose one more boat.", hidden: true },
};
const IDS = Object.keys(UPGRADES);

/** How many of this one the player holds. */
export const has = (game, id) => game.has[id] ?? 0;

/** What this one would do for the player now. */
export const doesNow = (game, id) => (has(game, id) && UPGRADES[id].again) || UPGRADES[id].does;

/** Only the ones there are, for a list that was kept by another version of the game. */
export const known = (ids) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => IDS.includes(id));

const canHave = (game, id) => has(game, id) < (UPGRADES[id].most ?? 1);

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
