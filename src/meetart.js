// What the scenes in everybody's intro are drawn with (meet.js, meetpeople.js): pictures in layers that bob on the water, and what moves in front of them, dot by dot.
import { calm } from "./settings.js";
import { hash } from "./shipintro.js";

export const clamp = (v) => Math.max(0, Math.min(1, v));
/** Up and down with the water, in whole pixels. */
export const bobs = (t, much = 2, speed = 1.7) => (calm.matches ? 0 : Math.round(Math.sin(t * speed) * much));
/** There isn't room for all of something long beside its card, so the picture goes along it, from one end to where it stays. `across` is where that is on a window that's wide. */
export function along({ since, wide }, from, to, across, long = 1.1) {
  const end = wide ? across : to, part = calm.matches ? 1 : clamp(since / long);
  return from + (end - from) * (1 - (1 - part) ** 2);
}

/** A picture in three layers: what's behind it, itself, which can be one of a few (`body`), and the water in front of it. `water` is where that starts, `y` how far down it is, and `rises` whether what's under the water is left out. */
export function float(stage, shot, name, { y = 0, water, rises = false, jolt, body = "body" } = {}) {
  const [wide, tall] = [520, TALL];
  return stage.put(shot, [`meet/${name}-back`, { name: `meet/${name}-${body}`, y, part: rises ? [0, 0, wide, Math.max(1, Math.min(tall, water + 6 - Math.round(y)))] : undefined }, `meet/${name}-front`], jolt);
}
export const layers = (name, body = "body") => ["back", body, "front"].map((part) => `meet/${name}-${part}`);

