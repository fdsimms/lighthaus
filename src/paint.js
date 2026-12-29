// What color the lighthouse's bands and its roof are. Each has its light, its middle and its shaded side, at night and by day. All but the first come from
// feats (feats.js). The ice lighthouse is always blue.
export const FIRST_PAINT = "red";
export const PAINTS = {
  red: { name: "Red", night: ["#e0604f", "#c2443f", "#8a2f3f"], day: ["#f0705a", "#d64f48", "#a83a48"] },
  blue: { name: "Blue", night: ["#4f9cc9", "#3579ad", "#28527f"], day: ["#62b4e0", "#3f8cc4", "#2f689c"] },
  teal: { name: "Teal", night: ["#3fa896", "#2b8580", "#1f5a66"], day: ["#5cc9b0", "#3aa396", "#2a7a7c"] },
  violet: { name: "Violet", night: ["#9a72d0", "#7650ac", "#4f367e"], day: ["#b48ae6", "#8f66c8", "#694a9c"] },
  pink: { name: "Pink", night: ["#e889ac", "#c4628e", "#8a4270"], day: ["#ff9dbc", "#e2769c", "#ae5583"] },
  gold: { name: "Gold", night: ["#f0b13f", "#cc8a2c", "#8e5a2c"], day: ["#ffc64f", "#e6a233", "#b0762f"] },
  black: { name: "Black", night: ["#5a5280", "#403a62", "#2a2648"], day: ["#5f5878", "#464060", "#322c4a"] },
};
/** The three colors, for one that's kept under another name too. */
export const paintOf = (id, when) => (PAINTS[id] ?? PAINTS[FIRST_PAINT])[when];
