// What stays still: the sky, the water, the land and the lighthouse. Drawn once for each size of window.
import { same } from "./brush.js";
import { drawCoast } from "./coast.js";
import { addDetails } from "./details.js";
import { paintOf } from "./paint.js";
import { paper } from "./pictures.js";
import { drawWater } from "./water.js";

const NIGHT = { sky: ["#0a0e2b", "#10163d", "#182252", "#233168", "#35447d", "#4d5c93"], moon: "#f3e6b8", spots: "#dcc98f" };
// The evening goes through these two on its way to NIGHT.
const SUNSET = { sky: ["#4a4a8f", "#7d5a9c", "#b9638f", "#e8796f", "#ff9f5e", "#ffd27a"], moon: "#ffc98a", spots: "#eba468" };
const TWILIGHT = { sky: ["#141742", "#262560", "#443579", "#6e4788", "#a35d8c", "#d8808a"], moon: "#ffdca0", spots: "#eebd80" };
const DAWN = { sky: ["#5a68ab", "#8678b4", "#bd84ab", "#ea9b90", "#ffbd83", "#ffdf9f"], moon: "#ffe9c4", spots: "#f6cfa6" };

/** `icy` is the frozen place, with snow on it and a blue tower. Anywhere else the tower is in `paint` (paint.js). */
export function drawScenery(place, icy = false, paint = undefined) {
  const lit = paper(place.W, place.H);
  drawWater(lit, place, place.W, "lit");
  const evening = [[SUNSET, "sunset"], [TWILIGHT, "twilight"], [NIGHT, "night"]].map(([colors, name]) => heavens(place, colors, name, false));
  return { night: heavens(place, NIGHT, "night"), dawn: heavens(place, DAWN, "dawn", place.wide), evening, moons: [SUNSET, NIGHT].map(moonPicture), lit: lit.canvas, land: land(place, icy, paintOf(icy ? "blue" : paint, "night")) };
}

/** Where the moon is, once it's up. */
export const MOON = 12;
export const moonAt = ({ W, horizon, wide, words, tower }) => (wide ? { x: Math.min(tower - 26, Math.max(Math.round(W * 0.43), words + 40)), y: Math.round(horizon * 0.42) } : { x: Math.round(W * 0.3), y: horizon - MOON - 2 });
/** Where the sun is when the evening starts, which is where the day leaves it. It's 13 pixels to its edge. */
export const sunsetAt = ({ W, horizon, wide, words }) => ({ x: Math.max(Math.round(W * 0.17), wide ? words + 16 : 0), y: horizon - 12 });

function moonPicture(colors) {
  const p = paper(MOON * 2 + 1, MOON * 2 + 1);
  for (let y = -MOON; y <= MOON; y++) for (let x = -MOON; x <= MOON; x++) {
    if (x * x + y * y > MOON * MOON + 6) continue;
    const spot = (x + 5) ** 2 + (y + 4) ** 2 < 8 || (x - 4) ** 2 + (y - 4) ** 2 < 11 || (x - 2) ** 2 + (y + 7) ** 2 < 3;
    p.fillStyle = spot ? colors.spots : colors.moon;
    p.fillRect(MOON + x, MOON + y, 1, 1);
  }
  return p.canvas;
}

/** `moon` is off for the evening, where it comes up by itself, and in the morning on a tall window, where the words would be in front of it. */
function heavens(place, colors, name, moon = true) {
  const { W, H, horizon } = place, p = paper(W, H), bands = colors.sky.length;
  for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
    // One color runs into the next in a pattern of dots.
    const at = (y / horizon) ** 1.15 * bands, band = Math.min(bands - 1, Math.floor(at)), part = at - band;
    const dot = band < bands - 1 && part > 0.72 && (x + y) % 2 === 0 && (part > 0.88 || x % 4 < 2);
    p.fillStyle = colors.sky[dot ? band + 1 : band];
    p.fillRect(x, y, 1, 1);
  }
  const { x: mx, y: my } = moonAt(place);
  if (moon) p.drawImage(moonPicture(colors), mx - MOON, my - MOON);
  drawWater(p, place, W, name);
  return p.canvas;
}

