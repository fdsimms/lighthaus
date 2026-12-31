// What stays still: the sky, the water, the land and the lighthouse. Drawn once for each size of window.
import { same } from "./brush.js";
import { drawCoast } from "./coast.js";
import { decay } from "./decay.js";
import { addDetails } from "./details.js";
import { ground } from "./dayplace.js";
import { drawTentacle, painted } from "./keepsakeart.js";
import { paintOf } from "./paint.js";
import { paper } from "./pictures.js";
import { MOON, skyOf } from "./sky.js";
import { drawWater } from "./water.js";

// The moon on its way up, and once it's there.
const MOONS = [{ moon: "#ffc98a", spots: "#eba468" }, { moon: "#f3e6b8", spots: "#dcc98f" }];
/**
 * `icy` is the frozen place, with snow on it and a blue tower. Anywhere else the tower is in `paint` (paint.js), and `isle` is the whole island
 * (dayplace.js): every stone of it has to be where the day has it, because one goes over into the other. `broken` is what is (ruin.js), and `pattern`
 * how the paint goes around it (keepsakes.js).
 */
export function drawScenery(place, icy = false, paint = undefined, isle = place, broken = [], pattern = "bands") {
  const lit = paper(place.W, place.H);
  drawWater(lit, place, place.W, "lit");
  const [skies, seas] = [skyOf, sea].map((drawn) => Object.fromEntries(["dawn", "sunset", "twilight", "night"].map((name) => [name, drawn(place, name)])));
  return { skies, seas, moons: MOONS.map(moonPicture), lit: lit.canvas, land: land(isle, icy, paintOf(icy ? "blue" : paint, "night"), broken, pattern) };
}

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

/** Only the water, so clouds and hills can go behind it. */
function sea(place, name) {
  const p = paper(place.W, place.H - place.horizon);
  p.translate(0, -place.horizon);
  drawWater(p, place, place.W, name);
  return p.canvas;
}

const GRASS = ["#6fae6a", "#3f7a55"], SNOW = ["#e6eefc", "#a9bce4"];
function land(place, icy, paint, broken, pattern) {
  const { W, H, top, topX, dock } = place, p = paper(W, H), any = same(31);
  const fill = (color, x, y, w, h) => {
    p.fillStyle = color;
    p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  if (place.slope) drawCoast(place, fill, any, "night", (x) => ground(place, x));
  else drawCoast(place, fill, any, icy ? "icy" : "night");
  const [grass, under] = icy ? SNOW : GRASS;
  for (let x = Math.round(topX) - 1; x < W; x++) {
    fill(grass, x, top - 2, 1, 3);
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
  lighthouse(place, fill, paint, pattern);
  addDetails(p, place, icy ? "icy" : "night", pattern);
  decay(p, place, "night", broken);
  if (pattern === "tentacle") drawTentacle(p, place, "night", paint);
  return p.canvas;
}

function lighthouse({ tower, lamp, top }, fill, paint, pattern) {
  const foot = lamp + 14;
  for (let y = foot; y < top; y++) {
    const half = 6 + ((y - foot) * 5) / 68;
    for (let x = Math.round(tower - half); x <= Math.round(tower + half); x++) {
      const t = (x - tower) / half;
      fill((painted(pattern, x - tower, y - foot, half) ? paint : ["#f6efdc", "#ddd3bd", "#a99fae"])[t < -0.25 ? 0 : t < 0.45 ? 1 : 2], x, y, 1, 1);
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
