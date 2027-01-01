// What a run leaves on the island: its supplies in a pile at the foot of the cliff, a chalk mark for every night that's over, and the wreck of a boat that was
// lost. `makeTraces` keeps what's there now, because crates come and go one at a time, and a wreck only washes up by the next day.
import { box, clamp, DARK, mix } from "./brush.js";
import { footAt } from "./coast.js";
import { drawPair } from "./dinnerart.js";
import { shore } from "./place.js";

/** How many supplies are in one crate, and the most of them there's room for. */
const IN_ONE = 2, HIGH = 6, WIDE = 8;

/** Where each crate goes: rows on top of each other, each one shorter than the one below it. Pure, and only as high as the wall leaves room for. */
export function pileFor(place, end = place.W) {
  const { dock, top } = place, left = Math.round(dock.to + 24), ground = Math.round(footAt(place, left + 16) + 9), room = Math.max(3, Math.min(6, Math.floor((Math.min(end, place.W) - left - 4) / WIDE))), spots = [];
  for (let row = 0; row < room && ground - (row + 1) * HIGH > top + 8; row++) for (let i = 0; i < room - row; i++) spots.push({ x: left + i * WIDE + row * (WIDE / 2), y: ground - row * HIGH });
  return { spots, left, ground, wide: room * WIDE };
}

export function makeTraces() {
  let crates = null, marks = 0, wreck = false, oily = false;
  const goals = ({ supplies, night }) => ({ crates: Math.max(0, Math.ceil((supplies ?? 0) / IN_ONE)), marks: night - 1 });
  /** What's there right now, with nothing on its way. */
  function settle(game) {
    ({ crates, marks } = goals(game));
    wreck = game.lost > 0;
  }
  return {
    settle,
    /** `isNight` is while boats are out: one that's lost then isn't on the beach yet. */
    move(game, dt, isNight) {
      oily = !!game.oily;
      if (crates === null) return settle(game);
      const to = goals(game), toward = (now, goal, speed) => now + clamp(goal - now, -speed * dt, speed * dt);
      crates = toward(crates, to.crates, 5);
      marks = to.marks < marks ? to.marks : toward(marks, to.marks, 1.4);
      if (!isNight) wreck = game.lost > 0;
    },
    /** `until` is where the chalk marks have to stop, because something else is on the rock there. */
    draw(p, place, name, until = Infinity) {
      const dim = name === "day" ? (c) => c : (c) => mix(c, "#2a2a5e", 0.5), chalk = name === "day" ? "#fffaf0" : "#b9c0ea";
      drawMarks(p, place, chalk, marks, until);
      if (name === "icy") return;
      drawPile(p, place, dim, crates ?? 0, oily ? drawPair : drawCrate);
      if (wreck) drawWreck(p, place, dim, name === "day" ? "#f4dca4" : "#7b6d86");
    },
  };
}

/** What there is now, day and night. */
export const traces = makeTraces();

/** `drawOne` is a crate, or cans when supplies are oil. */
function drawPile(p, place, dim, crates, drawOne) {
  const { spots, left, ground, wide } = pileFor(place, place.slope), full = Math.min(spots.length, Math.floor(crates));
  if (crates > 0) box(p, DARK(0.28), left - 1, ground, Math.min(wide, Math.ceil(crates) * WIDE) + 1, 1);
  spots.slice(0, full).forEach(({ x, y }, i) => drawOne(p, dim, x, y, i));
  // The last one is on its way down onto the pile, or up from it.
  const part = crates - Math.floor(crates);
  if (part < 0.02 || full >= spots.length) return;
  p.globalAlpha = clamp(part * 2, 0, 1);
  drawOne(p, dim, spots[full].x, spots[full].y - Math.round((1 - part) ** 2 * 12), full);
  p.globalAlpha = 1;
}
/** A crate, a barrel now and then, and something green in some of the crates. */
function drawCrate(p, dim, x, y, i) {
  if (i % 5 === 4) {
    box(p, dim("#a5573f"), x + 1, y - 6, 5, 6);
    box(p, dim("#d0805a"), x + 1, y - 6, 1, 6);
    for (const up of [5, 2]) box(p, dim("#5f5479"), x + 1, y - up, 5, 1);
    return;
  }
  box(p, dim("#c08a58"), x, y - 6, 7, 6);
  box(p, dim("#e2b581"), x, y - 6, 7, 1);
  box(p, dim("#8a5a3c"), x + 6, y - 6, 1, 6);
  box(p, dim("#8a5a3c"), x, y - 1, 7, 1);
  if (i % 3 === 0) return box(p, dim("#5fc0b0"), x + 2, y - 4, 3, 2);
  for (const [dx, dy] of [[2, 4], [3, 3], [4, 4]]) box(p, dim("#8a5a3c"), x + dx, y - dy, 1, 1);
}

