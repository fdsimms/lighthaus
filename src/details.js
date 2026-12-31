// The texture of everything on land that stands still, and its light and shadow, drawn once over scenery.js (night) and dayland.js (day):
// bricks, rust, roof tiles, planks, cracks in the cliff, and shells. The light always comes from the left, over the sea.
// The owner picked this over flat shapes with fewer, bigger things to look at (29 December 2026).
import { box, DARK, dots, PALE, same } from "./brush.js";
import { beachEnd, footAt } from "./coast.js";
import { ground } from "./dayplace.js";
import { shore } from "./place.js";

const NIGHT = {
  brick: ["#6d4c58", "#87616a"], iron: "#3a2c4e", glass: 0.22, sill: "#c9bca8", post: "#55486c", lintel: "#6f6088", step: "#736a96", cap: "#705068",
  stones: ["#544c74", "#625a84", "#494166"], ivy: ["#2f5f50", "#3f7a55", "#274f48"], path: ["#6f6a72", "#565266"], lichen: ["rgba(150,140,130,.34)", "rgba(80,140,110,.45)"],
  ledge: "#625e92", straw: "#5f4a4a", gull: "#b9c4e6", ripple: 0.14, shells: ["#c3c8e6", "#a87a96", "#a88a88", "#524e7c"], star: "#a4687a", weed: "#2c5148", rope: "#a89478",
  barrel: ["#5f3b2a", "#83593e", "#3a3560"], edge: "rgba(200,214,255,.5)", ridge: "rgba(196,210,255,.42)", rock: "rgba(170,186,255,.24)", sand: "rgba(180,190,250,.12)",
};
export const LOOKS = {
  night: NIGHT,
  // Snow covers what grows there, and the beach.
  icy: { ...NIGHT, snow: true },
  day: {
    brick: ["#b98474", "#dcb09a"], iron: "#4d3d66", glass: 0.5, sill: "#fff3d0", post: "#8f7f9c", lintel: "#c3b3cc", step: "#c9bfd9", cap: "#d6a7a6",
    stones: ["#a99cb8", "#bcb0c8", "#9688a8"], ivy: ["#4c9455", "#6ab85c", "#3f7f4c"], path: ["#d9bd86", "#b8966a"], lichen: ["rgba(236,206,128,.55)", "rgba(150,196,140,.6)"],
    ledge: "#c9bfd9", straw: "#a87f52", gull: "#ffffff", ripple: 0.5, shells: ["#ffffff", "#ff9db4", "#ffb98a", "#8f7f9c"], star: "#ff8a5c", weed: "#4f7a5a", rope: "#e2c9a0",
    barrel: ["#8a5a3c", "#b98a5e", "#5f5479"], edge: PALE(0.5), ridge: PALE(0.45), rock: "rgba(255,226,180,.36)", sand: PALE(0.34),
  },
};
/** How far the tower reaches to each side of its middle, this far down. */
export const halfAt = (lamp, y) => 6 + ((y - lamp - 14) * 5) / 68;

/** `p` has the land on it already, and nothing here goes past the edges of that but a few things that are meant to. */
export function addDetails(p, place, name, pattern) {
  const look = LOOKS[name], any = same(19), end = place.slope ?? place.W;
  p.save();
  p.globalCompositeOperation = "source-atop";
  tower(p, place, look, pattern);
  cottage(p, place, look, any);
  cliff(p, place, look, any, end);
  if (!look.snow) beach(p, place, look, any);
  dock(p, place, look);
  if (name === "day") byDay(p, place, look, any);
  shade(p, place, look, end);
  if (name === "day") shadeByDay(p, place);
  p.restore();
  frames(p, place, name);
  // These stick out.
  const { tower: x, lamp, cottage: left, top, dock: { to, y } } = place, [wood, light, hoop] = look.barrel;
  box(p, "#ffd257", x - 1, lamp - 16, 3, 1);
  box(p, PALE(0.3), left + 13, top - 37, 4, 1);
  box(p, look.cap, left + 21, top - 39, 6, 1);
  box(p, wood, to - 7, y - 6, 4, 5);
  box(p, light, to - 7, y - 6, 1, 5);
  for (const at of [5, 3]) box(p, hoop, to - 7, y - at, 4, 1);
}

