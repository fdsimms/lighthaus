// The side of the island: a wall of rock under the grass, and a flat beach at its foot, which the dock and the steps start from.
// It used to be one dark shape with surf all the way up to the grass, and nobody could tell whether that was a cliff or a flat shore
// (the owner's point, 28 December 2026). So surf only goes where the water meets the beach, and what stands up and what lies flat look different.
//
// By day the island is wider than the window (dayplace.js), and then the wall ends at the slope and the beach at the sea beyond it.
import { shore } from "./place.js";

const NIGHT_ROCK = { base: "#45416d", other: "#3d3963", light: "#625e92", dark: "#2c294c", edge: "#8580b4", shade: "#262342", ledge: "#625e92" };
/** What the coast looks like at night, on the icy sea, and by day. */
const LOOKS = {
  night: {
    rock: NIGHT_ROCK, sand: { dry: "#7b6d86", light: "#948292", dark: "#66597c", wet: "#50487a", shade: "#4b4269", stone: "#524e7c" },
    surf: "#a9c4ee", foam: "#6f8cc6", wood: ["#5f3b2a", "#b98a5e"], green: ["#4f8a63", "#3f7255"], weed: "#4c7a5c", cap: NIGHT_ROCK.edge,
  },
  icy: {
    rock: { ...NIGHT_ROCK, ledge: "#dfe8fb" }, sand: { dry: "#a3b3dc", light: "#d5e0f8", dark: "#8596c8", wet: "#667cb5", shade: "#6676ac", stone: "#5b6a9e" },
    surf: "#a9c4ee", foam: "#6f8cc6", wood: ["#5f3b2a", "#b98a5e"], cap: "#dfe8fb",
  },
  day: {
    rock: { base: "#978aae", other: "#8b7ea4", light: "#b7abcb", dark: "#6c6088", edge: "#d6cde4", shade: "#5f5479", ledge: "#c9bfd9" },
    sand: { dry: "#f4dca4", light: "#fff0c8", dark: "#dfbd80", wet: "#c49c68", shade: "#c9a36c", stone: "#b3a2b8" },
    surf: "#f6fdf8", foam: "#cdeef0", wood: ["#8a5a3c", "#e2b581"], green: ["#7cc062", "#5da554"], weed: "#7f9a5e", cap: "#d6cde4",
  },
};

/** Where the wall stops and the beach starts. It comes a little closer to the right. */
export const footAt = ({ dock, W, baseX }, x) => dock.y - 8 + Math.round(Math.min(1, Math.max(0, (x - baseX) / (W - baseX))) ** 2 * 7 + Math.sin(x * 0.21) * 1.2);

/** `fill` draws a box in one color, and `any` gives the same numbers every time. `roof` is how high the ground is over the wall at x. */
export function drawCoast(place, fill, any, look = "night", roof = () => place.top) {
  const colors = LOOKS[look];
  beach(place, fill, any, colors);
  wall(place, fill, any, colors, roof);
  boulders(place, fill, any, colors);
  steps(place, fill, colors);
}

/** Where the beach ends on the right, this far down: at the side of the window, or around the end of the island. */
function beachEnd({ W, dock, slope, sand, sandEnd }, y) {
  if (!sandEnd) return W;
  const far = (y - (dock.y - 4)) / 13;
  // Higher up than that there's only the wall.
  if (far < 0) return slope;
  return far < 1 ? sand - 6 + (sandEnd - sand + 6) * Math.sqrt(far) : sandEnd + (far - 1) * 5 + Math.sin(y * 0.35) * 1.5;
}

function beach(place, fill, any, { sand: colors, surf, foam, weed }) {
  const { H, dock, sandEnd } = place, from = dock.y - 10, edge = (y) => shore(place, y) + Math.sin(y * 0.37) * 1.4;
  for (let y = from; y < H; y++) {
    const x = edge(y), wet = 5 + Math.sin(y * 0.23) * 1.6, end = beachEnd(place, y);
    fill(colors.dry, x, y, end - x, 1);
    fill(colors.wet, x, y, wet, 1);
    fill(colors.dark, x + wet, y, 2, 1);
    // One wave on the sand, and one that's still coming in.
    fill(surf, x - 1, y, 2, 1);
    if ((y * 7) % 11 < 7) fill(foam, x - 7 - Math.sin(y * 0.29) * 2, y, 2, 1);
    if (!sandEnd || end < place.sand + 2) continue;
    // Around the far end, the water comes from behind too, so the first rows there are wet all along.
    const before = Math.max(place.sand, beachEnd(place, y - 1)), shoal = Math.max(4, end - before);
    fill(colors.dark, end - shoal - 3, y, 3, 1);
    fill(colors.wet, end - shoal, y, shoal, 1);
    fill(surf, Math.max(before, end - 1), y - (end - before > 3 ? 1 : 0), Math.max(2, end - before), 1);
    if ((y * 5) % 9 < 6) fill(foam, end + 4 + Math.sin(y * 0.3) * 2, y, 2, 1);
  }
  const right = (y) => beachEnd(place, y) - (sandEnd ? 12 : 0), spots = ((right(H) - shore(place, H)) * (H - from)) / 34;
  for (let i = 0; i < spots; i++) {
    const y = from + 6 + Math.floor(any() * (H - from - 6)), x = edge(y) + 11 + any() * (right(y) - edge(y) - 11);
    fill([colors.light, colors.light, colors.dark, colors.stone][Math.floor(any() * 4)], x, y, 1 + any() * 3, 1);
  }
  // What the last tide left behind.
  if (weed) for (let y = from + 12; y < H; y += 2 + Math.floor(any() * 4)) fill(weed, edge(y) + 10 + any() * 2, y, 1 + any() * 3, 1);
}

