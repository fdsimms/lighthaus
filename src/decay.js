// What the ruined lighthouse (ruin.js) looks like, by day and at night, over what scenery.js and dayland.js have drawn. Each thing that's broken can be seen
// where it is, and the paint, the ivy, the cracks and the boards get a little better with everything that's repaired. With nothing broken it draws nothing.
// The outline changes too, because that's what's seen first and from far away: half the roof over the lamp is gone, there are bites out of the tower, and the
// cottage's roof sags (the owner's point, 30 December 2026: it should look more ruined than with only its paint off).
import { box, DARK, PALE, same } from "./brush.js";
import { halfAt, LOOKS } from "./details.js";

const COLORS = {
  day: { board: ["#a8794e", "#8a5f3e", "#c99a68"], hole: "#3a2a44", oil: ["#2b2236", "#6a5a8c"], crack: "#ffffff", worn: "rgba(172,150,146,", grime: "rgba(74,72,58,", weeds: ["#6f9a4c", "#a8a65a", "#558245"], iron: ["#7a4630", "#4d3d66"] },
  night: { board: ["#5a4148", "#46323c", "#75565a"], hole: "#1a1230", oil: ["#150f22", "#4a4478"], crack: "#fffbe0", worn: "rgba(104,88,100,", grime: "rgba(34,30,46,", weeds: ["#3f7050", "#6a7052", "#2f5f48"], iron: ["#5a3630", "#3a2c4e"] },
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
  worn(p, place, colors, broken.length);
  bare(p, place, look, broken.length);
  if (broken.includes("tank")) stain(p, place, colors);
  if (broken.includes("gears")) rust(p, place, colors);
  bites(p, place, look, colors, broken.length);
  if (broken.includes("lens")) glass(p, place, colors);
  if (broken.length > 1) sag(p, place, broken.length);
  grown(p, place, look, broken.length);
  WINDOWS_AT.forEach((at, i) => { if (shut.tower[i] && hasWindow(place, at)) boards(p, colors, place.tower - 2, place.lamp + at, 4, 6, i); });
  if (broken.length > 1) holes(p, place, colors, broken.length);
  if (shut.cottage) {
    for (const [i, x] of [4, 20].entries()) boards(p, colors, place.cottage + x, place.top - 16, 7, 7, i);
    leftAlone(p, place, look, colors);
  }
  weeds(p, place, colors, broken.length);
  if (broken.length > 2) props(p, place, colors);
  if (broken.includes("dock")) planks(p, place, colors);
  p.restore();
}

/** The paint that's left has gone gray, and dirt has run down it. */
function worn(p, { tower: x0, lamp, top }, { worn: gray, grime }, much) {
  const foot = lamp + 14, any = same(57);
  for (let y = foot; y < top; y++) {
    const half = halfAt(lamp, y), left = Math.round(x0 - half), right = Math.round(x0 + half);
    box(p, `${gray}${0.13 * much})`, left, y, right - left + 1, 1);
  }
  for (let i = 0; i < 10; i++) {
    let x = Math.round(x0 - 8 + any() * 17);
    const from = foot + any() * (top - foot) * 0.7, long = 10 + any() * 26;
    if (i >= much * 2.5) continue;
    for (let j = 0; j < long; j++) {
      const y = from + j;
      if (y < top - 14 && Math.abs(x - x0) < halfAt(lamp, y) - 0.5 && (j < long * 0.6 || j % 2)) box(p, `${grime}${0.42 - (j / long) * 0.26})`, x, y, 1, 1);
    }
  }
  // The roof over the lamp has gone just as gray.
  for (let i = 0; i < 10; i++) box(p, `${gray}${0.11 * much})`, x0 - i, lamp - 15 + i, i * 2 + 1, 1);
}

