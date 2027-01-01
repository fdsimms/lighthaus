// What's in the sky and at the end of the sea: heaps of clouds, the Milky Way, and a coast with a village a long way off.
import { box, clamp, dots, mix, same } from "./brush.js";
import { fine } from "./fine.js";
import { paper } from "./pictures.js";

/** Every sky there is, from the top down. */
const SKIES = {
  dawn: ["#5a68ab", "#8678b4", "#bd84ab", "#ea9b90", "#ffbd83", "#ffdf9f"],
  morning: ["#6c93d6", "#8cabe0", "#b0c3e8", "#d8d3e4", "#f7d6c4", "#ffe6b4"],
  noon: ["#3c8edb", "#55a1e4", "#74b7ec", "#98ccf2", "#bce0f6", "#dcf1fa"],
  afternoon: ["#5d8ecb", "#83a4d2", "#b3b6ce", "#e6c6b2", "#ffd097", "#ffe3a0"],
  sunset: ["#4a4a8f", "#7d5a9c", "#b9638f", "#e8796f", "#ff9f5e", "#ffd27a"],
  twilight: ["#141742", "#262560", "#443579", "#6e4788", "#a35d8c", "#d8808a"],
  night: ["#0a0e2b", "#10163d", "#182252", "#233168", "#35447d", "#4d5c93"],
};
/** One color runs into the next in a pattern of dots. */
export function skyOf({ W, horizon }, name) {
  const p = paper(W, horizon), colors = SKIES[name], bands = colors.length;
  for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
    const at = (y / horizon) ** 1.15 * bands, band = Math.min(bands - 1, Math.floor(at)), part = at - band;
    const dot = band < bands - 1 && part > 0.72 && (x + y) % 2 === 0 && (part > 0.88 || x % 4 < 2);
    box(p, colors[dot ? band + 1 : band], x, y, 1, 1);
  }
  return p.canvas;
}

/** Where the moon is, once it's up. */
export const MOON = 12;
export const moonAt = ({ W, horizon, wide, words, tower }) => (wide ? { x: Math.min(tower - 26, Math.max(Math.round(W * 0.43), words + 40)), y: Math.round(horizon * 0.42) } : { x: Math.round(W * 0.3), y: horizon - MOON - 2 });
/** Where the sun is at the end of the day. */
export const sunsetAt = ({ seen, horizon, wide, words }) => ({ x: Math.max(Math.round(seen * 0.17), wide ? words + 16 : 0), y: horizon - 12 });

/** Only what's over the horizon. `red` is how low it is, from 0 to 1: it gets redder and wider. */
export function drawSun(p, { horizon }, x, y, red) {
  const r = 10 + red * 3, [edge, middle] = [mix("#ffe07a", "#ff9a52", red), mix("#fff6cf", "#ffd98a", red)];
  for (const [far, color, much] of [[r + 9, edge, 0.16], [r + 4, edge, 0.24], [r, edge, 1], [r - 2, middle, 1]]) {
    const off = color === middle ? 1 : 0;
    p.globalAlpha = much;
    for (let j = -Math.floor(far); j <= far; j++) {
      const half = Math.round(Math.sqrt(Math.max(0, far * far - j * j + far * 0.6)) * (1 + red * 0.12)), at = Math.round(y - off + j);
      if (at < horizon) box(p, color, Math.round(x - off) - half, at, half * 2 + 1, 1);
    }
  }
  p.globalAlpha = 1;
}

/** Of a cloud: where the light gets to it, its side, and its underside. */
const CLOUDS = {
  morning: ["#fffaf0", "#dfe3f2", "#b4c3e0"], noon: ["#ffffff", "#d8e9f7", "#a9cbe8"], afternoon: ["#fff6e2", "#f0d2c4", "#c6aebf"], sunset: ["#ffd0a0", "#e08a86", "#9c5f90"],
  twilight: ["#b98aa8", "#6a5592", "#40386f"], night: ["#56639f", "#2f3d76", "#1f2a5c"], dawn: ["#ffe9cf", "#e8b4ae", "#a98ab4"],
};
/** Of the coast: the hills behind, and the ones in front, where the village is. */
const COASTS = {
  morning: ["#a9b8d8", "#8aa0c6"], noon: ["#9cc4dc", "#74a6c6"], afternoon: ["#a7a9bd", "#7f8fae"], sunset: ["#a86a90", "#6c4a82"],
  twilight: ["#5c4a80", "#332f66"], night: ["#35437a", "#1c2756"], dawn: ["#b58fae", "#7f78a8"],
};
/** How wide and how high each cloud is, where it starts as a part of the window's width and of the open sky, and how fast it goes. */
const HEAPS = [[74, 24, 0.95, 0.12, 1.5], [46, 14, 0.45, 0.5, 0.9], [30, 9, 0.12, 0.62, 0.5], [54, 17, 1.5, 0.3, 1.1]];