/** Blocks of rock in a few rows, each with its light side to the sea. Every column goes straight down, which is what makes it a wall. */
function wall(place, fill, any, { rock, sand, green }, roof) {
  const { top, dock, baseX } = place, end = place.sand ?? place.W, tall = dock.y - 8 - top, rows = Math.max(2, Math.round(tall / 15)), color = [], left = Math.floor(shore(place, dock.y)) - 4;
  for (let row = 0; row < rows; row++) for (let x = left; x < end;) {
    const wide = 5 + Math.floor(any() * 8), start = row ? Math.round(top + (row * tall) / rows + (any() - 0.5) * 7) : top, tone = any() < 0.5 ? rock.base : rock.other;
    const crack = any() < 0.5 ? 2 + Math.floor(any() * (wide - 3)) : 0, deep = start + 4 + any() * 10;
    for (let i = 0; i < wide && x + i < end; i++) for (let y = start; y <= footAt(place, x + i); y++) {
      const on = (color[y] ??= []);
      on[x + i] = i === wide - 1 ? rock.dark : y === start && row ? rock.ledge : i === 0 ? rock.light : crack === i && y > deep ? rock.dark : tone;
    }
    x += wide;
  }
  // It gets darker under the grass and at the bottom.
  for (let y = top; y < color.length; y++) {
    const edge = Math.round(shore(place, y) + [0, 1, 1, 0, -1, -1, 0, 1, 0][Math.floor(y / 3) % 9]);
    for (let x = edge; x < end; x++) {
      const at = color[y]?.[x], over = roof(x);
      if (!at || y < over || y > footAt(place, x)) continue;
      fill(y < over + 4 || (y > footAt(place, x) - 3 && (x + y) % 2) ? rock.shade : at, x, y, 1, 1);
    }
    if (y <= footAt(place, edge)) fill(rock.edge, edge, y, y % 7 < 5 ? 2 : 1, 1);
  }
  // Its shadow on the beach.
  for (let x = Math.round(shore(place, dock.y - 8)) + 1; x < end; x++) fill(sand.shade, x, footAt(place, x) + 1, 1, x % 5 < 3 ? 3 : 2);
  // Something grows on the ledges.
  if (green) for (let i = 0; i < (end - baseX) / 22; i++) {
    const x = place.topX + 14 + any() * (end - place.topX - 22), y = top + 12 + any() * Math.max(4, tall - 22), long = 4 + any() * 6;
    if (y > roof(x + long) + 9) for (let j = 0; j < long; j++) fill(green[any() < 0.5 ? 0 : 1], x + j, y - (any() < 0.4 ? 1 : 0), 1, 2);
  }
}

/** They fell off the wall, and lie at its foot. The first ones are in the water. */
function boulders(place, fill, any, { rock, sand, surf, cap }) {
  const { dock } = place, end = place.slope ?? place.W, from = shore(place, dock.y - 8), spots = [-3, 2];
  for (let x = from + 26; x < end - 4; x += 15 + any() * 22) spots.push(x - from);
  spots.forEach((far, i) => {
    const x = Math.round(from + far), foot = footAt(place, x) + (i < 2 ? i * 2 - 1 : 3), r = i < 2 ? 3 + i : 2 + Math.floor(any() * 3);
    for (let j = -r; j <= 1; j++) {
      const half = Math.round(Math.sqrt(Math.max(1, r * r - j * j)) * 1.25);
      fill(rock.base, x - half, foot + j, half * 2 + 1, 1);
      fill(j < -r + 2 ? cap : rock.light, x - half, foot + j, j < -r + 2 ? half + 1 : 2, 1);
      fill(rock.dark, x + half - 1, foot + j, 2, 1);
    }
    if (i < 2) fill(surf, x - r - 3, foot + 2, r * 2 + 3, 1);
    else fill(sand.shade, x - r, foot + 2, r * 2 + 3, 1);
  });
}

/** Up the wall from the dock. */
function steps(place, fill, { wood, rock }) {
  const { dock, top } = place;
  for (let y = dock.y - 3; y > top + 1; y--) for (const side of [4, 11]) fill(wood[0], shore(place, y) + side, y, 1, 1);
  for (let y = dock.y - 5, i = 0; y > top + 3; y -= 5, i++) {
    fill(wood[1], shore(place, y) + 5 + (i % 2), y, 6, 1);
    fill(rock.shade, shore(place, y) + 5 + (i % 2), y + 1, 6, 1);
  }
}
