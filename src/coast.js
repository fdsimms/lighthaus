// The side of the island: a wall of rock under the grass, and a flat beach at its foot, which the dock and the steps start from.
// It used to be one dark shape with surf all the way up to the grass, and nobody could tell whether that was a cliff or a flat shore
// (the owner's point, 28 December 2026). So surf only goes where the water meets the beach, and what stands up and what lies flat look different.
import { shore } from "./place.js";

const ROCK = { base: "#45416d", other: "#3d3963", light: "#625e92", dark: "#2c294c", edge: "#8580b4", shade: "#262342" };
const SAND = { dry: "#7b6d86", light: "#948292", dark: "#66597c", wet: "#50487a", shade: "#4b4269", stone: "#524e7c" };
const SNOWY = { dry: "#a3b3dc", light: "#d5e0f8", dark: "#8596c8", wet: "#667cb5", shade: "#6676ac", stone: "#5b6a9e" };
const SURF = "#a9c4ee", FOAM = "#6f8cc6", PLANT = "#4c7a5c";

/** Where the wall stops and the beach starts. It comes a little closer to the right. */
export const footAt = ({ dock, W, baseX }, x) => dock.y - 8 + Math.round(Math.max(0, (x - baseX) / (W - baseX)) ** 2 * 7 + Math.sin(x * 0.21) * 1.2);

/** `fill` draws a box in one color, and `any` gives the same numbers every time. */
export function drawCoast(place, fill, any, icy = false) {
  beach(place, fill, any, icy);
  wall(place, fill, any, icy);
  boulders(place, fill, any, icy);
  steps(place, fill);
}

function beach(place, fill, any, icy) {
  const { W, H, dock } = place, from = dock.y - 10, colors = icy ? SNOWY : SAND, edge = (y) => shore(place, y) + Math.sin(y * 0.37) * 1.4;
  for (let y = from; y < H; y++) {
    const x = edge(y), wet = 5 + Math.sin(y * 0.23) * 1.6;
    fill(colors.dry, x, y, W - x, 1);
    fill(colors.wet, x, y, wet, 1);
    fill(colors.dark, x + wet, y, 2, 1);
    // One wave on the sand, and one that's still coming in.
    fill(SURF, x - 1, y, 2, 1);
    if ((y * 7) % 11 < 7) fill(FOAM, x - 7 - Math.sin(y * 0.29) * 2, y, 2, 1);
  }
  const spots = ((W - shore(place, H)) * (H - from)) / 34;
  for (let i = 0; i < spots; i++) {
    const y = from + 6 + Math.floor(any() * (H - from - 6)), x = edge(y) + 11 + any() * (W - edge(y) - 11);
    fill([colors.light, colors.light, colors.dark, colors.stone][Math.floor(any() * 4)], x, y, 1 + any() * 3, 1);
  }
  // What the last tide left behind.
  if (!icy) for (let y = from + 12; y < H; y += 2 + Math.floor(any() * 4)) fill(PLANT, edge(y) + 10 + any() * 2, y, 1 + any() * 3, 1);
}

/** Blocks of rock in a few rows, each with its light side to the sea. Every column goes straight down, which is what makes it a wall. */
function wall(place, fill, any, icy) {
  const { W, top, dock, baseX } = place, tall = dock.y - 8 - top, rows = Math.max(2, Math.round(tall / 15)), color = [], left = Math.floor(shore(place, dock.y)) - 4;
  for (let row = 0; row < rows; row++) for (let x = left; x < W;) {
    const wide = 5 + Math.floor(any() * 8), start = row ? Math.round(top + (row * tall) / rows + (any() - 0.5) * 7) : top, tone = any() < 0.5 ? ROCK.base : ROCK.other;
    const crack = any() < 0.5 ? 2 + Math.floor(any() * (wide - 3)) : 0, deep = start + 4 + any() * 10;
    for (let i = 0; i < wide && x + i < W; i++) for (let y = start; y <= footAt(place, x + i); y++) {
      const on = (color[y] ??= []);
      on[x + i] = i === wide - 1 ? ROCK.dark : y === start && row ? (icy ? "#dfe8fb" : ROCK.light) : i === 0 ? ROCK.light : crack === i && y > deep ? ROCK.dark : tone;
    }
    x += wide;
  }
  // It gets darker under the grass and at the bottom.
  for (let y = top; y < color.length; y++) {
    const edge = Math.round(shore(place, y) + [0, 1, 1, 0, -1, -1, 0, 1, 0][Math.floor(y / 3) % 9]);
    for (let x = edge; x < W; x++) {
      const at = color[y]?.[x];
      if (!at || y > footAt(place, x)) continue;
      fill(y < top + 4 || (y > footAt(place, x) - 3 && (x + y) % 2) ? ROCK.shade : at, x, y, 1, 1);
    }
    if (y <= footAt(place, edge)) fill(ROCK.edge, edge, y, y % 7 < 5 ? 2 : 1, 1);
  }
  // Its shadow on the beach.
  const { shade } = icy ? SNOWY : SAND;
  for (let x = Math.round(shore(place, dock.y - 8)) + 1; x < W; x++) fill(shade, x, footAt(place, x) + 1, 1, x % 5 < 3 ? 3 : 2);
  // Something grows on the ledges.
  if (!icy) for (let i = 0; i < (W - baseX) / 22; i++) {
    const x = place.topX + 14 + any() * (W - place.topX - 22), y = top + 12 + any() * Math.max(4, tall - 22), long = 4 + any() * 6;
    for (let j = 0; j < long; j++) fill(any() < 0.5 ? "#4f8a63" : "#3f7255", x + j, y - (any() < 0.4 ? 1 : 0), 1, 2);
  }
}

/** They fell off the wall, and lie at its foot. The first ones are in the water. */
function boulders(place, fill, any, icy) {
  const { W, dock } = place, from = shore(place, dock.y - 8), spots = [-3, 2];
  for (let x = from + 26; x < W - 4; x += 15 + any() * 22) spots.push(x - from);
  spots.forEach((far, i) => {
    const x = Math.round(from + far), foot = footAt(place, x) + (i < 2 ? i * 2 - 1 : 3), r = i < 2 ? 3 + i : 2 + Math.floor(any() * 3);
    for (let j = -r; j <= 1; j++) {
      const half = Math.round(Math.sqrt(Math.max(1, r * r - j * j)) * 1.25);
      fill(ROCK.base, x - half, foot + j, half * 2 + 1, 1);
      fill(j < -r + 2 ? (icy ? "#dfe8fb" : ROCK.edge) : ROCK.light, x - half, foot + j, j < -r + 2 ? half + 1 : 2, 1);
      fill(ROCK.dark, x + half - 1, foot + j, 2, 1);
    }
    if (i < 2) fill(SURF, x - r - 3, foot + 2, r * 2 + 3, 1);
    else fill(icy ? SNOWY.shade : SAND.shade, x - r, foot + 2, r * 2 + 3, 1);
  });
}

/** Up the wall from the dock. */
function steps(place, fill) {
  const { dock, top } = place;
  for (let y = dock.y - 3; y > top + 1; y--) for (const side of [4, 11]) fill("#5f3b2a", shore(place, y) + side, y, 1, 1);
  for (let y = dock.y - 5, i = 0; y > top + 3; y -= 5, i++) {
    fill("#b98a5e", shore(place, y) + 5 + (i % 2), y, 6, 1);
    fill(ROCK.shade, shore(place, y) + 5 + (i % 2), y + 1, 6, 1);
  }
}
