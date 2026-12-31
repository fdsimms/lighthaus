// What the opening and the goodbye are drawn with (opening.js, goodbye.js): light that's made of dots, water that glitters, gulls, and the lamp that's lit in both. Their pictures are in
// film/, and closeup.js shows them. They were built as models of clay and lit, like the pirates' captain, and they move a few pictures at a time (the owner's pick, 31 December 2026).
import { PLACES } from "./filmparts.js";
import { calm } from "./settings.js";
import { hash } from "./shipintro.js";

export const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
export const WARM = [255, 226, 150], MINT = [111, 242, 196];
const BLACK = "#05060f", GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Up and down with the water, in whole pixels. */
export const rocks = (t, much = 2, speed = 1.5) => (calm.matches ? 0 : Math.round(Math.sin(t * speed) * much));
/** Which one it is after `t` seconds of `[[name, seconds], ...]`. */
export const step = (list, t) => (list.find(([, long]) => (t -= long) < 0) ?? list.at(-1))[0];
/** Whether the window is higher than it's wide. */
export const isTall = ({ g }) => g.canvas.height > g.canvas.width;

/**
 * Pictures that fill the window, over each other. `x` is what's in the middle, `top` is the first row that's shown when there isn't room for all of them, or `y` is what's in the middle that
 * way too. `zoom` is how much closer it is than it has to be, and `sees` is what has to be on it at the right, however narrow the window is.
 */
export function fill(stage, [wide, tall], names, { x, top = 0, y, zoom = 1, sees = 0 }) {
  const { width: w, height: h } = stage.g.canvas, size = Math.max(1, Math.round(Math.max(Math.ceil(w / wide), Math.ceil(h / tall)) * zoom)), high = h / size;
  return stage.put({ x: Math.max(x, sees - w / size / 2), y: y ?? clamp(top, 0, Math.max(0, tall - high)) + high / 2, tall: high, across: Math.min(1, w / size) }, names);
}

