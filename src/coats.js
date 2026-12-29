// The keeper's coats: which there are, and which one he has on. pictures.js draws him in each of them.

/**
 * The next keeper has another coat, in this order. Red is hard to see in front of the tower, so it isn't the second.
 */
const IN_TURN = { yellow: ["#ffcf3f", "#d99b22"], teal: ["#5fc0b0", "#2f8086"], pink: ["#e79ab8", "#ab5f8c"], purple: ["#9d86e0", "#67509f"], red: ["#e0604f", "#a83a44"], cream: ["#f3e6b8", "#bda77a"] };
/** These come from feats (feats.js). */
export const FEAT_COATS = { navy: ["#6f8fe0", "#3d58a8"], orange: ["#ff9a4a", "#c7632a"], green: ["#9bd47a", "#578f4e"], silver: ["#d5dcee", "#8f9cbd"] };
export const COATS = { ...IN_TURN, ...FEAT_COATS };
export const COAT_NAMES = Object.keys(COATS);

/** Which one he has on: what the player picked, or else the one for this keeper, where `homes` is how many have sailed home before him. */
export const coatOf = ({ coat, homes }, ago = 0) => (COAT_NAMES.includes(coat) ? coat : Object.keys(IN_TURN)[(homes - ago) % Object.keys(IN_TURN).length]);