/** Where pieces have fallen out of the tower's edge, with the sky behind them, and what lies at its foot since. Never at a window. */
function bites(p, { tower: x0, lamp, top }, { brick }, { hole }, much) {
  // Which side, how far down from the lamp, how tall and how deep.
  const all = [[1, 21, 9, 4], [-1, 44, 8, 3], [1, 46, 7, 3]].slice(0, much - 1);
  for (const [side, down, tall, deep] of all) for (let j = 0; j < tall; j++) {
    const y = lamp + down + j, half = halfAt(lamp, y), edge = side > 0 ? Math.round(x0 + half) : Math.round(x0 - half);
    if (y > top - 20) continue;
    const far = Math.max(1, Math.round(deep * Math.sin(((j + 0.7) / tall) * Math.PI) + ((j * 7) % 3) * 0.5));
    for (let i = 0; i < far; i++) p.clearRect(edge - side * i, y, 1, 1);
    // The bricks inside, dark at first.
    box(p, hole, edge - side * far, y, 1, 1);
    box(p, brick[1], edge - side * (far + 1), y, 1, 1);
    box(p, brick[0], edge - side * (far + 2), y, 1, 1);
  }
  const heaps = [[-14, 3, 5], [12, 4, 6], [-13, 5, 3], [15, 2, 5]].slice(0, much);
  for (const [at, high, wide] of heaps) for (let j = 0; j < high; j++) for (let i = 0; i < wide - j; i++) if ((i + j * 2 + wide) % 4) {
    const x = x0 + at + i + j * 0.5, y = top - 3 - j;
    box(p, brick[(i + j) % 2], x, y, 1, 1);
    if ((i + j) % 3 === 0) box(p, DARK(0.36), x, y, 1, 1);
  }
}