const small = typeof document === "undefined" ? null : document.createElement("canvas"), pen = small?.getContext("2d");
/** Light in a box, `[left, top, right, bottom]` of the picture: `much(x, y)` is how much of it there is at every dot, from 0 to 1. */
function light({ g }, { left, top, size }, box, [red, green, blue], much) {
  const { width: w, height: h } = g.canvas, x0 = Math.max(Math.floor(box[0]), Math.floor(-left / size)), y0 = Math.max(Math.floor(box[1]), Math.floor(-top / size));
  const wide = Math.min(Math.ceil(box[2]), Math.ceil((w - left) / size)) - x0, tall = Math.min(Math.ceil(box[3]), Math.ceil((h - top) / size)) - y0;
  if (wide < 1 || tall < 1) return;
  Object.assign(small, { width: wide, height: tall });
  const dots = pen.createImageData(wide, tall), { data } = dots;
  for (let y = y0, i = 0; y < y0 + tall; y++) for (let x = x0; x < x0 + wide; x++, i += 4) {
    const m = much(x, y);
    if (!(m > 0)) continue;
    data[i] = red, data[i + 1] = green, data[i + 2] = blue;
    data[i + 3] = 255 * Math.min(1, m * 0.42 + (m > (GRID[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 0.24 * Math.min(1, m * 2) : 0));
  }
  pen.putImageData(dots, 0, 0);
  g.drawImage(small, left + x0 * size, top + y0 * size, wide * size, tall * size);
}
export const halo = (stage, at, x, y, far, color, much = 1) => light(stage, at, [x - far, y - far, x + far + 1, y + far + 1], color, (a, b) => much * Math.max(0, 1 - Math.hypot(a - x, b - y) / far) ** 1.8);
/** From one place to another, `near` and `far` wide on each side there. */
export function beam(stage, at, [x0, y0], [x1, y1], near, far, color, much) {
  const dx = x1 - x0, dy = y1 - y0, long = Math.hypot(dx, dy), edge = Math.max(near, far);
  light(stage, at, [Math.min(x0, x1) - edge, Math.min(y0, y1) - edge, Math.max(x0, x1) + edge, Math.max(y0, y1) + edge], color, (x, y) => {
    const part = ((x - x0) * dx + (y - y0) * dy) / long ** 2, off = Math.abs((x - x0) * dy - (y - y0) * dx) / long, half = near + (far - near) * part;
    return part < 0 || part > 1 || off > half ? 0 : much * (1 - part) ** 0.8 * (1 - 0.35 * part) * (0.55 + 0.45 * (1 - off / half));
  });
}
/** Light on the water that comes and goes, from `[x, y]` down, `wide` and `tall`. */
export function glitter(stage, at, t, [x, y, wide, tall], color, count, long = 5) {
  for (let i = 0; i < count; i++) {
    const beat = calm.matches ? 0 : Math.floor(t * 3.2 + hash(i, 1) * 7), k = hash(i, beat);
    if (k < 0.45) continue;
    const down = hash(i + 9, beat), dash = 1 + Math.floor(hash(i, 4 + beat) * long * (0.4 + down));
    stage.dot(at, color, x + (hash(i, 2 + beat) - 0.5) * wide * (0.45 + down * 0.75) - dash / 2, y + down * down * tall, dash);
  }
}
const GULLS = [["#.........#", ".#.......#.", "..##...##..", "....###...."], [".....#.....", "..##.#.##..", ".#..###..#.", "#.........#"]];
export function gull(stage, at, t, i, x, y, color) {
  const flaps = calm.matches || (t * 1.1 + i * 0.7) % 3 > 1.1 ? 0 : Math.floor(t * 6 + i) % 2;
  GULLS[flaps].forEach((row, b) => [...row].forEach((one, a) => one === "#" && stage.dot(at, color, x + a - 5, y + b - 2)));
}
/** It gets dark, dot by dot. 1 is all of it. */
export function dark(stage, { left, top, size }, much) {
  if (much <= 0) return;
  const { g } = stage, { width: w, height: h } = g.canvas;
  g.fillStyle = BLACK;
  if (much < 1) {
    Object.assign(small, { width: 4 * size, height: 4 * size });
    pen.fillStyle = BLACK;
    GRID.forEach((v, i) => v < much * 16 && pen.fillRect((i % 4) * size, (i >> 2) * size, size, size));
    g.fillStyle = g.createPattern(small, "repeat");
    g.save(), g.translate(left % (4 * size), top % (4 * size)), g.fillRect(-4 * size, -4 * size, w + 8 * size, h + 8 * size), g.restore();
  } else g.fillRect(0, 0, w, h);
}

/** The first of a few pictures of the same thing, and what's different in the one that it is now. `dye` is for both (dye.js). */
export const turned = (first, now, dye) => [{ name: `film/${first}`, dye }, ...(now === first ? [] : [part(now, dye)])];
export function part(name, dye) {
  const [x, y] = PLACES[`film/${name}`] ?? [0, 0];
  return { name: `film/${name}`, x, y, dye };
}

// ----- The lamp -----
const LAMP = [720, 640], FLAME = [345, 262];
/** How much light there is, and where the match is in the pictures of his hand: far off, close, and at the wick. In the last one it's out. */
const LIT = { dark: 0, small: 0.35, full: 1 }, MATCH = [[443, 246], [391, 254], [354, 262]];
const HANDS = [0, 1, 2, 3], LIGHTS = Object.keys(LIT);
export const lampNames = (whole, dye) => ["film/lamp-dark", "film/lamp-small", "film/lamp-full", "film/lamp-flame1", "film/lamp-flame2", ...(whole ? LIGHTS.map((lit) => `film/whole-${lit}`) : []), ...HANDS.map((n) => ({ name: `film/hand${n}`, dye }))];
/** `list` is `[[light, hand], seconds]` for everything that happens, where "full1" and "full2" are the flame moving. `whole` is whether the lens is, and `dye` the color of his sleeve. */
export function lamp(stage, t, list, whole, dye) {
  const [now, hand] = step(list, t), lit = now.replace(/\d/, ""), flame = calm.matches ? "" : now.slice(lit.length);
  const at = fill(stage, LAMP, ["film/lamp-dark", ...(lit === "dark" ? [] : [part(`lamp-${lit}`)]), ...(whole ? [part(`whole-${lit}`)] : []), ...(flame ? [part(`lamp-flame${flame}`)] : [])], isTall(stage) ? { x: 392, y: 330 } : { x: 372, y: 306 });
  if (LIT[lit]) halo(stage, at, ...FLAME, 210, [255, 190, 96], LIT[lit] * 0.62);
  if (hand === undefined) return;
  if (MATCH[hand]) halo(stage, at, ...MATCH[hand], 74, [255, 196, 110], 0.45);
  stage.over(at, part(`hand${hand}`, dye));
}
