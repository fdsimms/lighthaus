// What stays still: the sky, the water, the land and the lighthouse. Drawn once for each size of window.
import { paper } from "./pictures.js";
import { shore } from "./place.js";

const NIGHT = { sky: ["#0a0e2b", "#10163d", "#182252", "#233168", "#35447d", "#4d5c93"], sea: ["#14295f", "#0f1f4d", "#0b1840"], waves: ["#1e3a78", "#2a4b8f", "#17306a"], cloud: "#3b4a86", moon: "#f3e6b8", spots: "#dcc98f" };
// The evening goes through these two on its way to NIGHT.
const SUNSET = { sky: ["#4a4a8f", "#7d5a9c", "#b9638f", "#e8796f", "#ff9f5e", "#ffd27a"], sea: ["#a8607f", "#70477c", "#48336b"], waves: ["#ffb56b", "#c9708a", "#7d5190"], cloud: "#ffb98a", moon: "#ffc98a", spots: "#eba468" };
const TWILIGHT = { sky: ["#141742", "#262560", "#443579", "#6e4788", "#a35d8c", "#d8808a"], sea: ["#3d3a78", "#262b62", "#181f4e"], waves: ["#8a5f98", "#4a4a8c", "#2f3673"], cloud: "#7a5590", moon: "#ffdca0", spots: "#eebd80" };
const DAWN = { sky: ["#5a68ab", "#8678b4", "#bd84ab", "#ea9b90", "#ffbd83", "#ffdf9f"], sea: ["#5b84b4", "#46709f", "#355c8c"], waves: ["#ffd9a0", "#7fa3c9", "#f0b59a"], cloud: "#ffe3c0", moon: "#ffe9c4", spots: "#f6cfa6" };
const LIT = { sea: ["#3f7da6", "#2f6d98", "#285f8a"], waves: ["#ffe9a6", "#7fb4c9", "#5a97b8"] };

export function drawScenery(place) {
  const lit = paper(place.W, place.H);
  water(lit, place, LIT);
  const evening = [SUNSET, TWILIGHT, NIGHT].map((colors) => heavens(place, colors, false));
  return { night: heavens(place, NIGHT), dawn: heavens(place, DAWN), evening, moons: [SUNSET, NIGHT].map(moonPicture), moonlight: moonlight(place, NIGHT), lit: lit.canvas, land: land(place) };
}