/** Where the chalk marks of five nights go. When there's no more room before `until`, they go on above the first ones, and then below. Each five is 9 wide, with its line. Pure. */
export function markSpot(place, five, until = Infinity) {
  const { dock, top, topX } = place, isLow = dock.y - top < 40, left = Math.round(isLow ? topX + 34 : shore(place, top + 17) + 24);
  const first = top + (isLow ? 8 : 15), inRow = Math.max(1, Math.floor((until - left + 3) / 12)), row = Math.floor(five / inRow);
  return { x: left + (five - (row && row * inRow)) * 12, y: first + (!isLow && row === 1 ? -9 : row * 9) };
}
/** In fives, with a line through each. The newest is still being drawn while `marks` isn't a whole number. */
function drawMarks(p, place, chalk, marks, until) {
  for (let i = 0; i < Math.ceil(marks); i++) {
    const part = clamp(marks - i, 0, 1), { x, y } = markSpot(place, Math.floor(i / 5), until);
    if (i % 5 < 4) box(p, chalk, x + (i % 5) * 2, y, 1, Math.max(1, Math.round(5 * part)));
    else for (let j = 0; j < Math.round(9 * part); j++) box(p, chalk, x - 1 + j, y + 4 - j * 0.45, 1, 1);
  }
}

/** Half in the sand, with its ribs showing and a bit of red sail on what's left of the mast. */
function drawWreck(p, place, dim, sand) {
  const { H, W, low } = place, at = shore(place, H - 14), left = Math.min((place.slope ?? W) - 50, Math.round(at + (W - at) * 0.42)), y = Math.round(Math.max(footAt(place, left) + 34, Math.min(low - 3, H - 13)));
  if (y > H - 2) return;
  box(p, DARK(0.26), left - 2, y, 46, 1);
  for (let i = 0; i < 40; i++) {
    const high = 3 + Math.round((2 * (i / 39) - 0.75) ** 2 * 7);
    box(p, dim(i % 7 === 3 ? "#5f3b2a" : "#8a5a3c"), left + i, y - high, 1, high);
    box(p, dim("#c08a58"), left + i, y - high, 1, 1);
    if (i > 12 && i < 23) box(p, dim("#4a2f33"), left + i, y - high + 1, 1, Math.max(1, high - 2));
  }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 9 - Math.abs(i - 4); j++) box(p, dim(j % 4 ? "#7a4e38" : "#a87450"), left + 11 + i * 4 + Math.round((j / 9) ** 2 * 2), y - 3 - j, 1, 1);
  for (let j = 0; j < 19; j++) box(p, dim("#7a4e38"), left + 31 + j * 0.6, y - 5 - j, 2, 1);
  for (let j = 0; j < 8; j++) box(p, dim(j % 3 ? "#e0604f" : "#b8474a"), left + 34 + j * 0.6 - (7 - j) * 0.5, y - 16 + j, 6 - j * 0.5, 1);
  for (let i = 0; i < 44; i++) if (Math.sin(i * 0.7) > -0.2) box(p, sand, left - 2 + i, y - 1, 1, 2);
}
