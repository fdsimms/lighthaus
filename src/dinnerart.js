// What the cook's dinners look like at night, with the keeper throwing some of them, and oil that floats or lies around (dinners.js, supplies.js). Only the test page has these so far. view.js and traces.js draw everything else.
import { WINDS_UP } from "./dinners.js";
import { fine } from "./fine.js";
import { liftOf } from "./knithat.js";
import { calm } from "./settings.js";

const dot = (p, color, x, y, w = 1, h = 1) => ((p.fillStyle = color), p.fillRect(x, y, w, h));

/** Steam from the coffee on a boat. `x` and `y` are on its deck. */
export function drawSteam(p, clock, x, y, seed, color = "#fff7e6") {
  for (let i = 0; i < 3; i++) {
    const t = calm.matches ? (i + 0.5) / 3 : (clock * 0.7 + i / 3 + seed) % 1;
    p.globalAlpha = 0.75 * Math.sin(Math.PI * Math.min(1, t + 0.15));
    dot(p, color, fine(x + Math.sin(t * 6 + i * 2 + seed * 9) * 1.6 - t * 3), fine(y - 3 - t * 9), 1, 2);
  }
  p.globalAlpha = 1;
}

/** Something small in letters. `turns` is how many quarters it has been turned. */
function put(p, rows, colors, x, y, turns = 0) {
  for (let i = 0; i < turns; i++) rows = [...rows[0]].map((_, a) => rows.map((row) => row[a]).reverse().join(""));
  rows.forEach((row, b) => [...row].forEach((one, a) => colors[one] && dot(p, colors[one], x + a, y + b)));
}
const POT = [".osoos.", "MmmmmmM", ".wmmmd.", ".wmmmd.", ".mmmdd."], TIN = { M: "#dfe5f5", w: "#c3cbe6", m: "#8d95bd", d: "#565d86", o: "#ff9a5c", s: "#eef8ff" };
/** What's left of a fish. */
const BONES = ["w..w.w..ww.", "ww.w.w.wwww", ".wwwwwwwkww", "ww.w.w.wwww", "w..w.w..ww."], BONE = { w: "#f4f8ff", k: "#241a33" };
/** The bomb pie in his hands, and a bigger one for when it's on its way. */
const PIE = ["...k...", "..crc..", ".crcrc.", "ddddddd", ".ttttt."], BIG_PIE = ["....k....", "...crc...", ".crcrcrc.", "crcrcrcrc", "ddddddddd", ".ttttttt.", "..sssss.."];
const CRUST = { c: "#f0bd78", r: "#d8344e", d: "#a8683c", t: "#dfe5f5", s: "#8d95bd", k: "#8d86a8" };
/** The spark on a fuse. */
function drawSpark(p, clock, x, y) {
  const on = calm.matches || Math.sin(clock * 17) > 0;
  dot(p, on ? "#fff7d0" : "#ffb03d", x - 1, y, 3, 1);
  dot(p, on ? "#fff7d0" : "#ffb03d", x, y - 1, 1, 3);
}
/**
 * The keeper up at the lamp with the pot or the pie over his head, and how he swings it when he throws. `who` is how he looks (`keeperOf`, pictures.js), and to the right is where the sea is.
 * `one` is what he's throwing (`toss`, sea.js), or null while he only `holds` it.
 */
export function drawHucker(p, who, one, holds, clock) {
  const since = one?.t ?? null, pie = (one ?? holds).what === "pie", winds = since !== null && since < WINDS_UP && !calm.matches;
  if (since === null || since < WINDS_UP) {
    const back = winds ? Math.round((since / WINDS_UP) * 3) : 0, up = winds || calm.matches ? 0 : Math.floor(clock * 2.5) % 2;
    p.drawImage(who.waving, -back, 0);
    const x = 3 - back * 2, y = -4 - up + (back > 1);
    if (pie) return put(p, PIE, CRUST, x, y), drawSpark(p, clock, x + 3, y - 1);
    put(p, POT, TIN, x, y);
    if (!winds) drawSteam(p, clock, 6, -5, 0.3);
    return;
  }
  p.drawImage(who.threw, 1, 0);
  if (!pie) put(p, POT, { ...TIN, o: null, s: null }, 12, 3 + liftOf(who.threw), 1);
}
/** What he has thrown, in the air from his hands at `from` to where it lands. A fish's bones go first, over and over, and the rest comes after them. A pie leaves sparks behind. */
export function drawThrown(g, from, one) {
  const part = (one.t - WINDS_UP) / (one.long - WINDS_UP), high = 16 + Math.hypot(one.x - from.x, one.y - from.y) * 0.16;
  const at = (u) => ({ x: from.x + (one.x - from.x) * u, y: from.y + (one.y - from.y) * u - 4 * high * u * (1 - u) });
  // With less motion there's only the way that it goes.
  if (calm.matches) return void Array.from({ length: 24 }, (_, i) => at(i / 23)).forEach(({ x, y }) => dot(g, "#ffc9a8", Math.round(x), Math.round(y), 2, 1));
  if (part <= 0) return;
  const pie = one.what === "pie";
  if (pie) for (let i = 0; i < 9; i++) {
    const u = part - 0.02 - i * 0.02, { x, y } = at(u);
    if (u > 0) dot(g, i < 3 ? "#fff7d0" : i < 6 ? "#ffd257" : "#ff8a3d", fine(x + Math.sin(i * 5) * (1 + i * 0.3)), fine(y + Math.cos(i * 7) * (1 + i * 0.3)), i < 5 ? 2 : 1, i < 3 ? 2 : 1);
  }
  else for (const [i, color] of ["#ff9a5c", "#69c07a", "#d2a56b", "#ff9a5c", "#eef8ff", "#d2a56b", "#ff9a5c", "#9fd0ee"].entries()) {
    const u = part - 0.03 - i * 0.022, { x, y } = at(u), wide = (i % 3) - 1;
    if (u > 0) dot(g, color, fine(x + wide * 3 * u + Math.sin(i * 5) * 3), fine(y + Math.cos(i * 7) * 3), i % 3 ? 2 : 3, 2);
  }
  const { x, y } = at(part), turns = Math.floor((one.t - WINDS_UP) * 11) % 4, [rows, colors] = pie ? [BIG_PIE, CRUST] : [BONES, BONE], [w, h] = turns % 2 ? [rows.length, rows[0].length] : [rows[0].length, rows.length];
  put(g, rows, colors, fine(x - w / 2), fine(y - h / 2), turns);
}

const HEART = [".h.h.", "hhhhh", ".hhh.", "..h.."], OH_NO = ["hh", "hh", "hh", "..", "hh"];
/** Over pirates who are eating the pie: they love it, until right before it goes off. `left` is how many seconds that is, and `x` and `y` the top of their ship. It can be seen in the dark. */
export function drawFeast(p, clock, x, y, left) {
  if (left < 1.2) return put(p, OH_NO, { h: "#ff6b5b" }, x - 1 + (calm.matches ? 0 : Math.floor(clock * 12) % 2), y - 8);
  for (let i = 0; i < 3; i++) {
    const t = calm.matches ? 0.2 + i * 0.25 : (clock * 0.55 + i / 3) % 1;
    p.globalAlpha = Math.min(1, (1 - t) * 2.5);
    put(p, HEART, { h: i % 2 ? "#ffb3c0" : "#ff7f98" }, fine(x - 3 + (i - 1) * 7 + Math.sin(t * 5 + i) * 1.5), fine(y - 1 - t * 13));
  }
  p.globalAlpha = 1;
}

/** What was thrown into the sea for a monster, until that has eaten it. It bobs around where the monster comes up. */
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
