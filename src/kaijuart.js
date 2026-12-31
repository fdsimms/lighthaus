// The kaiju and the battleship, drawn (kaiju.js says what they do). It's too big for letters, so it's put together from round shapes, and every pixel gets its shade from
// how the shape under it is turned to the light, which comes from the left like everywhere else. Each pose is worked out once, for the dark and for the light.
import { glow as shine } from "./sky.js";
import { fine } from "./fine.js";
import { FLIES, GUNS, inRange, isStanding, showsOf, SIZE, SLAMS, SMASHES, strideOf, TAKES } from "./kaiju.js";
import { paper } from "./pictures.js";
import { reachOf } from "./sea.js";
import { calm } from "./settings.js";

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), mix = (a, b, t) => a + (b - a) * t, ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** Its picture: how big it is, where the middle of it is, and how far down its feet are. */
const W = 112, H = 104, MID = 56, FOOT = 102;
/** From dark to bright, in the light and in the dark. */
const RAMPS = {
  skin: [["#141c26", "#22343a", "#35544e", "#4f7761", "#739b72", "#a3c287", "#dbe6a8"], ["#080c26", "#0f1739", "#18264e", "#233863", "#345078", "#4b6f93", "#78a0b8"]],
  belly: [["#2b2a2c", "#4d4640", "#786a56", "#a38f6c", "#c9b487", "#e6d6a6", "#fbf3cf"], ["#0e1230", "#1a2146", "#29355f", "#3b4b78", "#52678f", "#6f88a9", "#97b0c4"]],
  bone: [["#33262c", "#5d4744", "#8d7360", "#b99d7c", "#dcc69c", "#f3e6c0", "#fffbe6"], ["#141636", "#252a52", "#3b4470", "#56638e", "#7685aa", "#9aaac6", "#c6d3e2"]],
  fin: [["#2a1026", "#4f1a34", "#7e2a3e", "#b04345", "#d96a4c", "#f29a62", "#ffd08c"], ["#0d0b2a", "#1a1640", "#2b2356", "#41346e", "#5b4a87", "#7a67a0", "#a291bd"]],
  mouth: [["#1c0710", "#340b18", "#561222", "#7d1d2c", "#a53338", "#c9534a", "#e47c62"], ["#0a0518", "#150a24", "#241033", "#361a42", "#4b2752", "#633a63", "#7e5277"]],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

/** Round shapes: a ball that's been pulled in any direction, and a limb from one place to another, thinner at one end. */
const ball = (of, x, y, z, rx, ry, rz) => ({ of, top: y - ry, end: y + ry, at(px, py) { const d = 1 - ((px - x) / rx) ** 2 - ((py - y) / ry) ** 2; return d > 0 ? z + rz * Math.sqrt(d) : -99; } });
const limb = (of, [ax, ay, az], [bx, by, bz], ra, rb) => {
  const dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1, most = Math.max(ra, rb);
  return { of, top: Math.min(ay, by) - most, end: Math.max(ay, by) + most, at(px, py) { const t = clamp(((px - ax) * dx + (py - ay) * dy) / long), r = mix(ra, rb, t), d = r * r - (px - ax - dx * t) ** 2 - (py - ay - dy * t) ** 2; return d > 0 ? mix(az, bz, t) + Math.sqrt(d) : -99; } };
};

/** One arm, from how far up it is: 0 is in the water, and 1 over its head. `side` is -1 for the one on the left. */
function arm(side, up, swing) {
  const x = (v) => MID + side * v, s = [x(22), 53, 9], e = [x(mix(31, 36, up)), mix(71, 45, up) + swing, mix(13, 10, up)], h = [x(mix(27, 31, up)), mix(91, 19, up) + swing * 1.6, mix(18, 14, up)];
  const way = up > 0.5 ? -1 : 1, claws = [-5, -1.7, 1.7, 5].map((off, i) => limb("bone", [h[0] + off, h[1] + way * 3, h[2] + 3], [h[0] + off * 1.45 + side * -1.5, h[1] + way * (9.5 - Math.abs(i - 1.5)), h[2] + 2], 1.7, 0.6));
  return [limb("skin", s, e, 9.5, 7.6), limb("skin", e, h, 7.8, 5.6), ball("skin", h[0], h[1], h[2], 6.8, 5.6, 6), ball("skin", e[0] + side * 1.5, e[1], e[2] + 1, 7, 6.6, 7), limb("bone", [e[0] + side * 5, e[1] - 2, e[2]], [e[0] + side * 12, e[1] - 8, e[2] - 3], 2.6, 0.7), ...claws];
}

/** All of it in one pose. `low` and `high` are how far up its left and right arm are, `jaw` how far its mouth is open, and `step` which way it leans while it walks. */
function shapes({ low = 0, high = 0, jaw = 0, step = 0, head = 0, bow = 0 }) {
  const hx = MID + 2 + step * 1.6 + head, hy = 33 + bow, j = jaw * 7.5, x = (v) => hx + v, y = (v) => hy + v;
  return [
    ball("skin", MID, 86, -2, 25, 27, 17), ball("skin", MID, 62, 0, 25, 19, 17), ball("skin", MID - 1 + step, 46 + bow * 0.5, -4, 21, 15, 13),
    ball("skin", MID - 23, 51 + step * 1.4, 0, 13, 11.5, 12), ball("skin", MID + 23, 51 - step * 1.4, 0, 13, 11.5, 12),
    // What's in front of its chest and its belly, in plates.
    ball("belly", MID + 1, 66, 3, 15, 15, 16), ball("belly", MID + 1, 88, 3, 16, 25, 14),
    limb("skin", [MID, 52, 6], [x(0), y(5), 12], 14, 11),
    // Its head: the skull, the cheeks, the jaw, the mouth, the snout and the brows.
    ball("skin", x(0), y(-1), 12, 14, 10.5, 12), ball("skin", x(-9), y(4 + j * 0.3), 13, 6, 6.5, 8), ball("skin", x(9), y(4 + j * 0.3), 13, 6, 6.5, 8),
    ball("mouth", x(0), y(8 + j * 0.45), 17, 10, 2.6 + j * 0.62, 6), ball("skin", x(0), y(11.5 + j), 15, 10.5, 4.6, 12), ball("skin", x(0), y(4), 18, 10.5, 5.4, 11),
    limb("skin", [x(-12), y(-7), 19], [x(-2.5), y(-2), 26], 3.3, 2.4), limb("skin", [x(12), y(-7), 19], [x(2.5), y(-2), 26], 3.3, 2.4),
    // Horns.
    limb("bone", [x(-10), y(-6), 14], [x(-18), y(-13), 10], 4, 3), limb("bone", [x(-18), y(-13), 10], [x(-19), y(-24), 8], 3, 0.7),
    limb("bone", [x(10), y(-6), 14], [x(18), y(-13), 10], 4, 3), limb("bone", [x(18), y(-13), 10], [x(19), y(-24), 8], 3, 0.7), limb("bone", [x(0), y(3), 28], [x(0), y(-3), 30], 2.2, 0.7),
    ...arm(-1, low, step * 2), ...arm(1, high, -step * 2),
  ];
}
/** The plates on its back, behind everything: where each starts, how wide it is, and its tip. */
const PLATES = [[-31, 46, 9, -44, 34], [-23, 40, 11, -35, 20], [-12, 32, 13, -20, 5], [2, 28, 14, 3, -1], [16, 32, 13, 24, 5], [26, 40, 11, 37, 20], [33, 46, 9, 45, 34]];

/** Answers with the pose in the light and in the dark, and where its eyes and mouth are. */
function sculpt(pose) {
  const all = shapes(pose), high = new Float32Array(W * H).fill(-99), of = new Array(W * H), px = (x, y) => y * W + x, step = pose.step ?? 0, bow = pose.bow ?? 0, jaw = pose.jaw ?? 0, hx = MID + 2 + step * 1.6 + (pose.head ?? 0), hy = 33 + bow;
  for (const [x, y, half, tx, ty] of PLATES) for (let py = Math.max(0, Math.floor(ty + bow * 0.4)); py < y + 12; py++) {
    // It gets narrower toward its tip, and its edge is notched.
    const t = clamp((py - ty - bow * 0.4) / (y - ty)), wide = (half * t ** 0.8) * (0.9 + 0.16 * Math.sin(py * 1.9 + x)), mid = MID + step + mix(tx, x, t);
    for (let qx = Math.ceil(mid - wide); qx <= mid + wide; qx++) if (qx >= 0 && qx < W && py < H) {
      const across = (qx - mid) / (wide + 0.01), h = -26 + 7 * (1 - Math.abs(across)) + (Math.abs(across) < 0.12 ? 1.4 : 0) - t * 2;
      if (h > high[px(qx, py)]) high[px(qx, py)] = h, of[px(qx, py)] = "fin";
    }
  }
  for (const part of all) for (let y = Math.max(0, Math.floor(part.top)); y < Math.min(H, part.end + 1); y++) for (let x = 0; x < W; x++) {
    const h = part.at(x + 0.5, y + 0.5), i = px(x, y);
    if (h < -90) continue;
    // Skin runs together where two shapes of it meet.
    const near = part.of === "skin" && of[i] === "skin" ? Math.max(0, 4 - Math.abs(h - high[i])) : 0;
    if (h > high[i]) high[i] = h, of[i] = part.of;
    high[i] += (near * near) / 16;
  }
  // Scales, plates and lines in the bone, a little higher or lower than what's around them.
  const bumps = high.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y);
    if (!of[i]) continue;
    if (of[i] === "skin") { const row = Math.floor(y / 4), u = ((x + (row % 2) * 2.5) % 5) - 2, v = (y % 4) - 1.5; bumps[i] += 0.75 - 0.2 * (u * u + v * v) + (hash(Math.floor((x + (row % 2) * 2.5) / 5), row) - 0.5) * 1.5; }
    if (of[i] === "belly") { const arc = y - ((x - MID - 1) / 9) ** 2 * 2.2; bumps[i] += (((arc % 7) + 7) % 7) / 7 * 2.6; }
    if (of[i] === "bone") bumps[i] += Math.sin(y * 1.7 + x * 0.5) * 0.25;
    if (of[i] === "fin") bumps[i] += Math.sin((x - MID) * 0.9 + y * 0.25) * 0.8;
  }
  const at = (list, x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -99 : list[px(x, y)]);
  const shade = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y), here = bumps[i];
    if (!of[i]) continue;
    const low = here - 7, slope = (a, b) => (Math.max(a, low) - Math.max(b, low)) / 2, dx = slope(at(bumps, x - 1, y), at(bumps, x + 1, y)), dy = slope(at(bumps, x, y - 1), at(bumps, x, y + 1)), n = 1 / Math.hypot(dx, dy, 1.25);
    let lit = Math.max(0, (dx * -0.62 + dy * -0.52 + 1.25 * 0.5) * n);
    // Darker in the folds, where something next to it is higher, and under what sticks out over it.
    let fold = 0;
    for (const [ox, oy, much] of [[-3, 0, 1], [3, 0, 0.6], [0, -3, 1.3], [0, -6, 1], [-6, -4, 1], [0, 4, 0.4], [-9, -7, 0.8]]) fold += much * clamp((at(high, x + ox, y + oy) - high[i] - 2) / 12);
    lit = lit * (1 - 0.55 * clamp(fold / 2)) + 0.09;
    // The edge on the left catches the light.
    if (at(high, x - 1, y) < -90 && of[i] !== "fin") lit += 0.22;
    if (at(high, x + 1, y) < -90 || at(high, x, y + 1) < -90) lit *= 0.55;
    shade[i] = lit;
  }
  const pictures = [0, 1].map((dark) => {
    const p = paper(W, H), all = p.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = px(x, y);
      if (!of[i]) continue;
      const ramp = RAMPS[of[i]][dark], v = clamp(shade[i] * 1.12) * 6.6 + BAYER[(y % 4) * 4 + (x % 4)] * 0.62 - 0.25, color = ramp[Math.round(clamp(v, 0, 6))];
      all.data.set([1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16)), i * 4);
      all.data[i * 4 + 3] = 255;
    }
    p.putImageData(all, 0, 0);
    detail(p, dark, { hx, hy, jaw, of, px });
    return p.canvas;
  });
  return { lit: pictures[0], dark: pictures[1], eyes: [[hx - 7, hy - 2], [hx + 7, hy - 2]], jaw: { x: hx, y: hy + 9 + jaw * 3 } };
}

