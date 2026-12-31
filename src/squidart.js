// Draws the squid (squid.js says what they do): torpedoes under the water that flash red, and arms over the side of a boat that they have hold of.
// They only flash in the dark, so that's when they're looked for, and it's the same red in the light. The sea around them stays quiet.
import { fine } from "./fine.js";
import { paper, sizeOf } from "./pictures.js";
import { calm } from "./settings.js";
import { glow } from "./sky.js";
import { DEEP, DOWN } from "./squid.js";

const ease = (t, from, to) => { const u = Math.max(0, Math.min(1, (t - from) / (to - from))); return u * u * (3 - 2 * u); };

/** From dark to flashing, and in the light: its back, the side in the shade, the edge that the light is on, its eye, and its arms. */
const LOOKS = {
  dark: { m: "#5c2350", s: "#3d1a45", h: "#7c3260", e: "#c98a9c", a: "#4c1d48" },
  half: { m: "#a92f4e", s: "#6f2148", h: "#cf4a58", e: "#ffd9c8", a: "#8a2849" },
  bright: { m: "#ff5a4e", s: "#c22f4c", h: "#ffb09a", e: "#ffffff", a: "#e6434b" },
  lit: { m: "#d9463f", s: "#8f2742", h: "#ff9a80", e: "#fff6e0", a: "#b8353f" },
};
/** To the right and down to the right, close by and farther out. The tip goes first, and its arms trail behind. The other ways are these, turned around. */
const RIGHT = { near: [
  "......aa..",
  "a..ehhaaa.",
  ".aammmmmmh",
  "a..essaaa.",
  "......aa..",
], far: [
  "....a..",
  "aaemmmh",
  "....a..",
] };
const DOWN_RIGHT = { near: [
  "a.a.....",
  "..a.....",
  "aaaeh..a",
  "..emmhaa",
  "...hmmma",
  "....smmm",
  "...aaamm",
  "..aaa..h",
], far: [
  "a....",
  ".ae.a",
  ".emma",
  "..mmm",
  ".aa.h",
] };
const turned = (rows) => [...rows[0]].map((_, x) => rows.map((row) => row[x]).join("")), mirrored = (rows) => rows.map((row) => [...row].reverse().join(""));
const SHAPES = Object.fromEntries(["near", "far"].map((size) => {
  const right = RIGHT[size], corner = DOWN_RIGHT[size], down = turned(right), flip = (rows) => [...rows].reverse();
  return [size, [right, corner, down, mirrored(corner), mirrored(right), flip(mirrored(corner)), flip(down), flip(corner)]];
}));

/** With a dark edge all around it, or it can't be told from the water. The whale is drawn like that too (cachalotart.js). */
export function edged(colors, rows) {
  const g = paper(rows[0].length + 2, rows.length + 2);
  for (const [color, list] of [["#150c2b", [[-1, 0], [1, 0], [0, -1], [0, 1]]], [null, [[0, 0]]]]) rows.forEach((row, y) => [...row].forEach((one, x) => {
    if (one === ".") return;
    g.fillStyle = color ?? colors[one];
    for (const [dx, dy] of list) g.fillRect(x + 1 + dx, y + 1 + dy, 1, 1);
  }));
  return g.canvas;
}
const kept = new Map();
export function squidPicture(look, a, size) {
  const way = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, key = `${look}${way}${size}`;
  if (!kept.has(key)) kept.set(key, edged(LOOKS[look], SHAPES[size][way]));
  return kept.get(key);
}

/** How bright one is right now, from 0 to 1. It goes through the pack like a wave, and faster when they've seen the light. */
function flashOf({ clock }, pack, i) {
  if (calm.matches) return 0.7;
  const wave = Math.sin(clock * (pack.drawn ? 9 : 4.4) - i * 0.8);
  return Math.max(0, wave) ** 0.6;
}
const lookOf = (flash, isLit) => (isLit ? "lit" : flash > 0.72 ? "bright" : flash > 0.25 ? "half" : "dark");
/** How much of a pack can be seen: it comes up from deep down, goes back there, and is gone when it gets light. */
const seenOf = ({ dawn }, { t, gone }) => (0.35 + 0.65 * ease(t, 1, DEEP)) * ease(t, 0, 0.8) * (1 - ease(gone, 0, DOWN)) * (1 - ease(dawn, 0, 0.4));