/** Around the windows. They're drawn again over windows that light up. `shut` is which have boards over them (decay.js). */
export function frames(p, { tower: x, lamp, top, cottage: left }, name, shut = { tower: [] }) {
  const { sill } = LOOKS[name];
  for (const [i, at] of [32, 58].entries()) if (lamp + at - 10 < top - 12 && !shut.tower[i]) {
    const y = lamp + at;
    for (const side of [-3, 2]) box(p, DARK(0.5), x + side, y, 1, 6);
    box(p, DARK(0.5), x - 2, y - 1, 4, 1);
    box(p, sill, x - 4, y + 6, 8, 1);
    box(p, DARK(0.4), x - 2, y + 3, 4, 1);
  }
  // The roof's shadow falls on the cottage's.
  if (shut.cottage) return;
  for (const at of [4, 20]) box(p, DARK(0.3), left + at, top - 16, 7, 1), box(p, DARK(0.25), left + at, top - 13, 7, 1);
}

function tower(p, { tower: x0, lamp, top }, { brick, iron, glass, post, lintel, step }, pattern) {
  const foot = lamp + 14;
  // Bricks under the paint. Where one color of the shading meets the next, they mix.
  for (let y = foot + 1; y < top; y++) {
    const half = halfAt(lamp, y), row = Math.floor((y - foot) / 3);
    for (let x = Math.round(x0 - half); x <= Math.round(x0 + half); x++) {
      const t = (x - x0) / half;
      if ((y - foot) % 3 === 0 ? (x * 3 + row) % 7 > 1 : (x + (row % 2) * 3 + 600) % 6 === 0) box(p, DARK(0.13), x, y, 1, 1);
      if ((x + y) % 2 && (Math.abs(t + 0.25) < 0.13 || Math.abs(t - 0.45) < 0.13)) box(p, DARK(t < 0 ? 0.07 : 0.12), x, y, 1, 1);
    }
    if (pattern === "bands" && (y - foot) % 14 === 0) box(p, DARK(0.24), x0 - half, y, half * 2 + 1, 1);
  }
  // Where the paint has come off.
  for (const [x, y, w, h] of [[-6, 17, 3, 2], [3, 31, 4, 3], [-8, 44, 3, 3], [5, 58, 3, 2]]) if (foot + y + h < top - 12) {
    box(p, brick[0], x0 + x, foot + y, w, h);
    box(p, brick[1], x0 + x, foot + y, w - 1, 1);
    box(p, DARK(0.3), x0 + x + 1, foot + y + 1, 1, 1);
  }
  // Rust runs down from the balcony.
  for (const [x, h] of [[-6, 8], [-5, 5], [1, 10], [5, 6], [6, 12]]) for (let j = 0; j < h; j++) if (j < h * 0.5 || (j + x) % 2) box(p, `rgba(150,72,38,${0.5 - (j / h) * 0.34})`, x0 + x, foot + 1 + j, 1, 1);
  for (const x of [-9, -5, 0, 5, 9]) box(p, iron, x0 + x, foot, 1, 2);
  // The door.
  for (const x of [-4, 4]) box(p, post, x0 + x, top - 12, 1, 12);
  box(p, lintel, x0 - 3, top - 13, 7, 2);
  for (const x of [-1, 1, 3]) box(p, DARK(0.28), x0 + x, top - 11, 1, 10);
  box(p, "#ffd257", x0 + 2, top - 6, 1, 1);
  box(p, step, x0 - 5, top - 1, 11, 1);
  // The lamp's glass, and the roof over it.
  for (let y = lamp - 4; y < lamp + 5; y += 2) box(p, PALE(glass), x0 - 5, y, 11, 1);
  for (const x of [-3, 3]) box(p, DARK(0.28), x0 + x, lamp - 5, 1, 11);
  for (let i = 3; i < 10; i++) {
    box(p, DARK(0.2), x0 + Math.round(i * 0.45), lamp - 15 + i, 1, 1);
    box(p, PALE(0.22), x0 - Math.round(i * 0.5), lamp - 15 + i, 1, 1);
  }
  box(p, DARK(0.35), x0 - 9, lamp - 6, 19, 1);
}