/** A dot in the picture, and none next to it. */
export const dot = (stage, at, color, x, y, wide, tall) => x >= 0 && x < 519 && y >= 0 && y < 339 && stage.dot(at, color, x, y, wide, tall);
const FOAM = ["#ffffff", "#d3e6fb", "#8fb4e6"];
/** Water that's thrown up from `y`, at each of the places `from`, `since` it happened or every `again` seconds. `way` is which way it goes there: -1 is left, 0 up, and 1 right. */
export function spray(stage, at, since, from, { y, high = 90, count = 60, again = 0 }) {
  if (calm.matches) return;
  for (const [n, [x, way, wide = 24]] of from.entries()) for (let i = n * 1000; i < n * 1000 + count; i++) {
    const age = again ? (since + hash(i, 2) * again) % again : since - hash(i, 2) * 0.25, long = 0.35 + hash(i, 1) * 0.55, far = hash(i, 6) ** 1.6;
    if (age < 0 || age > long) continue;
    const up = age * (0.35 + far) * high * 2.4 - age * age * high * 2.2, big = far < 0.4 && age < 0.3 ? 3 : 1 + (i % 2);
    if (up > -3) dot(stage, at, FOAM[i % 3], x + (hash(i, 3) - 0.5) * wide + (way * (0.3 + hash(i, 4)) + (hash(i, 5) - 0.5) * 0.7) * age * high, y - up, big, Math.max(1, big - (i % 2)));
  }
}
/** A whale's breath, `age` seconds after it came out of her at `x` and `y`: forward and up, and then it drifts off. */
export function breath(stage, at, x, y, age) {
  for (let i = 0; i < 900; i++) {
    const own = hash(i, 1), late = own * 0.42, t = age - late, long = 0.7 + hash(i, 2) * 0.75;
    if (t < 0 || t > long) continue;
    const up = (1 - (1 - Math.min(1, t / 0.75)) ** 2) * (0.25 + hash(i, 3) * 0.75), wide = (hash(i, 4) - 0.5) * (6 + up * up * 62), big = t < 0.3 || i % 4 === 0 ? 3 : 1 + (i % 2);
    if (hash(i, 5) > 1.25 - t / long) continue;
    dot(stage, at, FOAM[i % 5 ? i % 2 : 2], x + up * 26 + wide + t * t * 9, y - up * 104 + t * t * 16, big, big);
  }
}
/** Bubbles on their way up, rings with a light on them. */
export function bubbles(stage, at, { from, to, y, high, count }) {
  for (let i = 0; i < count; i++) {
    const age = (stage.t * (0.35 + 0.3 * hash(i, 5)) + hash(i, 1)) % 1, r = 1 + Math.floor(hash(i, 3) * 4), x = from + (to - from) * hash(i, 2) + Math.sin(stage.t * 3 + i) * 3, up = y - age * high;
    for (let a = 0; a < 12; a++) dot(stage, at, "#8fb4e6", x + Math.cos(a / 1.91) * r, up + Math.sin(a / 1.91) * r);
    dot(stage, at, "#ffffff", x - r * 0.4, up - r * 0.4);
  }
}
/** A star that opens and closes, on something that shines. */
export function shine(stage, at, x, y, age) {
  const big = [3, 9, 17, 22, 17, 11, 6, 3][Math.floor(age / 0.06)];
  if (!big || age < 0) return;
  for (const [color, long, wide] of [["#ffe9a8", big, 3], ["#ffffff", big + 5, 1]]) stage.dot(at, color, x - long, y - (wide >> 1), long * 2 + 1, wide), stage.dot(at, color, x - (wide >> 1), y - long, wide, long * 2 + 1);
  for (let i = -Math.floor(big / 2); i <= big / 2; i++) stage.dot(at, "#ffffff", x + i, y + i), stage.dot(at, "#ffffff", x + i, y - i);
}
const NOTE = ["...##", "...#.#", "...#", "...#", ".###", "####", ".##"], HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];
/** Notes and hearts that come out of a mouth at `x` and `y`, or appear `near` it, so that they never cover a small face. */
export function sings(stage, at, x, y, { count = 14, far = 170, size = 2, near = 0, sides = false } = {}) {
  for (let i = 0; i < count; i++) {
    const age = calm.matches ? 0.2 + hash(i, 4) * 0.7 : (stage.since * 0.55 + i / count) % 1, any = hash(i, Math.floor(calm.matches ? 0 : stage.since * 0.55 + i / count)), way = -Math.PI * (sides ? (any < 0.5 ? any * 0.5 : 0.5 + any * 0.5) : 0.04 + 0.92 * any), out = near + age * (far - near), sx = x + Math.cos(way) * out, sy = y + Math.sin(way) * out * 0.8 + Math.sin(age * 14 + i) * 5;
    if (!calm.matches && stage.since * 0.55 + i / count < 1 && age > stage.since * 0.55) continue;
    for (const [dx, dy, color] of [[1, 1, "#2a1638"], [0, 0, i % 3 ? ["#ffd257", "#a5f0dc", "#ffc3d6"][i % 3] : "#ff6f91"]]) (i % 3 ? NOTE : HEART).forEach((row, b) => [...row].forEach((one, a) => one === "#" && dot(stage, at, color, sx + a * size + dx, sy + b * size + dy, size, size)));
  }
}
/** How tall every picture is. */
const TALL = 340;
/** A drop that gets heavier, and falls, as far as the picture goes: under it there's only black on a phone that's upright. */
export function drips(stage, at, x, y, every, off) {
  const age = calm.matches ? 0.4 : (stage.since + off) % every, falls = Math.max(0, age - every * 0.55), dy = y + Math.min(2, age * 4) + falls * falls * 420;
  if (dy > TALL - 3) return;
  for (const [color, a, b, wide, tall] of [["#4f86b8", -1, -1, 3, 4], ["#d8f0ff", 0, -1, 1, 3], ["#ffffff", -1, 0, 1, 1]]) stage.dot(at, color, x + a, dy + b, wide, tall);
}
/** It goes around, and sits down now and then. */
export function fly(stage, at, x, y) {
  const t = stage.since, sits = t > 0.75 && t < 1.15, a = calm.matches || sits ? 0 : t * 7, fx = x + Math.sin(a) * 46 + Math.sin(a * 2.7) * 9, fy = y - Math.abs(Math.sin(a * 0.8)) * 40;
  stage.dot(at, "#10131f", fx, fy, 4, 3), stage.dot(at, "#10131f", fx + 1, fy - 1, 2, 5);
  if (sits || Math.floor(t * 30) % 2) stage.dot(at, "#c8d8f0", fx - 2, fy - 2, 3, 1), stage.dot(at, "#c8d8f0", fx + 3, fy - 2, 3, 1);
}
/** Steam or smoke, from `x` and `y`. */
export function steam(stage, at, x, y, { count = 5, high = 44, side = -26, big = 7, color = "#c8d0e4" } = {}) {
  if (calm.matches) return;
  for (let i = 0; i < count; i++) {
    const age = (stage.since * 0.7 + i / count) % 1, r = 2 + Math.round(age * big), wide = (row) => Math.round(Math.sqrt(r * r - row * row));
    stage.g.globalAlpha = 0.45 * (1 - age);
    for (let row = -r; row <= r; row++) stage.dot(at, color, x + age * side + Math.sin(age * 9 + i) * 3 - wide(row), y - age * high + row, wide(row) * 2 + 1);
    stage.g.globalAlpha = 1;
  }
}
/** A lamp that glares. */
export function glow(stage, at, x, y, big, color) {
  for (const [far, dim] of [[1, 0.14], [0.62, 0.2], [0.34, 0.34]]) for (let row = -Math.round(big * far); row <= big * far; row++) {
    const half = Math.round(Math.sqrt(Math.max(0, (big * far) ** 2 - row * row)));
    stage.g.globalAlpha = dim;
    stage.dot(at, color, x - half, y + row, half * 2 + 1);
  }
  stage.g.globalAlpha = 1;
}
/** A drop that goes down somebody's face: `{ x, y, falls }` for where it is, `since` it began. `way` is where it is and when: [seconds, x, y]. The last bit is a fall. */
export function rolls(since, way) {
  const next = way.findIndex(([when]) => when > since), [was, to] = [way[next - 1], way[next]];
  if (!was || !to) return null;
  const part = (since - was[0]) / (to[0] - was[0]), falls = to === way.at(-1), far = falls ? part ** 2 : part;
  return { x: Math.round(was[1] + (to[1] - was[1]) * far), y: Math.round(was[2] + (to[2] - was[2]) * far), falls };
}
