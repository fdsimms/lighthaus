// What a keeper leaves behind when he sails home (the owner's idea, 30 December 2026): one of three things, which stays for every keeper after him. It only changes how the island looks, so no
// night gets easier. It's only on the test page so far. This never draws or touches the page: keepsakeart.js draws them, and keepsakepage.js is where one is picked.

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
/** How the lighthouse is painted, in any of its colors (paint.js). A new one takes the place of the one before. */
export const PATTERNS = {
  bands: { name: "Bands", says: "What the lighthouse has now." },
  spiral: { name: "Spiral stripes", says: "Painted on the lighthouse." },
  diamonds: { name: "Diamonds", says: "Painted on the lighthouse." },
  checks: { name: "Checks", says: "Painted on the lighthouse." },
  tentacle: { name: "A tentacle", says: "It winds around the lighthouse." },
};
export const isPattern = (id) => id in PATTERNS;
export const wordsFor = (id) => KEEPSAKES[id] ?? PATTERNS[id];

/** What's there: the things, how the lighthouse is painted, and whether the keeper has the knit hat on. He'd get that from the sea monster, so it's never one of the three. */
export const nothingLeft = () => ({ things: [], pattern: "bands", hat: false });
/** Only what there is, for something that was kept by another version of the game. */
export const knownKeepsakes = (kept) => ({
  things: Array.isArray(kept?.things) ? Object.keys(KEEPSAKES).filter((id) => kept.things.includes(id)) : [],
  pattern: isPattern(kept?.pattern) ? kept.pattern : "bands",
  hat: kept?.hat === true,
});

/** Which three he can pick from: two things that aren't there yet and another way to paint the lighthouse, and more of those once there are hardly any things left. The bands aren't one, because it had them. */
export function offerKeepsakes({ keepsakes, random }) {
  const { things, pattern } = keepsakes ?? nothingLeft(), draw = (ids, many) => {
    const left = [...ids];
    return Array.from({ length: Math.min(many, left.length) }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
  };
  const some = draw(Object.keys(KEEPSAKES).filter((id) => !things.includes(id)), 2);
  return [...some, ...draw(Object.keys(PATTERNS).filter((id) => id !== "bands" && id !== pattern), 3 - some.length)];
}

/** It's there from now on. Answers whether it wasn't before. */
export function leaveBehind(game, id) {
  const kept = (game.keepsakes ??= nothingLeft());
  if (isPattern(id)) {
    if (kept.pattern === id) return false;
    kept.pattern = id;
    return true;
  }
  if (!KEEPSAKES[id] || kept.things.includes(id)) return false;
  kept.things.push(id);
  return true;
}