function cottage(p, { cottage: left, tower: x0, top }, { stones, ivy, path, snow }, any) {
  // Roof tiles.
  for (let i = snow ? 10 : 1; i < 15; i++) {
    const x1 = left + 14 - i * 1.25, w = 2 + i * 2.5;
    for (let x = Math.round(x1); x < x1 + w - 0.5; x++) if (i % 3 === 0 ? (x + i) % 5 > 0 : (x + Math.floor(i / 3) * 2) % 4 === 0) box(p, DARK(i % 3 ? 0.24 : 0.16), x, top - 36 + i, 1, 1);
    if (i % 3 === 1) for (let x = Math.round(x1) + 1; x < x1 + w * 0.6; x += 4) box(p, PALE(0.13), x, top - 36 + i, 2, 1);
  }
  // Bricks in the chimney, stones at the foot of the wall, and planks in the door.
  for (let y = top - 37, i = 0; y < top - 29; y += 2, i++) {
    box(p, DARK(0.2), left + 22, y, 4, 1);
    box(p, DARK(0.2), left + 23 + (i % 2), y + 1, 1, 1);
  }
  for (let x = left, i = 0; x < left + 30; x += 3 + (i % 2), i++) if (x + 3 <= left + 12 || x >= left + 18) {
    const w = Math.min(3, left + 30 - x);
    box(p, stones[i % 3], x, top - 5, w, 4);
    box(p, DARK(0.28), x, top - 3 + (i % 2), w, 1);
  }
  for (const x of [13, 15, 17]) box(p, DARK(0.26), left + x, top - 14, 1, 13);
  if (snow) return;
  // Ivy up the corner, and a path from door to door.
  for (let i = 0; i < 62; i++) {
    const y = any() ** 0.7 * 22;
    box(p, ivy[i % 3], left + 30 - any() * (3 + y * 0.32), top - 23 + y, 1 + (i % 3 === 0), 1);
  }
  for (let x = x0 - 4; x < left + 16; x++) {
    box(p, path[0], x, top - 2, 1, Math.sin(x * 0.5) > 0.2 ? 2 : 1);
    if (x % 4 === 1) box(p, path[1], x, top - 1, 2, 1);
  }
}

function cliff(p, place, { lichen, ledge, straw, gull, snow }, any, end) {
  const { top, topX } = place, deep = place.dock.y - top - 14;
  const inWall = (x, y) => x > shore(place, y) + 3 && x < end && y > top + 6 && y < footAt(place, x) - 3;
  // Layers in the rock.
  for (let x = Math.floor(topX - 24); x < end; x++) for (let k = 0; k < 4; k++) {
    const y = Math.round(top + 13 + k * 14 + Math.sin(x * 0.045 + k) * 4 + Math.sin(x * 0.19) * 1.2);
    if (inWall(x, y) && (x * 7 + k * 3) % 9 < 6) box(p, PALE(0.12), x, y, 1, 1), box(p, DARK(0.16), x, y + 1, 1, 1);
  }
  // Cracks that wander down, each with a light edge.
  for (let i = 0; i < (end - topX) / 6; i++) {
    let x = topX - 10 + any() * (end - topX), y = top + 9 + any() * deep;
    for (let j = 0, n = 5 + any() * 10; j < n; j++, y++) {
      if (inWall(x, y)) {
        box(p, DARK(0.42), x, y, 1, 1);
        if (j % 3 === 0) box(p, PALE(0.14), x - 1, y, 1, 1);
      }
      if (any() < 0.36) x += any() < 0.5 ? -1 : 1;
    }
  }
  if (snow) return;
  for (let i = 0; i < (end - topX) / 9; i++) {
    const cx = topX - 6 + any() * (end - topX), cy = top + 10 + any() * deep;
    for (let j = 0; j < 9; j++) {
      const x = cx + (any() - 0.5) * 6, y = cy + (any() - 0.5) * 4;
      if (inWall(x, y)) box(p, lichen[i % 3 ? 0 : 1], x, y, 1, 1);
    }
  }
  // A gull on its nest, to the right of the chalk marks (traces.js).
  const x = Math.round(topX + 66), y = top + 21;
  if (!inWall(x, y + 4) || x > place.W - 7 && !place.slope) return;
  box(p, ledge, x - 5, y + 1, 11, 1);
  box(p, DARK(0.4), x - 5, y + 2, 11, 1);
  box(p, straw, x - 3, y, 7, 1);
  box(p, gull, x - 1, y - 3, 4, 3);
  box(p, gull, x - 2, y - 4, 2, 2);
  box(p, "#ffb347", x - 3, y - 3, 1, 1);
  box(p, PALE(0.3), x + 1, y + 3, 1, 5);
  box(p, PALE(0.2), x - 2, y + 3, 1, 3);
}