/** Round heaps on a flat bottom, bright where the light comes from. */
function heap(wide, high, seed, [bright, side, under]) {
  const p = paper(wide, high + 2), any = same(seed), balls = [];
  for (let x = high * 0.5; x < wide - high * 0.3; x += high * 0.36) {
    const mid = Math.sin((x / wide) * Math.PI) ** 0.8, r = high * (0.17 + 0.27 * mid * (0.55 + any() * 0.8));
    balls.push([x, Math.max(r + 0.5, high - r * 0.7 - mid * high * 0.32 * any()), r]);
  }
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    let light = -1;
    for (const [cx, cy, r] of balls) {
      const dx = (x - cx) / r, dy = (y - cy) / r;
      if (dx * dx + dy * dy < 1) light = Math.max(light, 0.62 - dx * 0.3 - dy * 0.55);
    }
    if (light < 0 && !(y > high - 3 && x > high * 0.35 && x < wide - high * 0.4)) continue;
    light = Math.max(0, light) - (y / high) * 0.42;
    box(p, light > 0.42 || dots(x, y, (light - 0.24) / 0.18) ? bright : light > 0.05 || dots(x, y, (light + 0.12) / 0.17) ? side : under, x, y, 1, 1);
  }
  return p.canvas;
}
const made = {};
/** The clouds of one time of day. */
export const cloudsOf = (name) => (made[name] ??= HEAPS.map(([wide, high], i) => heap(wide, high, 5 + i * 12, CLOUDS[name])));
/** Moves them along, and around to the other side. `drift` is how far the wind has taken them, and `cam` how far to the right the window looks. */
/** How much of the way the window goes that the clouds go with it. */
export const GOES_ALONG = 0.12;
export function drawClouds(p, clouds, { W, horizon }, drift, cam = 0) {
  clouds.forEach((picture, i) => {
    const [, , x, y, speed] = HEAPS[i], around = W + picture.width + 20, at = x * W + drift * speed - cam * GOES_ALONG;
    p.drawImage(picture, fine((((at % around) + around) % around) - picture.width), Math.round(y * horizon));
  });
}

/** `long` is how far it goes to the right. On a tall window the moon is so low that hills would cut it off, so there are none in front of it. */
export function coastOf(place, long, name) {
  const { horizon, wide } = place, moon = moonAt(place), room = (x) => (wide ? 1 : clamp((Math.abs(x - moon.x) - MOON - 2) / 22, 0, 1)), p = paper(long, horizon + 1), [far, near] = COASTS[name], isDark = name === "night" || name === "twilight";
  const hills = (x, a) => Math.max(0, (3.4 + Math.sin(x * 0.031 + a) * 3 + Math.sin(x * 0.083 + a * 2) * 1.6 + Math.sin(x * 0.31) * 0.5) * clamp((Math.sin(x * 0.0125 + a * 1.7) + 0.55) * 1.6, 0, 1));
  for (let x = 0; x < long; x++) {
    const a = Math.round(hills(x, 0.6) * 1.15 * room(x)), b = Math.round(hills(x + 90, 2.1) * 0.75 * room(x));
    box(p, far, x, horizon - a, 1, a);
    if (a > 2 && !isDark) box(p, mix(far, "#ffe9c4", 0.4), x, horizon - a, 1, 1);
    box(p, near, x, horizon - b, 1, b);
    // Houses, and at night a light in some of them. A boat's lantern is brighter.
    if (b > 2 && x % 13 === 4) box(p, isDark ? "#c39a63" : "#ffe9c4", x, horizon - 2, isDark ? 1 : 2, 1);
  }
  return p.canvas;
}

/** Behind the moon. */
export function milkyWay(place) {
  const { W, horizon } = place, moon = moonAt(place), p = paper(W, horizon), any = same(23);
  for (let y = 0; y < horizon - 10; y++) for (let x = 0; x < W; x++) {
    const off = Math.abs(x * 0.42 + y - W * 0.24 - Math.sin(x * 0.05) * 5) / 23;
    if (off < 1 && Math.hypot(x - moon.x, y - moon.y) > MOON + 1 && dots(x, y, (1 - off) * 0.62 + Math.sin(x * 0.21 + y * 0.13) * 0.14)) box(p, any() < 0.05 ? "#a9b4ea" : off < 0.45 ? "rgba(96,104,190,.5)" : "rgba(66,78,156,.42)", x, y, 1, 1);
  }
  return p.canvas;
}

const glows = {};
/** Light in the air around a lamp, brightest in the middle. */
export function glow(p, x, y, r, color, much) {
  const key = r + color, R = Math.ceil(r);
  if (!glows[key]) {
    const q = paper(R * 2 + 1, R * 2 + 1);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const a = Math.max(0, 1 - Math.hypot(i, j) / r) ** 1.3 * 4, step = Math.floor(a) + (dots(i + 64, j + 64, a % 1) ? 1 : 0);
      if (!step) continue;
      q.globalAlpha = step / 4;
      box(q, color, i + R, j + R, 1, 1);
    }
    glows[key] = q.canvas;
  }
  p.save();
  p.globalCompositeOperation = "lighter";
  p.globalAlpha = much;
  p.drawImage(glows[key], Math.round(x) - R, Math.round(y) - R);
  p.restore();
}