/** The paint has come off, down to the bricks, and there are cracks. `much` is how many things are broken. */
function bare(p, { tower: x0, lamp, top }, { brick }, much) {
  const any = same(77), foot = lamp + 14, tall = top - foot, many = [0, 7, 18, 30, 42][much];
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
function rust(p, { tower: x0, lamp }, { iron: [red, dark] }) {
  const any = same(23);
  // On the far side the rail has come off and hangs down, and so does the end of the floor. The keeper stands on the other one.
  p.clearRect(x0 + 6, lamp + 6, 9, 4);
  p.clearRect(x0 + 12, lamp + 10, 3, 1);
  p.clearRect(x0 + 8, lamp + 12, 3, 2);
  for (const [x, y] of [[6, 6], [6, 7], [7, 8], [7, 9]]) box(p, red, x0 + x, lamp + y, 1, 1);
  for (let i = 0; i < 9; i++) {
    const x = x0 + 11 + Math.round(i * 0.35), y = lamp + 11 + i;
    box(p, i % 3 === 2 ? red : dark, x, y, 1, 1);
    if (i % 4 === 1) for (let j = 1; j < 4; j++) box(p, i > 4 ? red : dark, x + j, y - (j > 2), 1, 1);
    if (i < 8) box(p, dark, x + 4, y - 1, 1, 1);
  }
  for (let i = 0; i < 26; i++) {
    const x = x0 - 13 + any() * 26;
    if (x < x0 + 6) box(p, i % 2 ? "rgba(168,84,44,.75)" : "rgba(122,60,40,.8)", x, lamp + (i % 3 ? 10 : 6), 1 + (i % 2), 1);
  }
  for (const [x, h] of [[-7, 15], [-3, 21], [0, 12], [3, 25], [6, 17]]) for (let j = 0; j < h; j++) if (j < h * 0.55 || (j + x + 20) % 2) box(p, `rgba(150,72,38,${0.72 - (j / h) * 0.5})`, x0 + x, lamp + 14 + j, 1, 1);
}

/** Cracks in the lamp's glass, panes that are missing, and a roof over it that's half gone, with its beams showing and its tip bent over. */
function glass(p, { tower: x0, lamp }, { hole, crack, board: [wood, dark, light] }) {
  p.clearRect(x0 + 4, lamp - 4, 2, 6);
  box(p, crack, x0 + 4, lamp + 1, 1, 1);
  box(p, crack, x0 + 5, lamp - 4, 1, 2);
  box(p, hole, x0 - 5, lamp + 3, 2, 2);
  box(p, crack, x0 - 5, lamp + 3, 1, 1);
  for (const [x, y] of CRACK) box(p, crack, x0 + x, lamp + y, 1, 1);
  // From the top down: how far to the right of the middle the tiles still go.
  for (const [i, to] of [0, 1, 1, 0, 1, 2, 1, 3, 4, 7].entries()) if (to < i) {
    p.clearRect(x0 + to + 1, lamp - 15 + i, i - to, 1);
    box(p, hole, x0 + to, lamp - 15 + i, 1, 1);
  }
  for (let i = 1; i < 10; i++) {
    box(p, i % 3 ? wood : dark, x0 + i, lamp - 15 + i, 1, 1);
    if (i > 3) box(p, dark, x0 + Math.round(i * 0.55), lamp - 15 + i, 1, 1);
  }
  box(p, wood, x0 + 2, lamp - 10, 4, 1);
  box(p, light, x0 + 2, lamp - 10, 2, 1);
  box(p, hole, x0 - 5, lamp - 8, 2, 1);
  box(p, hole, x0 - 3, lamp - 10, 1, 1);
  // Its tip.
  p.clearRect(x0 - 1, lamp - 23, 4, 8);
  for (const [x, y] of [[0, -16], [-1, -17], [-2, -18], [-3, -18], [-4, -17]]) box(p, x < -3 ? "#ffd257" : dark, x0 + x, lamp + y, 1, 1);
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

/** How far the cottage's roof hangs down in the middle, which is as far as it hangs down anywhere. */
export const sagOf = (broken) => (broken.length > 1 ? Math.round(broken.length - 0.6) : 0);
/** The cottage's roof hangs down in the middle. */
function sag(p, { cottage: left, top }, much) {
  const from = left - 6, to = left + 34, y = top - 41, tall = 17, was = document.createElement("canvas");
  Object.assign(was, { width: to - from, height: tall });
  was.getContext("2d").drawImage(p.canvas, from, y, to - from, tall, 0, 0, to - from, tall);
  p.clearRect(from, y, to - from, tall);
  for (let x = 0; x < to - from; x++) p.drawImage(was, x, 0, 1, tall, from + x, y + Math.round((much - 0.6) * Math.max(0, Math.sin(((x - 6) / 28) * Math.PI)) ** 2), 1, tall);
}

/** Where tiles are gone from the cottage's roof. The biggest hole goes right through, with the beams across it. */
function holes(p, { cottage: left, top }, { hole, board: [wood, dark] }, much) {
  if (much > 2) for (let j = 0; j < 9; j++) {
    const x = left + 5 + [6, 4, 3, 2, 1, 1, 0, 1, 3][j], w = [3, 6, 7, 9, 10, 9, 10, 8, 3][j], y = top - 32 + j;
    box(p, hole, x, y, w, 1);
    box(p, PALE(0.2), x + w, y, 1, 1);
    for (const at of [9, 13]) if (left + at - (j >> 2) >= x && left + at - (j >> 2) < x + w) box(p, j % 3 ? wood : dark, left + at - (j >> 2), y, 1, 1);
    if (j === 5) box(p, wood, x, y, w, 1);
  }
  for (const [x, y, w, h] of [[19, 28, 5, 3], [23, 24, 4, 2], [2, 24, 3, 1]].slice(0, much - 1)) {
    box(p, hole, left + x, top - y, w, h);
    box(p, DARK(0.4), left + x - 1, top - y + 1, w + 2, 1);
    box(p, PALE(0.18), left + x, top - y + h, w, 1);
  }
}

/** Nobody has lived in the cottage for a long time: the chimney has lost its top, ivy covers one side, and the flowers are dead. */
function leftAlone(p, { cottage: left, top }, { ivy, brick }, { board: [, dark, light], weeds: [, dry] }) {
  const any = same(63);
  p.clearRect(left + 20, top - 41, 8, 5);
  p.clearRect(left + 24, top - 36, 2, 2);
  box(p, brick[1], left + 22, top - 36, 1, 1);
  for (const x of [4, 20]) for (let i = 0; i < 4; i++) box(p, i % 2 ? dry : dark, left + x + i * 2, top - 9, 1, 1);
  for (let i = 0; i < 90; i++) {
    const y = any() ** 0.8 * 27;
    box(p, ivy[i % 3], left + 31 - any() * (2 + y * 0.42), top - 29 + y, 1 + (i % 3 === 0), 1);
  }
  // A shutter that hangs by one corner.
  for (let j = 0; j < 9; j++) box(p, j % 3 ? dark : light, left + 0 - Math.round(j * 0.3), top - 16 + j, 3, 1);
}

/** Tall weeds along the walls, but not in front of a door. */
function weeds(p, { tower: x0, topX, cottage: left, top }, { weeds: colors }, much) {
  const any = same(87), doors = [[x0 - 5, x0 + 6], [left + 9, left + 20]];
  for (let i = 0; i < 64; i++) {
    const x = Math.round(topX + 6 + any() * (left + 42 - topX - 6)), tall = 2 + any() * 5, lean = any() - 0.5;
    if (i >= much * 16 || doors.some(([from, to]) => x >= from && x <= to)) continue;
    for (let j = 0; j < tall; j++) box(p, colors[i % 3], x + Math.round((lean * j * j) / 5), top - 2 - j, 1, 1);
    if (tall > 5.4) box(p, colors[1], x + Math.round((lean * tall * tall) / 5) - 1, top - 2 - tall, 2, 1);
  }
}

/** Timber that keeps the tower from falling over. */
function props(p, { tower: x0, lamp, cottage: left, top }, { board: [wood, dark, light] }) {
  const high = Math.min(34, top - lamp - 30), foot = Math.min(left - 5, x0 + 17);
  for (let j = 0; j < high; j++) {
    const y = top - 2 - j, up = Math.round(x0 + halfAt(lamp, top - 2 - high)), x = Math.round(foot + ((up - foot) * j) / high);
    box(p, light, x, y, 1, 1);
    box(p, j % 7 ? wood : dark, x + 1, y, 1, 1);
    box(p, dark, x + 2, y, 1, 1);
  }
  box(p, dark, foot - 1, top - 2, 6, 1);
}

/** How far down the `nth` board over a window is at `x`, from the window's corner. */
const lies = (nth, x, w, h, turn) => Math.round((nth * h) / 2 + ((!nth === !!turn ? 1 : -1) * (x - w / 2)) / w);
/** Boards that are nailed over a window. */
function boards(p, { board: [wood, dark, light], hole }, x, y, w, h, turn) {
  box(p, hole, x, y, w, h);
  for (const nth of [0, 1]) for (let i = -2; i < w + 2; i++) {
    const down = lies(nth, i, w, h, turn);
    box(p, light, x + i, y + down, 1, 1);
    box(p, i === -1 || i === w ? dark : wood, x + i, y + down + 1, 1, 1);
  }
}

/** Which pixels of the cottage's windows are between those boards, from the corner of each. Some light gets out there while he's home (view.js). */
export const GAPS = [0, 1].map((turn) => Array.from({ length: 49 }, (_, i) => [i % 7, Math.floor(i / 7)]).filter(([x, y]) => ![0, 1].some((nth) => [0, 1].includes(y - lies(nth, x, 7, 7, turn)))));

/** Planks are missing from the dock, one hangs down, and one of its posts leans. */
function planks(p, { dock: { x, to, y } }, { board: [wood, dark, light] }) {
  p.clearRect(x + 11, y + 2, 2, 7);
  for (let j = 0; j < 7; j++) box(p, j > 4 ? dark : wood, x + 12 + Math.round(j * 0.7), y + 2 + j, 2, 1);
  for (const [at, wide] of [[6, 4], [16, 5], [29, 4]]) if (x + at + wide < to - 6) p.clearRect(x + at, y - 1, wide, 3);
  for (let j = 0; j < 6; j++) box(p, j % 2 ? wood : dark, x + 6 + Math.round(j * 0.4), y + 1 + j, 2, 1);
  box(p, light, x + 14, y - 2, 6, 1);
  box(p, wood, x + 15, y - 1, 3, 1);
}