/** Teeth, nostrils, barnacles and weed: single pixels, on top. */
function detail(p, dark, { hx, hy, jaw, of, px }) {
  const [bone, , shadow] = dark ? ["#c6d3e2", "", "#0a0d28"] : ["#fffbe6", "", "#1a1418"], dot = (color, x, y, w = 1, h = 1) => { p.fillStyle = color; p.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let i = -4; i <= 4; i++) {
    const x = hx + i * 2.2, down = 7.6 - (i * i) / 9;
    // The upper ones hang down over the lower ones.
    dot(bone, x, hy + down, 1, i % 2 ? 3 : 2);
    if (i % 2 === 0) dot(bone, x, hy + down + 1, 1, 1);
    if (jaw > 0.2 && Math.abs(i) < 4) dot(bone, x + 1, hy + 9.4 + jaw * 7.5 - (i * i) / 9 - (i % 2 ? 1 : 2), 1, i % 2 ? 1 : 2);
  }
  for (const side of [-1, 1]) dot(shadow, hx + side * 3 - (side > 0 ? 0 : 1), hy + 3, 2, 1);
  const [shell, hole] = dark ? ["#8fa3bf", "#1a2146"] : ["#efe3c8", "#6b5648"];
  for (let i = 0; i < 46; i++) {
    // In patches, on what stays in the water longest.
    const patch = i % 5, [cx, cy] = [[MID - 25, 47], [MID + 20, 58], [MID - 19, 80], [MID + 27, 46], [MID + 22, 88]][patch], x = Math.round(cx + (hash(i, 3) - 0.5) * 15), y = Math.round(cy + (hash(i, 7) - 0.5) * 12);
    if (y < 1 || y > H - 3 || of[px(x, y)] !== "skin") continue;
    const big = hash(i, 11) > 0.55;
    dot(shell, x, y, big ? 3 : 2, 2);
    dot(hole, x + (big ? 1 : 0), y + (big ? 0 : 1), 1, 1);
  }
  const weed = dark ? ["#1d4a5a", "#2c6570"] : ["#3f7a3a", "#7cae4c"];
  for (let i = 0; i < 26; i++) {
    const x = Math.round(MID - 36 + i * 2.9), start = [...Array(H).keys()].find((y) => of[px(x, y)] === "skin"), long = 4 + Math.round(hash(i, 5) * 11);
    if (start === undefined || hash(i, 9) < 0.35 || Math.abs(x - hx) < 16) continue;
    for (let k = 0; k < long; k++) { const wx = x + Math.round(Math.sin(k * 0.6 + i) * 0.8), wy = start + 3 + k; if (wy < H && of[px(wx, wy)]) dot(weed[(k + i) % 3 ? 0 : 1], wx, wy); }
  }
}

