// Small tools for drawing in the game's own big pixels.

export const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
/** Two colors, `t` of the way from one to the other. */
export const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
export function box(p, color, x, y, w, h) {
  p.fillStyle = color;
  p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
/** Shadow and light over whatever is there. */
export const DARK = (a) => `rgba(38,18,52,${a})`, PALE = (a) => `rgba(255,246,224,${a})`;
/** Which dots of a soft edge are there, from 0 (none) to 1 (all), in a pattern of 4 by 4. */
const GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dots = (x, y, much) => (GRID[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < much;
/** The same numbers every time, so that something drawn again is in the same place. */
export function same(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
