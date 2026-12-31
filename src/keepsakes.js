// What a keeper leaves behind when he sails home (the owner's idea, 30 December 2026): one of three things, which stays for every keeper after him. It only changes how the island looks, so no
// night gets easier. What was left is kept outside the run (saves.js), and how the lighthouse is painted and which hat he has on are picked in the log (log.js). This never draws or touches the page: keepsakeart.js draws them, and keepsakepage.js is where one is picked.

export const KEEPSAKES = {
  lanterns: { name: "Paper lanterns", says: "They light up at night." },
  figurehead: { name: "A ship's figurehead", says: "On the lighthouse, looking out to sea." },
  whale: { name: "A painted whale", says: "On the rock below the lighthouse." },
  room: { name: "A room in the rock", says: "There's a light on at night." },
  puffins: { name: "Two puffins", says: "They have a perch beside the lamp." },
  vane: { name: "A squid weathervane", says: "It turns with the wind." },
  model: { name: "A tiny lighthouse", says: "On the beach, with a light of its own." },
  glass: { name: "Colored windows", says: "A fish and a sunset, in the cottage." },
};
/** How the lighthouse is painted, in any of its colors (paint.js). Any that was left can be picked again in the log, and so can the bands. */
export const PATTERNS = {
  bands: { name: "Bands", says: "What the lighthouse had at first." },
  spiral: { name: "Spiral stripes", says: "Painted on the lighthouse." },
  diamonds: { name: "Diamonds", says: "Painted on the lighthouse." },
  checks: { name: "Checks", says: "Painted on the lighthouse." },
  tentacle: { name: "A tentacle", says: "It winds around the lighthouse." },
};
export const isPattern = (id) => Object.hasOwn(PATTERNS, id);
export const wordsFor = (id) => KEEPSAKES[id] ?? PATTERNS[id];

/** What he can wear instead of his rain hat. It comes from a feat (feats.js), so it's never one of the three. */
export const HATS = { knit: "Sea monster hat" };

/** What's there: the things, the ways to paint the lighthouse that were left, which one it has now, and whether the keeper has the knit hat on. */
export const nothingLeft = () => ({ things: [], painted: [], pattern: "bands", hat: false });
/** Only what there is, for something that was kept by another version of the game. */
export const knownKeepsakes = (kept) => {
  const known = (all, ids) => Object.keys(all).filter((id) => Array.isArray(ids) && ids.includes(id));
  return { things: known(KEEPSAKES, kept?.things), painted: known(PATTERNS, kept?.painted).filter((id) => id !== "bands"), pattern: isPattern(kept?.pattern) ? kept.pattern : "bands", hat: kept?.hat === true };
};
/** Whether the lighthouse can be painted like that: it has always had its bands. */
export const hasPattern = ({ painted }, id) => id === "bands" || painted.includes(id);
/** How many there are to leave, and how many of them were. */
export const ALL_KEEPSAKES = [...Object.keys(KEEPSAKES), ...Object.keys(PATTERNS).filter((id) => id !== "bands")];
export const wasLeft = ({ things, painted }, id) => things.includes(id) || painted.includes(id);

/**
 * Which three he can pick from, out of what isn't there yet: two things and another way to paint the lighthouse, or more of the one when there are hardly any left of the other. There are fewer
 * once nearly everything is there, and none when all of it is.
 */
export function offerKeepsakes({ keepsakes, random }) {
  const kept = keepsakes ?? nothingLeft(), mixed = (ids) => {
    const left = ids.filter((id) => !wasLeft(kept, id) && id !== kept.pattern);
    return Array.from({ length: left.length }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
  };
  const things = mixed(Object.keys(KEEPSAKES)), looks = mixed(ALL_KEEPSAKES.filter(isPattern)), many = Math.min(looks.length, Math.max(1, 3 - things.length));
  return [...things.slice(0, 3 - many), ...looks.slice(0, many)];
}

/** It's there from now on, and the lighthouse is painted like that right away. Answers whether it wasn't there before. */
export function leaveBehind(game, id) {
  const kept = (game.keepsakes ??= nothingLeft());
  if (!ALL_KEEPSAKES.includes(id) || wasLeft(kept, id)) return false;
  if (isPattern(id)) kept.painted.push(id), (kept.pattern = id);
  else kept.things.push(id);
  return true;
}