const POSES = {
  walk0: { step: -1 }, walk1: { step: 0, bow: 1 }, walk2: { step: 1 },
  roars: { jaw: 1, low: 0.12, high: 0.12, bow: -3 }, raises: { high: 0.55, jaw: 0.35, step: -0.6 }, high: { high: 1, jaw: 0.7, step: -1, bow: -1 }, slams: { high: 0.05, step: 1, bow: 5, head: 2, jaw: 0.5 },
  hurt: { jaw: 1, head: -5, bow: 3, low: 0.35, high: 0.3, step: -1 },
};
const done = {};
const poseOf = (name) => (done[name] ??= sculpt(POSES[name]));
/** Works out one pose that isn't there yet. All of them at once would hold up a phone for half a second. Answers whether there was one left. */
export function sculptNext() {
  const name = Object.keys(POSES).find((one) => !done[one]);
  if (name) poseOf(name);
  return !!name;
}

/** What it's doing right now. */
function nowOf({ kaiju: k, clock }) {
  if (k.part === "rises") return k.t > TAKES.rises * 0.72 ? "roars" : "walk1";
  if (k.part === "hurt" || k.part === "sinks") return "hurt";
  if (k.part === "falls") return k.t < 1.6 ? "roars" : "hurt";
  if (k.part === "there") return k.t < 0.5 ? "raises" : k.t < SMASHES ? "high" : "slams";
  if (k.blow) { const { t, rise } = k.blow; return t < 0.35 ? "raises" : t < rise - 0.05 ? "high" : t < rise + 0.7 ? "slams" : "walk1"; }
  if (k.part === "wades" && k.t < 1.1) return "roars";
  return calm.matches ? "walk1" : ["walk0", "walk1", "walk2", "walk1"][Math.floor(strideOf(clock)) % 4];
}
/** How much of it is over the water, from 0 to 1: it comes up, and it goes under. */
function outOf(k) {
  if (k.part === "rises") return ease(k.t / (TAKES.rises * 0.75));
  if (k.part === "sinks") return 1 - ease(k.t / TAKES.sinks);
  return k.part === "falls" ? 1 - ease((k.t - 1.5) / (TAKES.falls - 1.9)) : isStanding(k) ? 1 : 0;
}

