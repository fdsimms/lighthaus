// What the ruined lighthouse (ruin.js) looks like, by day and at night, over what scenery.js and dayland.js have drawn. Each thing that's broken can be seen
// where it is, and the paint, the ivy, the cracks and the boards get a little better with everything that's repaired. With nothing broken it draws nothing.
import { box, DARK, PALE, same } from "./brush.js";
import { halfAt, LOOKS } from "./details.js";

const COLORS = {
  day: { board: ["#a8794e", "#8a5f3e", "#c99a68"], hole: "#3a2a44", oil: ["#2b2236", "#6a5a8c"], sky: "#a8d8e6", crack: "#ffffff" },
  night: { board: ["#5a4148", "#46323c", "#75565a"], hole: "#1a1230", oil: ["#150f22", "#4a4478"], sky: "#3a3560", crack: "#fffbe0" },
};
/** Which windows are nailed shut, so that no light comes out of them: the two in the tower, from the top, and the ones in the cottage. */
export const boarded = (broken) => ({ tower: [broken.includes("gears"), broken.includes("tank")], cottage: broken.length > 2 });
/** Where the tower's windows are, down from the lamp. The lower one isn't there on a window that isn't high. */
export const WINDOWS_AT = [32, 58];
export const hasWindow = ({ lamp, top }, at) => lamp + at - 10 < top - 12;

export function decay(p, place, name, broken) {
  if (!broken.length) return;
  const colors = COLORS[name], look = LOOKS[name], shut = boarded(broken);
  p.save();
  p.globalAlpha = 1;
  p.globalCompositeOperation = "source-over";
  bare(p, place, look, broken.length);
  if (broken.includes("tank")) stain(p, place, colors);
  if (broken.includes("gears")) rust(p, place);
  if (broken.includes("lens")) glass(p, place, colors);
  grown(p, place, look, broken.length);
  WINDOWS_AT.forEach((at, i) => { if (shut.tower[i] && hasWindow(place, at)) boards(p, colors, place.tower - 2, place.lamp + at, 4, 6, i); });
  if (broken.length > 1) holes(p, place, colors, broken.length);
  if (shut.cottage) for (const [i, x] of [4, 20].entries()) boards(p, colors, place.cottage + x, place.top - 16, 7, 7, i);
  if (broken.includes("dock")) planks(p, place, colors);
  p.restore();
}

/** The paint has come off, down to the bricks, and there are cracks. `much` is how many things are broken. */
function bare(p, { tower: x0, lamp, top }, { brick }, much) {
  const any = same(77), foot = lamp + 14, tall = top - foot, many = [0, 7, 18, 34, 52][much];
  for (let i = 0; i < 52; i++) {
    const y0 = foot + 3 + any() * (tall - 8), half = halfAt(lamp, y0), w = 2 + any() * 6, h = 2 + any() * 5, left = x0 - half + any() * (half * 2 - w * 0.4), lean = any() - 0.5;
    if (i >= many) continue;
    for (let j = 0; j < h; j++) {
      // Its edges are uneven.
      const y = Math.round(y0 + j), wide = w * (0.55 + 0.45 * Math.sin(((j + 0.6) / h) * Math.PI)) + ((i + j) % 2), from = Math.round(left + lean * j + (w - wide) / 2), end = halfAt(lamp, y);
      for (let x = from; x < from + wide; x++) if (Math.abs(x - x0) <= end - 0.5 && y < top - 1 && !(y > top - 15 && Math.abs(x - x0) < 6)) {
        const seam = (y - foot) % 3 === 0 || (x + (Math.floor((y - foot) / 3) % 2) * 3 + 600) % 6 === 0;
        box(p, brick[x - x0 < -end * 0.3 ? 1 : 0], x, y, 1, 1);
        if (seam) box(p, DARK(0.34), x, y, 1, 1);
        else if (x - x0 > end * 0.45) box(p, DARK(0.26), x, y, 1, 1);
        if (j < 1) box(p, DARK(0.24), x, y, 1, 1);
      }
    }
  }
  for (let i = 0; i < much; i++) {
    let x = x0 + [-4, 5, 1, -7][i], y = foot + [6, 2, tall * 0.5, tall * 0.66][i];
    for (let j = 0; j < [22, 15, 18, 13][i] && y < top - 15; j++, y++) {
      if (Math.abs(x - x0) < halfAt(lamp, y)) box(p, DARK(0.62), x, y, 1, 1), box(p, PALE(0.2), x - 1, y, 1, 1);
      const r = any();
      if (r < 0.55) x += r < 0.26 ? -1 : 1;
    }
  }
}

/** Ivy up the tower and out of the ground around it, lower with each thing that's repaired. */
function grown(p, { tower: x0, lamp, top }, { ivy }, much) {
  const any = same(41), high = Math.min(much * 13, top - lamp - 24);
  for (let i = 0; i < 150; i++) {
    const up = any() ** 1.5, side = any() < 0.68 ? 1 : -1, r = any(), wide = 1 + (i % 3 === 0);
    if (i > much * 38) continue;
    const y = top - 2 - up * high * (side > 0 ? 1 : 0.55), half = halfAt(lamp, y);
    box(p, ivy[i % 3], x0 + side * (half + 1 - r * (6 - up * 4)) - (side < 0 ? 0 : 1), y, wide, 1);
  }
}