function beach(p, place, { ripple, shells, star }, any) {
  const { dock, baseX, H } = place, sand = place.sand ?? Infinity, start = (x) => (x < sand ? footAt(place, x) + 5 : dock.y);
  const onSand = (x, y) => y > start(x) && y < H && x > shore(place, y) + 11 && x < beachEnd(place, y) - (place.sandEnd ? 14 : 3);
  // Ripples in the sand.
  for (let y = dock.y + 4; y < H + 4; y += 5) for (let x = baseX - 20 + ((y * 13) % 17); x < (place.sandEnd ?? place.W); x += 15 + ((x * 7 + y) % 9)) {
    const wide = 7 + ((x + y) % 7);
    for (let i = 0; i < wide; i++) {
      const up = Math.round(y - Math.sin((i / wide) * Math.PI) * 1.6);
      if (onSand(x + i, up)) box(p, PALE(ripple), x + i, up, 1, 1), box(p, DARK(0.15), x + i, up + 1, 1, 1);
    }
  }
  // What the sea left there. On the other beach there's what washed up (day.js), so nothing there looks like it.
  for (let i = 0; i < (H - dock.y) / 2.4; i++) {
    const y = dock.y + 7 + any() * (H - dock.y - 7), x = shore(place, y) + 13 + any() ** 1.6 * 60, color = shells[i % 4];
    if (!onSand(x, y)) continue;
    box(p, color, x, y, 2, 1);
    if (i % 4 < 3) box(p, color, x, y - 1, 1, 1);
    box(p, DARK(0.24), x, y + 1, 2, 1);
  }
  const x = Math.round(shore(place, dock.y + 26) + 24), y = Math.round(dock.y + 26);
  if (onSand(x, y)) for (const [dx, dy] of [[0, -2], [0, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [-1, 1], [1, 1], [-2, 2], [2, 2]]) box(p, star, x + dx, y + dy, 1, 1);
}

/** Planks, weed on the posts, and a rope around one of them. */
function dock(p, { dock: { x, to, y } }, { weed, rope }) {
  for (let i = x + 3; i < to + 3; i += 4) box(p, DARK(0.32), i, y - 1, 1, 3);
  for (let i = x + 2; i < to; i += 9) box(p, PALE(0.18), i, y + 2, 1, 7), box(p, weed, i, y + 7, 2, 2);
  box(p, rope, x + 11, y + 3, 2, 2);
  box(p, DARK(0.3), x + 11, y + 4, 2, 1);
}

/** What only the day shows: the shed's boards and shingles, the leaves and bark of the tree, and stones and roots in the slope. */
function byDay(p, place, { ivy }, any) {
  const { shed, tree, garden, slope, sand, top } = place;
  for (let i = 1; i < 9; i++) for (let x = shed - 13 - i; x < shed + 13 + i; x++) if (i % 3 === 2 ? (x + i) % 6 > 0 : (x + Math.floor(i / 3) * 3) % 5 === 0) box(p, DARK(i % 3 === 2 ? 0.14 : 0.24), x, top - 33 + i, 1, 1);
  for (const x of [-18, 15]) for (let y = top - 23; y < top - 1; y += 4) box(p, DARK(0.22), shed + x + (y % 3), y, 1, 2);
  for (let i = 0; i < 7; i++) for (let y = top - 21 + ((i * 5) % 7); y < top - 2; y += 8) box(p, PALE(0.1), shed - 13 + i * 5, y, 2, 1);
  for (let x = shed - 11; x < shed + 10; x += 5) box(p, DARK(0.25), x + 3, top - 10, 1, 2);
  // Leaves, brighter where the light is.
  for (let i = 0; i < 190; i++) {
    const a = any() * Math.PI * 2, r = Math.sqrt(any()), x = Math.cos(a) * r * 17, y = Math.sin(a) * r * 13, lit = x + y < -5, dark = x + y > 7;
    box(p, lit ? "#b4e884" : dark ? "#357a48" : i % 2 ? "#5da554" : "#7fca66", tree + 1 + x, top - 30 + y, 1 + (i % 2), 1);
  }
  for (let y = top - 21; y < top - 3; y++) if (y % 3) box(p, DARK(0.24), tree + ((y >> 1) % 2), y, 1, 1);
  // Lumps in the garden's earth.
  for (let i = 0; i < 26; i++) box(p, i % 2 ? DARK(0.28) : PALE(0.16), garden - 23 + any() * 45, top - 3 + any() * 3, 2, 1);
  // Tufts down the slope.
  for (let x = slope + 2; x < sand - 8; x += 3) {
    const y = ground(place, x);
    box(p, ivy[x % 3], x, y + 1 + any() * 2, 2, 1);
    if (x % 4 === 0) box(p, "#a5dd76", x, y - 1, 2, 1);
  }
}

function shade(p, place, { edge, ridge, rock, sand }, end) {
  const { tower: x0, lamp, top, cottage: left, dock, topX, H } = place, foot = lamp + 14;
  // On the tower: the balcony's shadow, and darker away from the light and at the bottom.
  for (let y = foot; y < top; y++) {
    const half = halfAt(lamp, y);
    for (let x = Math.round(x0 - half); x <= Math.round(x0 + half); x++) {
      const t = (x - x0) / half, under = 4.5 + t * 2.4;
      if (y < foot + under) box(p, DARK(y < foot + under - 1.6 ? 0.42 : 0.24), x, y, 1, 1);
      if (t > 0.72) box(p, DARK(0.2), x, y, 1, 1);
      if (t < -0.84) box(p, edge, x, y, 1, 1);
      if (y > top - 9 && dots(x, y, (y - top + 9) / 20)) box(p, DARK(0.2), x, y, 1, 1);
    }
  }
  // Under the cottage's roof, on its far side, and along both roofs' edges.
  box(p, DARK(0.38), left, top - 21, 30, 2);
  for (let x = left; x < left + 30; x++) if (dots(x, 1, 0.5)) box(p, DARK(0.3), x, top - 19, 1, 1);
  box(p, DARK(0.18), left + 25, top - 21, 5, 20);
  for (let i = 0; i < 15; i++) box(p, ridge, left + 14 - i * 1.25, top - 36 + i, 1, 1), box(p, DARK(0.2), left + 14 + i * 0.3, top - 36 + i, 1 + i * 0.95, 1);
  for (let i = 0; i < 10; i++) box(p, ridge, x0 - i, lamp - 15 + i, 1, 1), box(p, DARK(0.22), x0 + 1 + i * 0.3, lamp - 15 + i, i * 0.7, 1);
  // What they throw on the grass.
  throwOn(p, x0 + 9, 20, top);
  throwOn(p, left + 30, 18, top);
  // The cliff is darkest under the grass and at its foot, and lightest by the sea.
  for (let x = Math.floor(topX - 30); x < end; x++) {
    const drape = 7 + Math.sin(x * 0.17) * 3 + Math.sin(x * 0.46) * 2, bottom = footAt(place, x);
    for (let y = top + 1; y <= bottom; y++) {
      const from = x - shore(place, y);
      if (from < 1) continue;
      if (dots(x, y, 1 - (y - top - 2) / drape)) box(p, DARK(0.34), x, y, 1, 1);
      if (dots(x, y, 1 - (bottom - y) / 9)) box(p, DARK(0.26), x, y, 1, 1);
      if (dots(x, y, (from - 16) / 90)) box(p, DARK(0.17), x, y, 1, 1);
      if (from > 1 && dots(x, y, 0.72 - from / 18)) box(p, rock, x, y, 1, 1);
    }
    for (let y = bottom + 1; y < Math.min(H, bottom + 26); y++) if (dots(x, y, 0.75 - (y - bottom) / 24) && x > shore(place, y) + 6) box(p, DARK(0.15), x, y, 1, 1);
    for (let y = bottom + 14; y < H; y++) {
      const from = x - shore(place, y);
      if (from > 8 && dots(x, y, 0.62 - from / 60)) box(p, sand, x, y, 1, 1);
    }
  }
  box(p, DARK(0.3), dock.x, dock.y + 2, dock.to - dock.x + 4, 1);
}
function throwOn(p, x, wide, top) {
  for (let i = 0; i < wide; i++) box(p, DARK(0.3 * (1 - i / wide) + 0.06), x + i, top - 2, 1, 3);
}
function shadeByDay(p, { shed, tree, camp, top }) {
  // Inside the shed it's dark under the roof, and its front has a lit edge.
  box(p, DARK(0.34), shed - 18, top - 25, 36, 2);
  for (let x = shed - 15; x < shed + 15; x++) for (let y = top - 23; y < top - 17; y++) if (dots(x, y, 0.8 - (y - top + 23) / 7)) box(p, DARK(0.24), x, y, 1, 1);
  box(p, PALE(0.3), shed - 13, top - 33, 26, 1);
  for (let i = 0; i < 9; i++) box(p, DARK(0.2), shed + 4 + i, top - 33 + i, 9, 1);
  box(p, DARK(0.2), shed + 9, top - 22, 6, 21);
  // Under the leaves, and on the grass.
  box(p, DARK(0.34), tree - 1, top - 21, 3, 4);
  for (let i = 0; i < 34; i++) box(p, DARK(0.3 * (1 - Math.abs(i - 15) / 20)), tree - 13 + i, top - 2, 1, 3);
  throwOn(p, shed + 18, 16, top);
  for (const x of [-3, 13]) throwOn(p, camp + x, 5, top), box(p, DARK(0.2), camp + x - 2, top - 6, 2, 4);
}