const EYES = ["#ffe27a", "#ffb03d", "#ff6b4a"], FOAM = (isLit) => (isLit ? ["#eaf6ff", "#bfe0f0"] : ["#8fb0e0", "#4f6fb0"]);

/** Its shape under the water, and what the water does before it comes up. */
export function drawSwell(p, { kaiju: k, clock }, isLit) {
  if (k?.part !== "swells") return;
  const t = k.t / TAKES.swells, wide = 8 + 26 * ease(t), high = Math.round(5 * ease((t - 0.45) / 0.55)), [foam, thin] = FOAM(isLit), x = Math.round(k.x), y = Math.round(k.y);
  p.fillStyle = isLit ? "#143a5c" : "#0a1236";
  for (let j = -Math.round(wide * 0.36); j <= wide * 0.36; j++) { const half = Math.round(wide * Math.sqrt(Math.max(0, 1 - (j / (wide * 0.36 + 0.5)) ** 2))); p.fillRect(x - half, y + j - (j < 0 ? high : 0), half * 2, 1 + (j === 0 ? 0 : 0)); }
  // The water rises over it, and runs off all around.
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2, r = wide * (0.92 + 0.08 * Math.sin(i * 2.3 + clock * 5)), up = Math.sin(a) < 0 ? high : 0;
    p.fillStyle = (i + Math.floor(clock * 7)) % 3 ? thin : foam;
    p.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.36 - up), 2, 1);
  }
  for (const [dx, w] of [[-9, 4], [6, 4]]) if (t > 0.35) p.fillStyle = "#ffe27a", p.fillRect(x + dx, y - 1 - Math.round(high / 2), w, t > 0.7 ? 2 : 1);
  for (let i = 0; i < 10 * t; i++) { const at = (clock * (0.8 + (i % 3) * 0.2) + i * 0.37) % 1; p.fillStyle = foam; p.fillRect(Math.round(x + (hash(i, 2) - 0.5) * wide * 1.6), Math.round(y - high - at * 7), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
}

/** How tall it stands over the water right now, which is where its marks go. */
export const tallOf = (game) => Math.round(SIZE.y * showsOf(game) * outOf(game.kaiju));

export function drawKaiju(p, game, isLit) {
  const { kaiju: k, clock } = game;
  drawSwell(p, game, isLit);
  if (!isStanding(k)) return;
  const pose = poseOf(nowOf(game)), out = outOf(k), rows = Math.min(H, Math.round((H - (FOOT - SIZE.y)) * showsOf(game) * out + (FOOT - SIZE.y) * Math.min(1, out * 2))), still = calm.matches, y = fine(k.y), [foam, thin] = FOAM(isLit);
  if (rows < 1) return;
  const shake = still ? 0 : k.part === "hurt" ? Math.sin(clock * 45) * 1.6 : k.part === "rises" ? Math.sin(clock * 30) * 0.6 : 0, x = fine(k.x - MID + shake), top = fine(k.y - rows + (still ? 0 : Math.abs(Math.sin(clock * 1.8)) * 0.9));
  p.drawImage(pose[isLit ? "lit" : "dark"], 0, 0, W, Math.ceil(y - top), x, top, W, Math.ceil(y - top));
  // Where it was hit, it glows from inside.
  for (let i = 0; i < k.hits; i++) {
    const wx = x + MID + [-11, 13, 1][i], wy = top + [60, 55, 74][i];
    if (wy > y - 3) continue;
    for (const [dx, dy, w, h, color] of [[-3, -3, 7, 7, "#2a0a14"], [-2, -2, 5, 5, "#c43b2e"], [-1, -1, 3, 3, "#ffb03d"], [-5, 0, 3, 1, "#c43b2e"], [3, -3, 3, 1, "#c43b2e"], [1, 3, 1, 4, "#c43b2e"], [-3, 3, 1, 3, "#c43b2e"]]) p.fillStyle = color, p.fillRect(wx + dx, wy + dy, w, Math.min(h, Math.max(0, y - wy - dy)));
  }
  drawEyes(p, k, pose, x, top, y);
  // Water runs off it as it comes up.
  if (["rises", "wades"].includes(k.part) && (k.part === "rises" || k.t < 2) && !still) for (let i = 0; i < 26; i++) {
    const at = (clock * (1 + (i % 4) * 0.22) + i * 0.29) % 1, dx = -34 + ((i * 29) % 69), from = top + 16 + Math.abs(dx) * 0.7;
    p.fillStyle = i % 3 ? thin : foam;
    if (from + at * 34 < y - 2) p.fillRect(Math.round(x + MID + dx), Math.round(from + at * 34), 1, 3);
  }
  // The sea around its body and its arms.
  const wide = 27 + (still ? 0 : Math.sin(clock * 2.1) * 1.5);
  for (let j = 0; j < 4; j++) for (const side of [-1, 1]) {
    p.fillStyle = j % 2 ? thin : foam;
    const long = Math.round(16 - j * 3 + (still ? 0 : Math.sin(clock * 3 + j * 1.7 + side) * 3)), from = Math.round(k.x + side * (wide - 14 + j * 5));
    p.fillRect(side > 0 ? from : from - long, Math.round(y) + j, long, 1);
  }
  p.fillStyle = foam;
  p.fillRect(Math.round(k.x - wide), Math.round(y) - 1, Math.round(wide * 2), 1);
}

/** They glow in the dark, and get redder with every hit. */
function drawEyes(p, k, { eyes }, x, top, y) {
  const color = EYES[Math.min(k.hits, 2)], shut = ["hurt", "sinks"].includes(k.part) || (k.part === "falls" && k.t > 1.6);
  for (const [i, [ex, ey]] of eyes.entries()) {
    const at = [Math.round(x + ex), Math.round(top + ey)];
    if (at[1] > y - 2) continue;
    if (!shut) shine(p, at[0], at[1], 9, color, 0.55);
    p.fillStyle = "#0a0818";
    p.fillRect(at[0] - 3, at[1] - 1, 6, 3);
    p.fillStyle = color;
    if (shut) p.fillRect(at[0] - 2, at[1], 4, 1);
    else {
      // Slanted under the brows, with a slit in the middle.
      p.fillRect(at[0] - 2, at[1], 5, 2);
      p.fillRect(at[0] + (i ? 0 : -2), at[1] - 1, 3, 1);
      p.fillStyle = "#fffbe0";
      p.fillRect(at[0] - 1, at[1], 1, 1);
      p.fillStyle = "#2a0a14";
      p.fillRect(at[0], at[1] - (i ? 1 : 0), 1, i ? 3 : 2);
    }
  }
}

/** Its tail, up out of the water where the ship was, over it, and down. It goes by `blow`. */
export function drawTail(p, game, isLit) {
  const { blow } = game.kaiju;
  if (!blow) return;
  if (blow.t < blow.rise - 0.35) {
    // The light shows it under the water, like a sea monster.
    if (!isLit) return;
    const much = 0.35 + (0.65 * blow.t) / blow.rise, reach = reachOf(blow), tall = reach.y * much;
    p.fillStyle = "#1b4569";
    for (let j = -Math.floor(tall); j <= tall; j++) { const half = Math.round(reach.x * much * Math.sqrt(1 - (j / (tall + 0.5)) ** 2)); p.fillRect(Math.round(blow.x - half), Math.round(blow.y + j), half * 2, 1); }
    return;
  }
  const t = blow.t - blow.rise, up = ease((t + 0.35) / 0.3) * (1 - ease((t - 0.75) / (SLAMS - 0.8))), over = ease((t - 0.12) / 0.3), ramp = RAMPS.skin[isLit ? 0 : 1], fin = RAMPS.fin[isLit ? 0 : 1], [foam, thin] = FOAM(isLit), side = blow.x > game.kaiju.x ? 1 : -1, y0 = blow.y + 3;
  const N = 46, at = (u) => ({ x: blow.x - side * 13 + side * (u * 12 + over * u * u * 26), y: y0 - up * (Math.sin(u * (1.5 + over * 1.5)) * (46 - over * 16)) });
  for (let i = 0; i <= N; i++) {
    const u = i / N, { x, y } = at(u), r = 7.5 * (1 - u * 0.78);
    if (y - r > y0) continue;
    if (i % 6 === 3) { const n = at(u + 0.02), a = Math.atan2(n.y - y, n.x - x) - (side * Math.PI) / 2; for (let k = 0; k < r + 4; k++) p.fillStyle = fin[3 + (k > r ? 1 : 0)], p.fillRect(Math.round(x + Math.cos(a) * k), Math.round(Math.min(y0, y + Math.sin(a) * k)), Math.max(1, Math.round(3 - (k - r) * 0.6)), 1); }
    for (let k = -Math.round(r); k <= r; k++) { const row = Math.round(y + k * 0.8), v = clamp(0.62 - (k / r) * 0.42 + BAYER[((row % 4) + 4) % 4 * 4 + (i % 4)] * 0.25) * 6; if (row <= y0) p.fillStyle = ramp[Math.round(v)], p.fillRect(Math.round(x - r * 0.55), row, Math.max(1, Math.round(r * 1.1)), 1); }
  }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, r = 0.7 + 0.35 * clamp(t * 2); if (Math.sin(a) < -0.5 && up > 0.4) continue; p.fillStyle = i % 2 ? foam : thin; p.fillRect(Math.round(blow.x + Math.cos(a) * 22 * r), Math.round(blow.y + 2 + Math.sin(a) * 12.5 * r), 3, 1); }
}