/** The same numbers every time, so that the waves of the night, the dawn and the light are in the same places. */
function same(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function water(p, { W, H, horizon }, colors) {
  const deep = H - horizon, any = same(77);
  for (let y = horizon; y < H; y++) {
    p.fillStyle = colors.sea[y < horizon + deep * 0.16 ? 0 : y < horizon + deep * 0.48 ? 1 : 2];
    p.fillRect(0, y, W, 1);
  }
  for (let i = 0; i < (W * deep) / 85; i++) {
    const y = horizon + 1 + Math.floor(any() ** 1.3 * (deep - 2)), long = 3 + Math.floor(any() * (3 + (y - horizon) / 12));
    p.fillStyle = colors.waves[Math.floor(any() * 3)];
    p.fillRect(Math.floor(any() * W), y, long, 1);
  }
}

/** Where the moon is, once it's up. */
export const MOON = 12;
export const moonAt = ({ W, horizon, wide }) => ({ x: Math.round(W * (wide ? 0.43 : 0.3)), y: Math.round(horizon * (wide ? 0.42 : 0.8)) });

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

/** The moon on the water. */
function moonlight(place, colors) {
  const { W, H, horizon } = place, p = paper(W, H), any = same(9), { x } = moonAt(place);
  for (let y = horizon + 2; y < horizon + (H - horizon) * 0.5; y += 2) {
    const long = 3 + Math.floor(any() * 8);
    p.fillStyle = y < horizon + (H - horizon) * 0.25 ? colors.moon : colors.waves[1];
    p.fillRect(Math.round(x - long / 2 + (any() - 0.5) * 10), y, long, 1);
  }
  return p.canvas;
}

/** `moon` is off for the evening, where it comes up by itself. */
function heavens(place, colors, moon = true) {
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
  p.fillStyle = colors.cloud;
  for (const [x, y, long] of [[-22, 5, 34], [-10, 8, 44], [-18, 11, 30], [W * 0.3, -10, 40], [W * 0.27, -7, 26], [-W * 0.33, 16, 38]]) p.fillRect(Math.round(mx + x), Math.round(my + y), long, 1);
  water(p, place, colors);
  if (moon) p.drawImage(moonlight(place, colors), 0, 0);
  return p.canvas;
}

function land(place) {
  const { W, H, top, topX, baseX, dock } = place, p = paper(W, H), any = same(31);
  const fill = (color, x, y, w, h) => {
    p.fillStyle = color;
    p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  for (let y = top; y < H; y++) {
    const x = shore(place, y) + Math.sin(y * 0.9) * 1.2;
    fill("#3b3960", x, y, W, 1);
    fill("#5c5a8a", x, y, 2, 1);
    if (y % 4) fill("#6f8cc6", x - 2 - (y % 3), y, 2, 1);
  }
  for (let i = 0; i < ((W - baseX) * (H - top)) / 60; i++) {
    const y = top + 8 + Math.floor(any() * (H - top - 9)), x = shore(place, y) + 5 + any() * (W - shore(place, y));
    fill(["#4d4b78", "#2e2c50", "#5c5a8a"][Math.floor(any() * 3)], x, y, 3 + any() * 6, 1);
  }
  for (let x = Math.round(topX) - 1; x < W; x++) {
    fill("#6fae6a", x, top - 2, 1, 3);
    if (x % 3 === 0) fill("#3f7a55", x, top + 1, 1, 1 + any() * 4);
  }

  // The dock, and the steps down to it.
  // It has to stand out from the water at sunset, at night and in the morning, because that's where a night starts: pale boards
  // with a dark edge, and a shadow under them that covers the glints on the water. Its lantern is drawn with what moves.
  const long = dock.to - dock.x + 4, edge = "#24152e";
  p.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) fill("#120b26", dock.x - 3 + i, dock.y + 4 + i * 2, long + 4 - i * 2, 2);
  p.globalAlpha = 1;
  for (let x = dock.x + 2; x < dock.to; x += 9) {
    fill(edge, x - 1, dock.y + 3, 4, 8);
    fill("#a8734a", x, dock.y + 3, 2, 7);
  }
  fill(edge, dock.x - 1, dock.y - 2, long + 2, 6);
  fill("#ffe3ae", dock.x, dock.y - 1, long, 1);
  fill("#e2b277", dock.x, dock.y, long, 1);
  fill("#b57f4f", dock.x, dock.y + 1, long, 2);
  for (let x = dock.x + 4; x < dock.x + long; x += 5) fill("#8a5a3c", x, dock.y, 1, 3);
  for (let y = dock.y - 5, i = 0; y > top + 3; y -= 5, i++) {
    const x = shore(place, y) + 5 + (i % 2);
    fill(edge, x, y + 1, 6, 1);
    fill("#e2b277", x, y, 6, 1);
  }

  // The cottage.
  const left = place.cottage;
  fill("#8b5b52", left, top - 21, 30, 20);
  for (let i = 0; i < 15; i++) {
    fill("#4c3350", left + 14 - i * 1.25, top - 36 + i, 2 + i * 2.5, 1);
    fill("#7b5676", left + 14 - i * 1.25, top - 36 + i, 1.5, 1);
  }
  fill("#5a4058", left + 22, top - 38, 4, 10);
  for (const x of [4, 20]) {
    fill("#ffd257", left + x, top - 16, 7, 7);
    fill("#8b5b52", left + x + 3, top - 16, 1, 7);
  }
  fill("#3a2430", left + 12, top - 14, 6, 13);
  lighthouse(place, fill);
  return p.canvas;
}

function lighthouse({ tower, lamp, top }, fill) {
  const foot = lamp + 14;
  for (let y = foot; y < top; y++) {
    const half = 6 + ((y - foot) * 5) / 68, red = Math.floor((y - foot) / 14) % 2;
    for (let x = Math.round(tower - half); x <= Math.round(tower + half); x++) {
      const t = (x - tower) / half;
      fill((red ? ["#e0604f", "#c2443f", "#8a2f3f"] : ["#f6efdc", "#ddd3bd", "#a99fae"])[t < -0.25 ? 0 : t < 0.45 ? 1 : 2], x, y, 1, 1);
    }
  }
  fill("#3a2c4e", tower - 10, lamp + 10, 21, 4);
  fill("#6b5a86", tower - 10, lamp + 6, 21, 1);
  for (let x = -10; x <= 10; x += 4) fill("#6b5a86", tower + x, lamp + 6, 1, 4);
  fill("#5f4a5e", tower - 6, lamp - 5, 13, 11);
  for (const x of [-6, 6]) fill("#3a2c4e", tower + x, lamp - 5, 1, 11);
  for (let i = 0; i < 10; i++) {
    fill("#c2443f", tower - i, lamp - 15 + i, i * 2 + 1, 1);
    fill("#e0604f", tower - i, lamp - 15 + i, 1 + i / 3, 1);
  }
  fill("#3a2c4e", tower, lamp - 19, 1, 4);
  for (const y of [22, 48]) if (lamp + y < top - 12) fill("#ffd257", tower - 2, lamp + y + 10, 4, 6);
  fill("#3a2430", tower - 3, top - 11, 7, 10);
}
