// The island by day: the sky, the sea and the land in the colors of each hour, and everything that stands on it. Drawn once for each size of window.
import { paintOf } from "./paint.js";
import { drawCoast } from "./coast.js";
import { ground } from "./dayplace.js";
import { same } from "./brush.js";
import { addDetails } from "./details.js";
import { paper } from "./pictures.js";
import { drawWater } from "./water.js";

/** The parts of the day. The last is when it ends, and what comes after that is the evening (view.js). */
export const HOURS = ["morning", "noon", "afternoon", "sunset"];
// The sky at each of them, from the top down.
const SKIES = [
  ["#6c93d6", "#8cabe0", "#b0c3e8", "#d8d3e4", "#f7d6c4", "#ffe6b4"],
  ["#3c8edb", "#55a1e4", "#74b7ec", "#98ccf2", "#bce0f6", "#dcf1fa"],
  ["#5d8ecb", "#83a4d2", "#b3b6ce", "#e6c6b2", "#ffd097", "#ffe3a0"],
  ["#4a4a8f", "#7d5a9c", "#b9638f", "#e8796f", "#ff9f5e", "#ffd27a"],
];
/** What the light does to everything on land, as a color to multiply it with. */
export const TINTS = [[255, 238, 226], [255, 255, 255], [255, 226, 186], [228, 146, 142]];

function sky(place, colors) {
  const { W, horizon } = place, p = paper(W, horizon), bands = colors.length;
  for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
    const at = (y / horizon) ** 1.15 * bands, band = Math.min(bands - 1, Math.floor(at)), part = at - band;
    const dot = band < bands - 1 && part > 0.72 && (x + y) % 2 === 0 && (part > 0.88 || x % 4 < 2);
    p.fillStyle = colors[dot ? band + 1 : band];
    p.fillRect(x, y, 1, 1);
  }
  return p.canvas;
}
/** `paint` is what the lighthouse is painted in (paint.js). */
export function drawDay(place, paint) {
  const seas = HOURS.map((name) => {
    const p = paper(place.world, place.H);
    drawWater(p, place, place.world, name);
    return p.canvas;
  });
  return { skies: SKIES.map((colors) => sky(place, colors)), seas, land: land(place, paintOf(paint, "day")) };
}