// ===== The battleship's guns =====
/** A flash at its guns, and smoke, right after they fired. */
export function drawGuns(p, { clock }, { x, y, left, fired }) {
  const t = clock - fired, side = left ? -1 : 1;
  if (t > 1.2 || t < 0) return;
  for (const [dx, i] of [[13, 0], [-9, 1]]) {
    const gx = x + side * dx, gy = y - 10;
    if (t < 0.16) { p.fillStyle = "#fff7d0"; p.fillRect(Math.round(gx - 3), Math.round(gy - 3), 6, 5); p.fillStyle = "#ffb03d"; p.fillRect(Math.round(gx + side * 3 - 2), Math.round(gy - 2), 5, 3); }
    if (calm.matches) continue;
    p.fillStyle = "#c9d0e0";
    for (let k = 0; k < 5; k++) { p.globalAlpha = 0.65 * (1 - t / 1.2); const big = 1 + Math.round(t * 3 + (k % 2)); p.fillRect(Math.round(gx + side * (2 + t * (8 + k * 4)) - big / 2), Math.round(gy - t * (5 + k * 3) - i), big, big); }
    p.globalAlpha = 1;
  }
}

/** Three of them, in an arc, each with a bit of a trail. */
export function drawShells(p, { kaiju: k }) {
  for (const { t, from, to } of k?.shells ?? []) for (let i = 0; i < 6; i++) {
    const u = (t - i * 0.022) / FLIES;
    if (u < 0 || u > 1) continue;
    p.fillStyle = i ? (i < 3 ? "#ffb03d" : "#b8604a") : "#fff7d0";
    p.fillRect(Math.round(mix(from.x, to.x, u)) - 1, Math.round(mix(from.y, to.y, u) - Math.sin(u * Math.PI) * 24) - 1, i > 3 ? 1 : 2, i > 3 ? 1 : 2);
  }
}

