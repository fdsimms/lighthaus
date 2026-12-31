// What the cook's dinners look like at night, and oil that floats or lies around (dinners.js, supplies.js). Only the test page has these so far. view.js and traces.js draw everything else.
import { fine } from "./fine.js";
import { calm } from "./settings.js";

const dot = (p, color, x, y, w = 1, h = 1) => ((p.fillStyle = color), p.fillRect(x, y, w, h));

/** The burnt pie on its plate at the end of the dock, and the smoke from it. */
export function drawPie(g, { dock }, clock) {
  const x = dock.x + 3, y = dock.y - 3;
  dot(g, "#dfe8ff", x - 1, y, 9, 1);
  dot(g, "#7a4630", x, y - 2, 7, 2);
  dot(g, "#3a2430", x + 1, y - 3, 5, 1);
  for (const at of [1, 3, 5]) dot(g, "#ff8a3d", x + at, y - 2);
  for (let i = 0; i < 9; i++) {
    const t = calm.matches ? (i + 0.5) / 9 : (clock * 0.16 + i / 9) % 1, sways = Math.sin(t * 7 + i * 2.1 + (calm.matches ? 0 : clock * 0.6)) * (1.5 + t * 4);
    g.globalAlpha = 0.55 * (1 - t);
    const wide = t < 0.3 ? 2 : 3;
    dot(g, i % 3 ? "#a08aa8" : "#c9a4a0", fine(x + 2 - t * 9 + sways), fine(y - 5 - t * 27), wide, wide - 1);
  }
  g.globalAlpha = 1;
}

/** Steam from the coffee on a boat. `x` and `y` are on its deck. */
export function drawSteam(p, clock, x, y, seed, color = "#fff7e6") {
  for (let i = 0; i < 3; i++) {
    const t = calm.matches ? (i + 0.5) / 3 : (clock * 0.7 + i / 3 + seed) % 1;
    p.globalAlpha = 0.75 * Math.sin(Math.PI * Math.min(1, t + 0.15));
    dot(p, color, fine(x + Math.sin(t * 6 + i * 2 + seed * 9) * 1.6 - t * 3), fine(y - 3 - t * 9), 1, 2);
  }
  p.globalAlpha = 1;
}

/** Over pirates who are sick from the smell of the pie. It gets less as they get better, and it can be seen in the dark. */
export function drawSick(p, clock, x, y, { sick, rocking }) {
  const many = Math.min(3, Math.ceil(sick / 3));
  for (let i = 0; i < many; i++) drawSteam(p, clock, x + (i - (many - 1) / 2) * 5, y - (i % 2) * 2, rocking + i * 0.37, "#b4e04a");
}

/** What was poured into the sea for a monster, until that has eaten it. It bobs around where the monster comes up. */
export function drawScraps(g, m, clock) {
  const gone = Math.max(0, (m.t - m.rise) / 2);
  if (gone >= 1) return;
  const COLORS = ["#ff9a5c", "#eef8ff", "#d2a56b", "#ff9a5c", "#9fd0ee", "#69c07a"], spread = Math.min(1, m.t / 0.6);
  g.globalAlpha = 0.3 * (1 - gone);
  for (let j = -4; j <= 4; j++) {
    const half = Math.round(12 * spread * Math.sqrt(1 - (j / 4.5) ** 2));
    dot(g, "#d2a56b", Math.round(m.x) - half, Math.round(m.y) + j, half * 2, 1);
  }
  g.globalAlpha = 1 - gone;
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, far = spread * Math.sqrt((i + 0.5) / 11), bobs = calm.matches ? 0 : Math.sin(clock * 3 + i * 1.7) * 0.8;
    dot(g, COLORS[i % COLORS.length], fine(m.x + Math.cos(a) * far * 13), fine(m.y + Math.sin(a) * far * 6 + bobs), 2, i % 3 ? 1 : 2);
  }
  g.globalAlpha = 1;
}

const RED = "#e0604f", DARK_RED = "#8a2f3f", SHINE = "#ffc9a8", CAP = "#5f5479";
/** The cans of oil that sailors in the water hold on to, one each. */
export function drawCans(p, at, water, many, isLit) {
  for (let i = 0; i < many; i++) {
    const x = at + i * 6;
    dot(p, isLit ? RED : "#a8465a", x, water - 2, 5, 3);
    dot(p, isLit ? SHINE : "#d9808a", x, water - 2, 5, 1);
    dot(p, DARK_RED, x + 4, water - 1, 1, 2);
    dot(p, CAP, x + 5, water - 1);
  }
  dot(p, isLit ? "#dff1ff" : "#6f94d0", at - 3, water + 2, many * 6 + 4, 1);
}
/** The same in the pile on the island (traces.js), two where there would be a crate. */
export function drawPair(p, dim, x, y) {
  for (let i = 0; i < 2; i++) {
    const left = x + i * 4;
    dot(p, dim(RED), left, y - 5, 3, 5);
    dot(p, dim(SHINE), left, y - 5, 1, 4);
    dot(p, dim(DARK_RED), left + 2, y - 4, 1, 4);
    dot(p, dim(CAP), left + 1, y - 6);
    dot(p, dim("#f3e6b8"), left + 1, y - 3);
  }
}