/** Rust all over the balcony, down the tower, and a piece of the rail that's gone. */
function rust(p, { tower: x0, lamp }) {
  const any = same(23);
  p.clearRect(x0 + 7, lamp + 6, 5, 4);
  box(p, "#7a4630", x0 + 7, lamp + 7, 1, 1);
  box(p, "#7a4630", x0 + 8, lamp + 8, 1, 2);
  for (let i = 0; i < 26; i++) {
    const x = x0 - 13 + any() * 26;
    if (x < x0 + 6 || x > x0 + 12) box(p, i % 2 ? "rgba(168,84,44,.75)" : "rgba(122,60,40,.8)", x, lamp + (i % 3 ? 10 : 6), 1 + (i % 2), 1);
  }
  for (const [x, h] of [[-7, 15], [-3, 21], [0, 12], [3, 25], [6, 17]]) for (let j = 0; j < h; j++) if (j < h * 0.55 || (j + x + 20) % 2) box(p, `rgba(150,72,38,${0.72 - (j / h) * 0.5})`, x0 + x, lamp + 14 + j, 1, 1);
}

/** Cracks in the lamp's glass, a pane that's missing, and tiles that are gone from the roof over it. */
function glass(p, { tower: x0, lamp }, { hole, crack }) {
  box(p, hole, x0 + 3, lamp - 4, 3, 5);
  box(p, crack, x0 + 3, lamp, 1, 1);
  box(p, crack, x0 + 5, lamp - 4, 1, 2);
  for (const [x, y] of CRACK) box(p, crack, x0 + x, lamp + y, 1, 1);
  box(p, hole, x0 + 1, lamp - 11, 3, 2);
  box(p, hole, x0 - 5, lamp - 8, 2, 1);
}
/** From the lamp's middle. It's drawn again at night, over the lamp while that's on. */
export const CRACK = [[-4, -4], [-3, -3], [-3, -2], [-2, -1], [-1, 0], [-2, 1], [-3, 2], [-3, 3], [0, 1], [1, 2], [1, 3], [2, 4], [0, -2], [1, -3]];

/** Oil has run down the tower and lies on the grass. */
function stain(p, { tower: x0, lamp, top }, { oil }) {
  const from = Math.max(lamp + 34, top - 34);
  for (const [x, late, thin] of [[4, 0, 0], [5, 3, 0], [7, 9, 1], [2, 14, 1]]) for (let y = from + late; y < top; y++) if (!thin || y % 5) box(p, oil[0], x0 + x + ((y >> 3) % 2), y, thin ? 1 : 2, 1);
  box(p, oil[0], x0 + 3, top - 2, 14, 2);
  box(p, oil[0], x0 + 6, top, 15, 1);
  box(p, oil[1], x0 + 9, top - 2, 5, 1);
  box(p, oil[1], x0 + 12, top - 1, 3, 1);
}
/** What still drips out of it. `t` is the clock everything on land moves by. */
export function drips(p, { tower: x0, top }, name, t) {
  for (const [x, late, speed] of [[8, 0, 0.9], [11, 0.55, 0.7]]) {
    const at = (t * speed + late) % 1;
    if (at < 0.55) box(p, COLORS[name].oil[1], x0 + x, top - 18 + (at / 0.55) ** 2 * 16, 1, 2);
  }
}

/** Where tiles are gone from the cottage's roof. */
function holes(p, { cottage: left, top }, { hole }, much) {
  for (const [x, y, w, h] of [[17, 27, 6, 3], [5, 25, 4, 2], [12, 31, 3, 2]].slice(0, much - 1)) {
    box(p, hole, left + x, top - y, w, h);
    box(p, DARK(0.4), left + x - 1, top - y + 1, w + 2, 1);
    box(p, PALE(0.18), left + x, top - y + h, w, 1);
  }
}

/** Boards that are nailed over a window. */
function boards(p, { board: [wood, dark, light], hole }, x, y, w, h, turn) {
  box(p, hole, x, y, w, h);
  for (const [at, lean] of [[0, turn ? 1 : -1], [h / 2, turn ? -1 : 1]]) for (let i = -2; i < w + 2; i++) {
    const down = Math.round(at + (lean * (i - w / 2)) / w);
    box(p, light, x + i, y + down, 1, 1);
    box(p, i === -1 || i === w ? dark : wood, x + i, y + down + 1, 1, 1);
  }
}

/** Planks are missing from the dock, and one hangs down. */
function planks(p, { dock: { x, to, y } }, { board: [wood, dark, light] }) {
  for (const [at, wide] of [[6, 4], [16, 5]]) if (x + at + wide < to - 6) p.clearRect(x + at, y - 1, wide, 3);
  for (let j = 0; j < 6; j++) box(p, j % 2 ? wood : dark, x + 6 + Math.round(j * 0.4), y + 1 + j, 2, 1);
  box(p, light, x + 14, y - 2, 6, 1);
  box(p, wood, x + 15, y - 1, 3, 1);
}