const GRASS = ["#6fae6a", "#3f7a55"], SNOW = ["#e6eefc", "#a9bce4"];
function land(place, icy, paint) {
  const { W, H, top, topX, dock } = place, p = paper(W, H), any = same(31);
  const fill = (color, x, y, w, h) => {
    p.fillStyle = color;
    p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  drawCoast(place, fill, any, icy ? "icy" : "night");
  const [ground, under] = icy ? SNOW : GRASS;
  for (let x = Math.round(topX) - 1; x < W; x++) {
    fill(ground, x, top - 2, 1, 3);
    if (x % 3 === 0) fill(under, x, top + 1, 1, 1 + any() * 4);
  }

  // The dock. The steps down to it are part of the coast.
  const long = dock.to - dock.x + 4;
  for (let x = dock.x + 2; x < dock.to; x += 9) fill("#5f3b2a", x, dock.y + 2, 2, 7);
  fill("#a86f48", dock.x, dock.y - 1, long, 1);
  fill("#8a5a3c", dock.x, dock.y, long, 2);
  fill("#ffd257", dock.x, dock.y - 5, 2, 2);
  fill("#5f3b2a", dock.x, dock.y - 3, 1, 3);

  // The cottage.
  const left = place.cottage;
  fill("#8b5b52", left, top - 21, 30, 20);
  for (let i = 0; i < 15; i++) {
    fill("#4c3350", left + 14 - i * 1.25, top - 36 + i, 2 + i * 2.5, 1);
    fill("#7b5676", left + 14 - i * 1.25, top - 36 + i, 1.5, 1);
    if (icy && i < 10) fill(SNOW[i === 9 ? 1 : 0], left + 14 - i * 1.25, top - 36 + i, 2 + i * 2.5, 1);
  }
  fill("#5a4058", left + 22, top - 38, 4, 10);
  for (const x of [4, 20]) {
    fill("#ffd257", left + x, top - 16, 7, 7);
    fill("#8b5b52", left + x + 3, top - 16, 1, 7);
  }
  fill("#3a2430", left + 12, top - 14, 6, 13);
  lighthouse(place, fill, paint);
  addDetails(p, place, icy ? "icy" : "night");
  return p.canvas;
}

function lighthouse({ tower, lamp, top }, fill, paint) {
  const foot = lamp + 14;
  for (let y = foot; y < top; y++) {
    const half = 6 + ((y - foot) * 5) / 68, red = Math.floor((y - foot) / 14) % 2;
    for (let x = Math.round(tower - half); x <= Math.round(tower + half); x++) {
      const t = (x - tower) / half;
      fill((red ? paint : ["#f6efdc", "#ddd3bd", "#a99fae"])[t < -0.25 ? 0 : t < 0.45 ? 1 : 2], x, y, 1, 1);
    }
  }
  // The balcony reaches out as far as the keeper stands on it.
  fill("#3a2c4e", tower - 14, lamp + 10, 29, 1);
  fill("#3a2c4e", tower - 10, lamp + 11, 21, 3);
  fill("#6b5a86", tower - 14, lamp + 6, 29, 1);
  for (let x = -14; x <= 14; x += 4) fill("#6b5a86", tower + x, lamp + 6, 1, 4);
  fill("#5f4a5e", tower - 6, lamp - 5, 13, 11);
  for (const x of [-6, 6]) fill("#3a2c4e", tower + x, lamp - 5, 1, 11);
  for (let i = 0; i < 10; i++) {
    fill(paint[1], tower - i, lamp - 15 + i, i * 2 + 1, 1);
    fill(paint[0], tower - i, lamp - 15 + i, 1 + i / 3, 1);
  }
  fill("#3a2c4e", tower, lamp - 19, 1, 4);
  for (const y of [22, 48]) if (lamp + y < top - 12) fill("#ffd257", tower - 2, lamp + y + 10, 4, 6);
  fill("#3a2430", tower - 3, top - 11, 7, 10);
}
