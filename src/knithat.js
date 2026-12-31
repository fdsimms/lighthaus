// The knit sea monster hat, as small as the keeper usually is. Up close it's in the pictures that were made of him (stare.js, goodbye.js). At this size there's only room for its horns and two
// big eyes, and it's taller than his other hat (the owner's point, 30 December 2026: with more on it, it couldn't be told what it was).
import { box } from "./brush.js";

const HAT = [
  ".c........c.",
  ".cc.####.cc.",
  ".Cc#ppPP#cC.",
  "..#pPPPPP#..",
  ".#yyyPPyyy#.",
  ".#ykyPPyky#.",
  ".#yyyPPyyy#.",
  ".#qpqpqpqp#.",
  ".#Q......Q#.",
  ".#p......Q#.",
];
const COLORS = { c: "#f8efcc", C: "#cdb98a", q: "#6a3398", p: "#b478e4", P: "#a05fd6", Q: "#7a3fae", y: "#ffec9a", k: "#2b1c33", "#": "#24152e" };
/** How much taller he is in it. */
const LIFT = 4;
/** From behind there are no eyes. */
const BACK = HAT.map((row) => row.replace(/[yk]/g, "p"));

const made = new WeakMap();
/**
 * A picture of him with the hat on instead of the one in it. How much taller that is can be read from `liftOf`. `back` is for one from behind, `handsUp` for one with his hands beside his head,
 * and `right` is how far his head is from the left, compared to when he stands still.
 */
export function inKnitHat(picture, { back = false, handsUp = false, right = 0 } = {}) {
  if (made.has(picture)) return made.get(picture);
  const { width: w, height: h } = picture, canvas = Object.assign(document.createElement("canvas"), { width: w, height: h + LIFT }), p = canvas.getContext("2d");
  p.drawImage(picture, 0, LIFT);
  p.clearRect(2, LIFT, w - 4, 4);
  p.clearRect(1, LIFT + 1, w - 2, 3);
  (back ? BACK : HAT).forEach((row, y) => [...row].forEach((k, x) => COLORS[k] && box(p, COLORS[k], x + right, y, 1, 1)));
  if (handsUp) for (const x of [0, w - 2]) p.drawImage(picture, x, 0, 2, 5, x, LIFT, 2, 5);
  made.set(picture, canvas);
  lifts.set(canvas, LIFT);
  return canvas;
}
const lifts = new WeakMap();
/** How much higher than usual the top of this picture of him is. */
export const liftOf = (picture) => lifts.get(picture) ?? 0;