/** How far the guns reach, and a frame around the kaiju that closes while they aim. */
export function drawAim(p, game, reach) {
  const { kaiju: k, clock, specials } = game, own = specials.find((s) => s.kind === "battleship" && !s.sunk && !s.comes);
  if (!own || k.part !== "wades") return;
  const can = inRange(game, own), beat = calm.matches ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 6);
  p.fillStyle = can ? "#ffd257" : "#9fb4e6";
  reach(own, GUNS, can ? 0.75 : 0.4);
  if (!can || k.shells.length) return;
  const tall = tallOf(game), y = fine(k.y - tall * 0.52), x = fine(k.x), room = Math.round(6 + 22 * (1 - k.aimed) + (k.lit ? 0 : beat * 3)), long = 7;
  for (const [color, off] of [["#24152e", 1], [k.lit ? "#ffd257" : beat > 0.4 ? "#fff7d0" : "#c9b98a", 0]]) {
    p.fillStyle = color;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = x + sx * room, cy = y + sy * room;
      p.fillRect((sx < 0 ? cx : cx - long) - off, cy - 1 - off, long + off * 2, 2 + off * 2);
      p.fillRect(cx - 1 - off, (sy < 0 ? cy : cy - long) - off, 2 + off * 2, long + off * 2);
    }
  }
}
