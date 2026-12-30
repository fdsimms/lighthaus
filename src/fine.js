// What floats or walks is placed on a finer grid than the art. On the art's own big pixels a slow boat goes in jerks: its place and how it bobs are rounded
// at different moments, so it hopped back up a pixel about once a second on its way down (the owner's point, 29 December 2026: "a little jittery"). What
// it's drawn with stays as big as everything else.

/** How many steps there are in one of the game's pixels, each way. */
const MOST = 4;
let parts = 1;

/** `size` is how big one of the game's pixels is, in the screen's own. More steps than that can't be seen. */
export const setSteps = (size) => (parts = Math.max(1, Math.min(MOST, Math.round(size))));
export const fine = (v) => Math.round(v * parts) / parts;

/** A box as in brush.js, for what goes along with somebody who walks. */
export function fineBox(p, color, x, y, w, h) {
  p.fillStyle = color;
  p.fillRect(fine(x), fine(y), Math.round(w), Math.round(h));
}

/** Gets a canvas ready that's `W` by `H` of the game's pixels, with all the steps in between. What's drawn on it is still measured in the game's pixels. */
export function readyFor(canvas, W, H) {
  canvas.width = W * parts;
  canvas.height = H * parts;
  const g = canvas.getContext("2d");
  g.scale(parts, parts);
  g.imageSmoothingEnabled = false;
  return g;
}
export const finePaper = (W, H) => readyFor(document.createElement("canvas"), W, H);
/** One row of the game's pixels, or a part of it, from one of these to another. */
export const copyRow = (g, from, x, y, long) => g.drawImage(from, x * parts, y * parts, long * parts, parts, x, y, long, 1);