function land(isle, paint) {
  const { H, topX, dock, world, slope, sand } = isle, p = paper(world, H), any = same(31), high = (x) => ground(isle, x);
  const fill = (color, x, y, w, h) => {
    p.fillStyle = color;
    p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  drawCoast(isle, fill, any, "day", high);
  // Grass on top and down the slope, which ends in the sand. The blades that move are drawn by breeze.js.
  for (let x = Math.round(topX) - 1; x < sand; x++) {
    const y = Math.round(high(x)), thin = x > sand - 9;
    if (thin && any() < (x - sand + 9) / 9) continue;
    fill("#a5dd76", x, y - 2, 1, 1);
    fill("#86c966", x, y - 1, 1, 3);
    if (thin) continue;
    if (x > slope) fill("#74b85c", x, y + 2, 1, 2);
    if (x % 3 === 0) fill("#5da554", x, y + 1, 1, 1 + any() * 4);
  }

  const long = dock.to - dock.x + 4;
  for (let x = dock.x + 2; x < dock.to; x += 9) fill("#7a4e38", x, dock.y + 2, 2, 7);
  fill("#d99c68", dock.x, dock.y - 1, long, 1);
  fill("#b27a50", dock.x, dock.y, long, 2);
  fill("#ffd257", dock.x, dock.y - 5, 2, 2);
  fill("#7a4e38", dock.x, dock.y - 3, 1, 3);

  cottage(isle, fill);
  camp(isle, fill);
  garden(isle, fill);
  shed(isle, fill);
  tree(isle, fill, any);
  lighthouse(isle, fill, paint);
  addDetails(p, isle, "day");
  return p.canvas;
}

function cottage({ cottage: left, top }, fill) {
  fill("#c98672", left, top - 21, 30, 20);
  fill("#b57163", left + 21, top - 21, 9, 20);
  for (let y = top - 18; y < top - 2; y += 4) for (let x = left + (y % 8 ? 1 : 4); x < left + 28; x += 7) fill("#d99a85", x, y, 3, 1);
  for (let i = 0; i < 15; i++) {
    fill("#7a5080", left + 14 - i * 1.25, top - 36 + i, 2 + i * 2.5, 1);
    fill("#a87aa4", left + 14 - i * 1.25, top - 36 + i, 1.5 + i * 0.5, 1);
    if (i % 4 === 3) fill("#643f6c", left + 15 - i * 1.1, top - 36 + i, i * 2.2, 1);
  }
  fill("#93637a", left + 22, top - 38, 4, 10);
  fill("#c08a96", left + 22, top - 38, 1, 10);
  for (const x of [4, 20]) {
    fill("#fff3d0", left + x - 1, top - 17, 9, 9);
    fill("#7fc4e0", left + x, top - 16, 7, 7);
    fill("#d8f1f8", left + x, top - 16, 3, 2);
    fill("#fff3d0", left + x + 3, top - 16, 1, 7);
    fill("#8a5a3c", left + x - 1, top - 8, 9, 2);
    for (let i = 0; i < 4; i++) fill(["#ff9db4", "#ffd257"][i % 2], left + x + i * 2, top - 9, 1, 1);
  }
  fill("#4d8f96", left + 12, top - 14, 6, 13);
  fill("#6cb4b8", left + 12, top - 14, 2, 13);
  fill("#ffd257", left + 16, top - 8, 1, 1);
}

/** Two crates to sit on, and a fire with a kettle over it. */
function camp({ camp: x, top }, fill) {
  for (const at of [-10, 6]) {
    fill("#c08a58", x + at, top - 6, 7, 4);
    fill("#e2b581", x + at, top - 6, 7, 1);
    fill("#8a5a3c", x + at + 3, top - 5, 1, 3);
  }
  fill("#6a5f8c", x - 1, top - 3, 5, 1);
  fill("#4a4058", x - 2, top - 11, 1, 9);
  fill("#4a4058", x + 4, top - 11, 1, 9);
  fill("#4a4058", x - 2, top - 11, 7, 1);
  fill("#5d7fb8", x, top - 9, 3, 3);
  fill("#8fb0dc", x, top - 9, 1, 2);
}

/** Dark earth behind a low fence. The fence and the sunflowers, which get picked, are drawn by dayview.js. */
function garden({ garden: x, top }, fill) {
  fill("#7a5140", x - 24, top - 3, 48, 3);
  for (let i = 0; i < 48; i += 4) fill("#94664e", x - 24 + i, top - 3, 2, 1);
}
/** Open at the front, with a workbench, tools on the wall, and room to build a boat beside it. */
function shed({ shed: x, top }, fill) {
  fill("#8a5a48", x - 18, top - 25, 36, 24);
  fill("#5b3a3c", x - 15, top - 22, 30, 21);
  for (let i = 0; i < 7; i++) fill("#6c4644", x - 15 + i * 5, top - 22, 1, 21);
  for (let i = 0; i < 9; i++) {
    fill(i % 3 === 2 ? "#3a7f86" : "#54a3a6", x - 13 - i, top - 33 + i, 26 + i * 2, 1);
    fill("#86c9c4", x - 13 - i, top - 33 + i, 3, 1);
  }
  fill("#b27a50", x - 18, top - 25, 3, 24);
  fill("#8a5a3c", x + 15, top - 25, 3, 24);
  fill("#d99c68", x - 18, top - 25, 1, 24);
  // On the wall: a saw, a hammer, a coil of rope and a lantern.
  fill("#dfe6f0", x - 11, top - 19, 6, 2); fill("#e0604f", x - 5, top - 20, 2, 3);
  fill("#9fb0c8", x - 1, top - 20, 4, 2); fill("#d2a56b", x, top - 18, 1, 5);
  fill("#d2a56b", x + 6, top - 20, 5, 5); fill("#5b3a3c", x + 8, top - 18, 1, 1);
  fill("#d99c68", x - 11, top - 10, 21, 2); fill("#8a5a3c", x - 10, top - 8, 2, 7); fill("#8a5a3c", x + 7, top - 8, 2, 7);
  fill("#5d7fb8", x + 3, top - 13, 4, 3); fill("#ffd257", x - 8, top - 12, 5, 2);
}

function tree({ tree: x, top }, fill, any) {
  for (let i = 0; i < 20; i++) fill(i < 3 ? "#7a4e38" : "#8f6044", x - 1 - (i < 4 ? 1 : 0), top - 3 - i, i < 4 ? 5 : 3, 1);
  fill("#a87450", x - 1, top - 20, 1, 17);
  for (const [cx, cy, r, color] of [[3, -31, 11, "#4c9455"], [-7, -27, 9, "#4c9455"], [9, -25, 8, "#4c9455"], [0, -33, 9, "#6ab85c"], [-8, -29, 7, "#6ab85c"], [7, -28, 6, "#6ab85c"], [-3, -36, 5, "#96d870"], [-10, -31, 3, "#96d870"], [5, -31, 2, "#96d870"]])
    for (let j = -r; j <= r; j++) { const half = Math.round(Math.sqrt(r * r - j * j)); fill(color, x + cx - half, top + cy + j, half * 2, 1); }
  for (let i = 0; i < 9; i++) fill("#ff8a6a", x - 14 + any() * 28, top - 40 + any() * 20, 2, 2);
}

function lighthouse({ tower, lamp, top }, fill, paint) {
  const foot = lamp + 14;
  for (let y = foot; y < top; y++) {
    const half = 6 + ((y - foot) * 5) / 68, red = Math.floor((y - foot) / 14) % 2;
    for (let x = Math.round(tower - half); x <= Math.round(tower + half); x++) {
      const t = (x - tower) / half;
      fill((red ? paint : ["#fffaf0", "#eee5d6", "#c2b8c8"])[t < -0.25 ? 0 : t < 0.45 ? 1 : 2], x, y, 1, 1);
    }
  }
  // The balcony reaches out as far as the keeper stands on it.
  fill("#4d3d66", tower - 14, lamp + 10, 29, 1);
  fill("#4d3d66", tower - 10, lamp + 11, 21, 3);
  fill("#8a78a8", tower - 14, lamp + 6, 29, 1);
  for (let x = -14; x <= 14; x += 4) fill("#8a78a8", tower + x, lamp + 6, 1, 4);
  fill("#a8d8e6", tower - 6, lamp - 5, 13, 11);
  fill("#dff4f8", tower - 5, lamp - 5, 3, 11);
  fill("#ffd98a", tower - 1, lamp - 2, 4, 6);
  for (const x of [-6, 6]) fill("#4d3d66", tower + x, lamp - 5, 1, 11);
  for (let i = 0; i < 10; i++) {
    fill(paint[1], tower - i, lamp - 15 + i, i * 2 + 1, 1);
    fill(paint[0], tower - i, lamp - 15 + i, 1 + i / 2, 1);
  }
  fill("#4d3d66", tower, lamp - 19, 1, 4);
  for (const y of [22, 48]) if (lamp + y < top - 12) fill("#7fc4e0", tower - 2, lamp + y + 10, 4, 6), fill("#d8f1f8", tower - 2, lamp + y + 10, 2, 2);
  fill("#4d8f96", tower - 3, top - 11, 7, 10);
  fill("#6cb4b8", tower - 3, top - 11, 2, 10);
}