/** The ones that swim. Under the water, so this comes before the rocks and the boats. `some` leaves out the others. */
export function drawPacks(p, game, isLit, some = () => true) {
  for (const pack of game.packs) {
    const seen = seenOf(game, pack), deep = pack.t < DEEP || pack.gone > 0;
    if (seen <= 0) continue;
    for (const [i, one] of pack.squid.entries()) {
      if (one.on || !some(one)) continue;
      const flash = flashOf(game, pack, i), x = fine(one.x), y = fine(one.y), size = deep || sizeOf(game.place, one.y) !== "near" ? "far" : "near", back = size === "far" ? 5 : 7;
      if (!isLit && flash > 0.25) glow(p, x, y, size === "far" ? 5 : 7, "#ff3f4e", 0.26 * flash * seen);
      p.globalAlpha = seen;
      const picture = squidPicture(lookOf(flash, isLit), one.a, size);
      p.drawImage(picture, x - (picture.width >> 1), y - (picture.height >> 1));
      if (pack.drawn && !deep && !calm.matches) {
        // The water that it pushes behind it.
        p.fillStyle = isLit ? "#dff1ff" : "#5f7fc4";
        for (let k = 0; k < 2; k++) if (Math.sin(one.beat) > k * 0.5) p.fillRect(Math.round(x - Math.cos(one.a) * (back + k * 3)), Math.round(y - Math.sin(one.a) * (back + k * 3)), 2 - k, 1);
      }
      p.globalAlpha = 1;
    }
  }
}

/** The ones that have hold of this boat: they hang from it in the water, with an arm each over its side. The ones behind it only show those. */
export function drawGrip(p, game, boat, isLit, { left, top, wide, water }) {
  for (const pack of game.packs) for (const [i, one] of pack.squid.entries()) {
    if (one.on !== boat) continue;
    const flash = flashOf(game, pack, i), look = lookOf(flash, isLit), { m, s, h } = LOOKS[look], side = one.x < boat.x ? -1 : 1, behind = one.y < boat.y + 0.2, small = wide < 15, x = fine(one.x), t = calm.matches ? 0 : game.clock * 6 + i * 1.7;
    if (!behind) {
      if (!isLit) glow(p, x, water + 4, small ? 5 : 8, "#ff3f4e", 0.12 + 0.22 * flash);
      // Without the arms it swims with.
      const picture = squidPicture(look, Math.PI / 2, small ? "far" : "near"), from = small ? 2 : 3;
      p.drawImage(picture, 0, from, picture.width, picture.height - from, x - (picture.width >> 1), water, picture.width, picture.height - from);
    }
    // Only just over the side, so that the boat can still be seen. They pull, one after the other.
    const from = x + side, over = Math.max(top + 1, water - (small ? 3 : 5) + Math.round(Math.sin(t) * 0.8)), to = { x: x - side * (small ? 2 : 3), y: over + 2 }, many = 12;
    for (const [color, off] of [["#24152e", 1], [behind ? s : m, 0], [h, 0]]) {
      p.fillStyle = color;
      for (let n = 0; n <= many; n++) {
        // Its suckers.
        if (color === h && (behind || n % 4 !== 2)) continue;
        // Straight up out of the water, and then around.
        const u = n / many, v = 1 - u;
        p.fillRect(Math.round(v * v * from + 2 * v * u * from + u * u * to.x) - off, Math.round(v * v * water + 2 * v * u * (over - 3) + u * u * to.y) - off, 1 + off * 2, 1 + off * 2);
      }
    }
    if (behind) continue;
    // The water that it throws up.
    p.fillStyle = isLit ? "#eaf6ff" : "#a9c4ee";
    p.fillRect(Math.round(x) - 2, water, 5, 1);
    if (!calm.matches && Math.sin(t * 1.3) > 0.2) p.fillRect(Math.round(x) + (i % 2 ? 4 : -4), water - 2 - (i % 3), 1, 1);
  }
}
