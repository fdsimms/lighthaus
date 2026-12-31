// The kaiju and the battleship, drawn (kaiju.js says what they do). It's too big for letters, so it's put together from round shapes, and every pixel gets its shade from
// how the shape under it is turned to the light, which comes from the left like everywhere else. Each pose is worked out once, for the dark and for the light.
import { glow as shine } from "./sky.js";
import { fine } from "./fine.js";
import { APART, AT, DIVES, FLIES, GUNS, inRange, isStanding, SCALE, showsOf, SIZE, SLAMS, SMASHES, stageOf, strideOf, STUNG, TAKES } from "./kaiju.js";
import { paper } from "./pictures.js";
import { reachOf } from "./sea.js";
import { calm } from "./settings.js";

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), mix = (a, b, t) => a + (b - a) * t, ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** Its picture: how big it is, where the middle of it is, and how far down its feet are. The shapes below are for one that's 1 / `SCALE` as big, with its middle at `M`. */
const W = 70, H = 65, MID = 35, FOOT = 63, M = MID / SCALE;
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
const ball = (of, ...sizes) => {
  const [x, y, z, rx, ry, rz] = sizes.map((v) => v * SCALE);
  return { of, top: y - ry, end: y + ry, at(px, py) { const d = 1 - ((px - x) / rx) ** 2 - ((py - y) / ry) ** 2; return d > 0 ? z + rz * Math.sqrt(d) : -99; } };
};
const limb = (of, from, to, ...sizes) => {
  const [ax, ay, az, bx, by, bz, ra, rb] = [...from, ...to, ...sizes].map((v) => v * SCALE);
  const dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1, most = Math.max(ra, rb);
  return { of, top: Math.min(ay, by) - most, end: Math.max(ay, by) + most, at(px, py) { const t = clamp(((px - ax) * dx + (py - ay) * dy) / long), r = mix(ra, rb, t), d = r * r - (px - ax - dx * t) ** 2 - (py - ay - dy * t) ** 2; return d > 0 ? mix(az, bz, t) + Math.sqrt(d) : -99; } };
};

/** One arm, from how far up it is: 0 is in the water, and 1 over its head. `side` is -1 for the one on the left. */
function arm(side, up, swing) {
  const x = (v) => M + side * v, s = [x(22), 53, 9], e = [x(mix(31, 36, up)), mix(71, 45, up) + swing, mix(13, 10, up)], h = [x(mix(27, 31, up)), mix(91, 19, up) + swing * 1.6, mix(18, 14, up)];
  const way = up > 0.5 ? -1 : 1, claws = [-5, -1.7, 1.7, 5].map((off, i) => limb("bone", [h[0] + off, h[1] + way * 3, h[2] + 3], [h[0] + off * 1.45 + side * -1.5, h[1] + way * (9.5 - Math.abs(i - 1.5)), h[2] + 2], 1.7, 0.6));
  return [limb("skin", s, e, 9.5, 7.6), limb("skin", e, h, 7.8, 5.6), ball("skin", h[0], h[1], h[2], 6.8, 5.6, 6), ball("skin", e[0] + side * 1.5, e[1], e[2] + 1, 7, 6.6, 7), limb("bone", [e[0] + side * 5, e[1] - 2, e[2]], [e[0] + side * 12, e[1] - 8, e[2] - 3], 2.6, 0.7), ...claws];
}

/** All of it in one pose. `low` and `high` are how far up its left and right arm are, `jaw` how far its mouth is open, `step` which way it leans while it walks, and `look` which way it looks. */
function shapes({ low = 0, high = 0, jaw = 0, step = 0, head = 0, bow = 0, look = 0 }, stage) {
  // What's in the middle of its face moves over more than the rest of its head.
  const hx = M + 2 + step * 1.6 + head + look * 5, hy = 33 + bow, j = jaw * 7.5, x = (v) => hx + v, y = (v) => hy + v, f = (v) => hx + look * 5 + v;
  return [
    ball("skin", M, 86, -2, 25, 27, 17), ball("skin", M, 62, 0, 25, 19, 17), ball("skin", M - 1 + step, 46 + bow * 0.5, -4, 21, 15, 13),
    ball("skin", M - 23, 51 + step * 1.4, 0, 13, 11.5, 12), ball("skin", M + 23, 51 - step * 1.4, 0, 13, 11.5, 12),
    // What's in front of its chest and its belly, in plates.
    ball("belly", M + 1 + look * 4, 66, 3, 15, 15, 16), ball("belly", M + 1 + look * 4, 88, 3, 16, 25, 14),
    limb("skin", [M, 52, 6], [x(0), y(5), 12], 14, 11),
    // Its head: the skull, the cheeks, the jaw, the mouth, the snout and the brows.
    ball("skin", x(0), y(-1), 12, 14, 10.5, 12), ball("skin", x(-9), y(4 + j * 0.3), 13, 6, 6.5, 8), ball("skin", x(9), y(4 + j * 0.3), 13, 6, 6.5, 8),
    ball("mouth", f(0), y(8 + j * 0.45), 17, 10, 2.6 + j * 0.62, 6), ball("skin", f(0), y(11.5 + j), 15, 10.5, 4.6, 12), ball("skin", f(0), y(4), 18, 10.5, 5.4, 11),
    limb("skin", [f(-12), y(-7), 19], [f(-2.5), y(-2), 26], 3.3, 2.4), limb("skin", [f(12), y(-7), 19], [f(2.5), y(-2), 26], 3.3, 2.4),
    // Horns.
    limb("bone", [x(-10), y(-6), 14], [x(-18), y(-13), 10], 4, 3), limb("bone", [x(-18), y(-13), 10], [x(-19), y(-24), 8], 3, 0.7),
    limb("bone", [x(10), y(-6), 14], [x(18), y(-13), 10], 4, 3), ...(stage ? [] : [limb("bone", [x(18), y(-13), 10], [x(19), y(-24), 8], 3, 0.7)]), limb("bone", [f(0), y(3), 28], [f(0), y(-3), 30], 2.2, 0.7),
    ...arm(-1, low, step * 2), ...arm(1, high, -step * 2),
  ];
}
/** The plates on its back, behind everything: where each starts, how wide it is, and its tip. */
const PLATES = [[-31, 46, 9, -44, 34], [-23, 40, 11, -35, 20], [-12, 32, 13, -20, 5], [2, 28, 14, 3, -1], [16, 32, 13, 24, 5], [26, 40, 11, 37, 20], [33, 46, 9, 45, 34]].map((plate) => plate.map((v) => v * SCALE));

/** What's broken for how bad it is (`stageOf`): a horn, and how much of each of its plates is gone. */
const BROKEN = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0.45, 0, 0.3], [0.35, 0.5, 0, 0.3, 0.45, 0.6, 0.3]];
/** Where its skin is open by then, from one place to another. */
const GASHES = [[], [[24, 32, 28, 39], [44, 37, 41, 44]], [[24, 32, 28, 39], [44, 37, 41, 44], [30, 40, 38, 47], [17, 38, 21, 46], [36, 30, 40, 34]]];
/** Answers with the pose in the light and in the dark, and where its eyes and mouth are. */
function sculpt(pose, stage) {
  const all = shapes(pose, stage), high = new Float32Array(W * H).fill(-99), of = new Array(W * H), px = (x, y) => y * W + x, step = (pose.step ?? 0) * SCALE, bow = (pose.bow ?? 0) * SCALE, jaw = pose.jaw ?? 0, hx = MID + (2 + (pose.head ?? 0) + (pose.look ?? 0) * 10) * SCALE + step * 1.6, hy = 33 * SCALE + bow;
  for (const [nth, [x, y, half, tx, ty]] of PLATES.entries()) for (let py = Math.max(0, Math.floor(ty + bow * 0.4)); py < y + 8; py++) {
    // It gets narrower toward its tip, and its edge is notched.
    const t = clamp((py - ty - bow * 0.4) / (y - ty)), wide = (half * t ** 0.8) * (0.9 + 0.16 * Math.sin(py * 1.9 + x)), mid = MID + step + mix(tx, x, t);
    // Broken off, in splinters.
    const gone = BROKEN[stage][nth];
    for (let qx = Math.ceil(mid - wide); qx <= mid + wide; qx++) if (qx >= 0 && qx < W && py < H && !(gone && t < gone + 0.13 * Math.sin(qx * 2.1 + nth))) {
      const across = (qx - mid) / (wide + 0.01), h = -26 + 7 * (1 - Math.abs(across)) + (Math.abs(across) < 0.12 ? 1.4 : 0) - t * 2;
      if (h > high[px(qx, py)]) high[px(qx, py)] = h, of[px(qx, py)] = "fin";
    }
  }
  for (const part of all) for (let y = Math.max(0, Math.floor(part.top)); y < Math.min(H, part.end + 1); y++) for (let x = 0; x < W; x++) {
    const h = part.at(x + 0.5, y + 0.5), i = px(x, y);
    if (h < -90) continue;
    // Skin runs together where two shapes of it meet.
    const near = part.of === "skin" && of[i] === "skin" ? Math.max(0, 2.5 - Math.abs(h - high[i])) : 0;
    if (h > high[i]) high[i] = h, of[i] = part.of;
    high[i] += (near * near) / 10;
  }
  // Scales, plates and lines in the bone, a little higher or lower than what's around them.
  const bumps = high.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y);
    if (!of[i]) continue;
    if (of[i] === "skin") { const row = Math.floor(y / 4), u = ((x + (row % 2) * 2.5) % 5) - 2, v = (y % 4) - 1.5; bumps[i] += 0.6 - 0.16 * (u * u + v * v) + (hash(Math.floor((x + (row % 2) * 2.5) / 5), row) - 0.5) * 1.1; }
    if (of[i] === "belly") { const arc = y - ((x - MID - 1) / 6) ** 2 * 1.5; bumps[i] += (((arc % 5) + 5) % 5) / 5 * 1.9; }
    if (of[i] === "bone") bumps[i] += Math.sin(y * 1.7 + x * 0.5) * 0.25;
    if (of[i] === "fin") bumps[i] += Math.sin((x - MID) * 0.9 + y * 0.25) * 0.8;
  }
  for (const [ax, ay, bx, by] of GASHES[stage]) for (let y = ay - 2; y <= by + 2; y++) for (let x = Math.min(ax, bx) - 3; x <= Math.max(ax, bx) + 3; x++) {
    const i = px(x, y), long = Math.hypot(bx - ax, by - ay), t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long ** 2), far = Math.hypot(x - mix(ax, bx, t), y - mix(ay, by, t)) - 1.5 * Math.sin(Math.PI * clamp(t, 0.1, 0.9));
    if (far < 0.35 && ["skin", "belly"].includes(of[i])) of[i] = "mouth", bumps[i] -= 1.6;
    else if (far < 1.3 && of[i]) bumps[i] += 0.7;
  }
  const at = (list, x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -99 : list[px(x, y)]);
  const shade = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y), here = bumps[i];
    if (!of[i]) continue;
    const low = here - 5, slope = (a, b) => (Math.max(a, low) - Math.max(b, low)) / 2, dx = slope(at(bumps, x - 1, y), at(bumps, x + 1, y)), dy = slope(at(bumps, x, y - 1), at(bumps, x, y + 1)), n = 1 / Math.hypot(dx, dy, 1.25);
    let lit = Math.max(0, (dx * -0.62 + dy * -0.52 + 1.25 * 0.5) * n);
    // Darker in the folds, where something next to it is higher, and under what sticks out over it.
    let fold = 0;
    for (const [ox, oy, much] of [[-2, 0, 1], [2, 0, 0.6], [0, -2, 1.3], [0, -4, 1], [-4, -3, 1], [0, 3, 0.4], [-6, -5, 0.8]]) fold += much * clamp((at(high, x + ox, y + oy) - high[i] - 1.5) / 8);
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
  return { lit: pictures[0], dark: pictures[1], eyes: [[hx - 4.4, hy - 1.4], [hx + 4.4, hy - 1.4]] };
}

/** Teeth, nostrils, barnacles and weed: single pixels, on top. */
function detail(p, dark, { hx, hy, jaw, of, px }) {
  const [bone, , shadow] = dark ? ["#c6d3e2", "", "#0a0d28"] : ["#fffbe6", "", "#1a1418"], dot = (color, x, y, w = 1, h = 1) => { p.fillStyle = color; p.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let i = -3; i <= 3; i++) {
    const x = hx + i * 1.9, down = 4.8 - (i * i) / 9;
    // The upper ones hang down over the lower ones.
    dot(bone, x, hy + down, 1, i % 2 ? 1 : 2);
    if (jaw > 0.2 && Math.abs(i) < 3) dot(bone, x + 1, hy + 5.4 + jaw * 4.6 - (i * i) / 9, 1, 1);
  }
  for (const side of [-1, 1]) dot(shadow, hx + side * 2 - (side > 0 ? 0 : 1), hy + 2, 1, 1);
  const [shell, hole] = dark ? ["#8fa3bf", "#1a2146"] : ["#efe3c8", "#6b5648"];
  for (let i = 0; i < 20; i++) {
    // In patches, on what stays in the water longest.
    const patch = i % 5, [cx, cy] = [[MID - 16, 29], [MID + 12, 36], [MID - 12, 50], [MID + 17, 29], [MID + 14, 54]][patch], x = Math.round(cx + (hash(i, 3) - 0.5) * 9), y = Math.round(cy + (hash(i, 7) - 0.5) * 7);
    if (y < 1 || y > H - 3 || of[px(x, y)] !== "skin") continue;
    dot(shell, x, y, 2, 1);
    dot(hole, x, y + 1, 1, 1);
  }
  const weed = dark ? ["#1d4a5a", "#2c6570"] : ["#3f7a3a", "#7cae4c"];
  for (let i = 0; i < 16; i++) {
    const x = Math.round(MID - 22 + i * 2.9), start = [...Array(H).keys()].find((y) => of[px(x, y)] === "skin"), long = 2 + Math.round(hash(i, 5) * 7);
    if (start === undefined || hash(i, 9) < 0.35 || Math.abs(x - hx) < 10) continue;
    for (let k = 0; k < long; k++) { const wx = x + Math.round(Math.sin(k * 0.6 + i) * 0.8), wy = start + 2 + k; if (wy < H && of[px(wx, wy)]) dot(weed[(k + i) % 3 ? 0 : 1], wx, wy); }
  }
}

const POSES = {
  // Each step of its walk, looking to the left, to the front and to the right.
  ...Object.fromEntries([-1, 0, 1].flatMap((look) => [{ step: -1.6 }, { step: 0, bow: 1.5 }, { step: 1.6 }].map((step, i) => [`walk${i}${look}`, { ...step, look }]))),
  roars: { jaw: 1, low: 0.12, high: 0.12, bow: -3 }, raises: { high: 0.55, jaw: 0.35, step: -0.6 }, high: { high: 1, jaw: 0.7, step: -1, bow: -1 }, slams: { high: 0.05, step: 1, bow: 5, head: 2, jaw: 0.5 },
  hurt: { jaw: 1, head: -5, bow: 3, low: 0.35, high: 0.3, step: -1 },
};
const done = {};
const poseOf = (name, stage) => (done[name + stage] ??= sculpt(POSES[name], stage));
/** Works out one pose that isn't there yet. All of them at once would hold up a phone for a second or two. Answers whether there was one left. */
export function sculptNext() {
  const [name, stage] = [0, 1, 2].flatMap((stage) => Object.keys(POSES).map((name) => [name, stage])).find(([name, stage]) => !done[name + stage]) ?? [];
  if (name) poseOf(name, stage);
  return !!name;
}

/** What it's doing right now. */
function nowOf({ kaiju: k, clock }) {
  const look = Math.abs(Math.cos(k.a)) < 0.4 ? 0 : Math.sign(Math.cos(k.a));
  if (k.part === "rises") return k.t > TAKES.rises * 0.72 ? "roars" : "walk10";
  if (k.part === "hurt" || k.part === "sinks") return "hurt";
  if (k.part === "falls") return k.t < 1.6 ? "roars" : "hurt";
  if (k.part === "there") return k.t < 0.5 ? "raises" : k.t < SMASHES ? "high" : "slams";
  if (k.blow) { const { t, rise } = k.blow; return t < 0.35 ? "raises" : t < rise - 0.05 ? "high" : t < rise + 0.7 ? "slams" : `walk1${look}`; }
  if (k.part === "wades" && k.t < 1.1) return "roars";
  // A hit makes it jerk back, and then it's angry.
  if (k.stung > 0) return k.stung > STUNG - 0.32 ? "hurt" : "roars";
  return `walk${calm.matches ? 1 : [0, 1, 2, 1][Math.floor(strideOf(clock)) % 4]}${look}`;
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
  const t = k.t / TAKES.swells, wide = 6 + 17 * ease(t), high = Math.round(4 * ease((t - 0.45) / 0.55)), [foam, thin] = FOAM(isLit), x = Math.round(k.x), y = Math.round(k.y);
  p.fillStyle = isLit ? "#143a5c" : "#0a1236";
  for (let j = -Math.round(wide * 0.36); j <= wide * 0.36; j++) { const half = Math.round(wide * Math.sqrt(Math.max(0, 1 - (j / (wide * 0.36 + 0.5)) ** 2))); p.fillRect(x - half, y + j - (j < 0 ? high : 0), half * 2, 1 + (j === 0 ? 0 : 0)); }
  // The water rises over it, and runs off all around.
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2, r = wide * (0.92 + 0.08 * Math.sin(i * 2.3 + clock * 5)), up = Math.sin(a) < 0 ? high : 0;
    p.fillStyle = (i + Math.floor(clock * 7)) % 3 ? thin : foam;
    p.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.36 - up), 2, 1);
  }
  for (const [dx, w] of [[-6, 3], [4, 3]]) if (t > 0.35) p.fillStyle = "#ffe27a", p.fillRect(x + dx, y - 1 - Math.round(high / 2), w, t > 0.7 ? 2 : 1);
  for (let i = 0; i < 10 * t; i++) { const at = (clock * (0.8 + (i % 3) * 0.2) + i * 0.37) % 1; p.fillStyle = foam; p.fillRect(Math.round(x + (hash(i, 2) - 0.5) * wide * 1.6), Math.round(y - high - at * 7), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
}

/** How tall it stands over the water right now, which is where its marks go. */
export const tallOf = (game) => Math.round(SIZE.y * showsOf(game) * outOf(game.kaiju));

/** How many rows of its picture are out of the water. */
const rowsOf = (game, out = outOf(game.kaiju)) => Math.min(H, Math.round((H - (FOOT - SIZE.y)) * showsOf(game) * out + (FOOT - SIZE.y) * Math.min(1, out * 2)));
/** Where it looks from, between its eyes. */
export function eyesOf(game) {
  const { kaiju: k } = game, [a, b] = poseOf(nowOf(game), stageOf(k)).eyes;
  return { x: k.x - MID + (a[0] + b[0]) / 2, y: k.y - rowsOf(game) + (a[1] + b[1]) / 2 };
}
export function drawKaiju(p, game, isLit) {
  const { kaiju: k, clock } = game;
  drawSwell(p, game, isLit);
  if (!isStanding(k)) return;
  drawBehind(p, game, isLit, false);
  const pose = poseOf(nowOf(game), stageOf(k)), out = outOf(k), rows = rowsOf(game, out), still = calm.matches, y = fine(k.y), [foam, thin] = FOAM(isLit);
  if (rows < 1) return;
  const shake = still ? 0 : k.part === "hurt" ? Math.sin(clock * 45) * 1.6 : k.stung > STUNG - 0.3 ? Math.sin(clock * 45) : k.part === "rises" ? Math.sin(clock * 30) * 0.6 : 0, x = fine(k.x - MID + shake), top = fine(k.y - rows + (still ? 0 : Math.abs(Math.sin(clock * 1.8)) * 0.9));
  p.drawImage(pose[isLit ? "lit" : "dark"], 0, 0, W, Math.ceil(y - top), x, top, W, Math.ceil(y - top));
  drawMarks(p, game, x, y);
  drawEyes(p, k, pose, x, top, y, isLit);
  // Water runs off it as it comes up.
  if (["rises", "wades"].includes(k.part) && (k.part === "rises" || k.t < 2) && !still) for (let i = 0; i < 26; i++) {
    const at = (clock * (1 + (i % 4) * 0.22) + i * 0.29) % 1, dx = -21 + ((i * 29) % 43), from = top + 10 + Math.abs(dx) * 0.7;
    p.fillStyle = i % 3 ? thin : foam;
    if (from + at * 22 < y - 2) p.fillRect(Math.round(x + MID + dx), Math.round(from + at * 22), 1, 2);
  }
  // The sea around its body and its arms.
  const wide = 17 + (still ? 0 : Math.sin(clock * 2.1));
  for (let j = 0; j < 3; j++) for (const side of [-1, 1]) {
    p.fillStyle = j % 2 ? thin : foam;
    const long = Math.round(11 - j * 2 + (still ? 0 : Math.sin(clock * 3 + j * 1.7 + side) * 2)), from = Math.round(k.x + side * (wide - 9 + j * 3));
    p.fillRect(side > 0 ? from : from - long, Math.round(y) + j, long, 1);
  }
  p.fillStyle = foam;
  p.fillRect(Math.round(k.x - wide), Math.round(y) - 1, Math.round(wide * 2), 1);
  drawBehind(p, game, isLit, true);
  if (!still) drawSmoke(p, game, y);
}

/** Where every shell hit it: soot that glows for a moment, and from the third time on a wound that doesn't stop glowing. */
function drawMarks(p, { kaiju: k, clock, place }, x, y) {
  const tall = SIZE.y * showsOf({ kaiju: k, place });
  for (let nth = 0; nth < k.hits; nth++) for (const [i, [dx, up]] of AT[nth % AT.length].entries()) {
    const mx = Math.round(x + MID + dx * 0.9), my = Math.round(k.y - tall * up), deep = nth >= DIVES - 1 && i !== 1, hot = nth === k.hits - 1 ? clamp(1 - (clock - k.hitAt) / 2.6) : 0;
    if (my > y - 3) continue;
    const dot = (color, ox, oy, w = 1, h = 1) => (p.fillStyle = color, p.fillRect(mx + ox, my + oy, w, h));
    for (const [ox, oy, w, h] of [[-1, -1, 3, 2], [-2, 0, 2, 1], [1, 1, 2, 1], [0, -2, 1, 1]]) dot("#120a1c", ox, oy, w, h);
    if (deep) dot("#8c2430", -1, 0, 2, 1), dot("#e0502e", 0, 0), dot("#ffb347", 0, 0, hot > 0.4 || Math.sin(clock * 3 + nth + i) > 0.2 ? 1 : 0, 1);
    else if (hot) dot(hot > 0.6 ? "#ffd257" : hot > 0.3 ? "#ff7a3c" : "#8c2430", 0, 0), dot(hot > 0.5 ? "#ff7a3c" : "#6b2030", -1, -1);
  }
}
/** The smoke of the shells, all over its chest. Then it clears, and there it still is. */
function drawSmoke(p, { kaiju: k, clock, place }, y) {
  const t = clock - k.hitAt, long = 1.9;
  if (t < 0 || t > long || k.part === "under") return;
  const tall = SIZE.y * showsOf({ kaiju: k, place });
  for (let i = 0; i < 26; i++) {
    const [dx, up] = AT[(k.hits - 1) % AT.length][i % 3], old = clamp(t / (long * (0.6 + 0.4 * hash(i, 1)))), big = Math.round(3 + 5 * hash(i, 2) + old * 4), sx = k.x + dx + (hash(i, 3) - 0.5) * (12 + old * 22), sy = k.y - tall * up + (hash(i, 4) - 0.5) * 12 - old * (7 + 9 * hash(i, 5));
    if (old >= 1 || sy + big / 2 > y) continue;
    p.globalAlpha = 0.85 * (1 - old) ** 0.8;
    p.fillStyle = old < 0.14 ? ["#fff3c0", "#ffd257", "#ff8a3d"][i % 3] : old < 0.24 ? "#b8604a" : i % 3 ? "#565a7c" : "#8b90b0";
    p.fillRect(fine(sx - big / 2), fine(sy - big / 2), big, big);
  }
  p.globalAlpha = 1;
}

/** The fins on its tail, which trails behind it in the water and shows which way it's going. `front` is for the part that's closer than its body. */
function drawBehind(p, { kaiju: k, clock }, isLit, front) {
  if (k.part !== "wades" || k.blow) return;
  const ramp = RAMPS.fin[isLit ? 0 : 1], [foam, thin] = FOAM(isLit), shown = ease(k.t / 1.5);
  let { x, y, a } = k;
  for (let far = 3; far <= 46; far += 1) {
    // Back along the way it came. It swings from side to side a little.
    a = k.a - (k.bend ?? 0) * far + (calm.matches ? 0 : Math.sin(clock * 2.2 - far * 0.13) * 0.012 * far);
    x -= Math.cos(a), y -= Math.sin(a) * 0.78;
    if (far < 17 || far % (Math.abs(Math.sin(k.a)) > 0.75 ? 9 : 6) !== 5 || y > k.y !== front) continue;
    const tall = Math.round((9 - far * 0.13) * shown), fx = Math.round(x), fy = Math.round(y), back = Math.cos(a) > 0 ? -1 : 1;
    for (let j = 0; j < tall; j++) {
      const wide = 1 + Math.round((j / tall) * 4), from = fx + Math.round(back * (1 - j / tall) * 2);
      p.fillStyle = ramp[3], p.fillRect(from - (wide >> 1), fy - tall + j, wide, 1);
      p.fillStyle = ramp[5], p.fillRect(from - (wide >> 1), fy - tall + j, 1, 1);
    }
    p.fillStyle = foam, p.fillRect(fx - 3, fy, 6, 1);
    p.fillStyle = thin, p.fillRect(fx - 5 + (Math.floor(clock * 4 + far) % 2), fy + 1, 9, 1);
  }
}

/** They glow in the dark, and get redder the worse it is. */
function drawEyes(p, k, { eyes }, x, top, y, isLit) {
  // Its head is as bright as they are in the light, so they get redder there.
  const color = EYES[Math.min(stageOf(k) + isLit, 2)], shut = ["hurt", "sinks"].includes(k.part) || (k.part === "falls" && k.t > 1.6);
  for (const [i, [ex, ey]] of eyes.entries()) {
    const at = [Math.round(x + ex), Math.round(top + ey)];
    if (at[1] > y - 2) continue;
    if (!shut) shine(p, at[0], at[1], 7, color, 0.5);
    p.fillStyle = "#0a0818";
    p.fillRect(at[0] - 2, at[1] - 1, 4, 3);
    p.fillStyle = color;
    if (shut) p.fillRect(at[0] - 1, at[1], 3, 1);
    else {
      // Slanted under the brows.
      p.fillRect(at[0] - 1, at[1], 3, 1);
      p.fillRect(at[0] + (i ? 0 : -1), at[1] - 1, 2, 1);
      p.fillStyle = "#fffbe0";
      p.fillRect(at[0], at[1], 1, 1);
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
/** How far it's pushed back by its own guns, away from where they shoot. */
export const kickOf = ({ clock }, { fired = -9, left }) => {
  let much = 0;
  if (!calm.matches) for (let i = 0; i < 3; i++) { const t = clock - fired - i * APART; if (t > 0 && t < 0.3) much = Math.max(much, 1 - t / 0.3); }
  return (left ? 1 : -1) * Math.round(much * 3);
};
/** Its guns get bright once they're locked on. Every shot is a flash that lights up the water too, and leaves smoke. */
export function drawGuns(p, game, { x, y, left, fired = -9 }) {
  const { clock, kaiju: k } = game, side = left ? -1 : 1, gun = (i) => [x + side * [13, 5, 13][i], y - [10, 13, 10][i]];
  if (k.locked) {
    const hot = calm.matches ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(k.locked * 16));
    p.globalAlpha = hot;
    for (const i of [0, 1]) { const [gx, gy] = gun(i); p.fillStyle = "#ff5a3c"; p.fillRect(fine(gx - 2), fine(gy - 1), 4, 3); p.fillStyle = "#ffe6a0"; p.fillRect(fine(gx - 1), fine(gy), 2, 1); }
    p.globalAlpha = 1;
  }
  for (let i = 0; i < 3; i++) {
    const t = clock - fired - i * APART, [gx, gy] = gun(i);
    if (t < 0 || t > 1.7) continue;
    if (t < 0.2) {
      const big = 1 - t / 0.2;
      p.fillStyle = "#ffb03d";
      p.globalAlpha = 0.5 * big;
      for (let j = -5; j <= 5; j++) { const half = Math.round(26 * big * Math.sqrt(1 - (j / 5.5) ** 2)); p.fillRect(Math.round(x + side * 10 - half), Math.round(y + 3 + j), half * 2, 1); }
      p.globalAlpha = 1;
      // A star with a long point in the direction of the shot.
      for (const [color, r] of [["#ff7a2e", 9], ["#ffd257", 6.5], ["#fffbe6", 4]]) {
        p.fillStyle = color;
        for (let j = -Math.ceil(r); j <= r; j++) { const n = (1 - Math.abs(j) / (r + 0.5)) ** 1.7, back = Math.round(r * 0.7 * n), on = Math.round(r * 2.3 * n * (0.6 + big * 0.4)); p.fillRect(fine(gx - (side > 0 ? back : on)), fine(gy + j * 0.8), Math.max(1, back + on), 1); }
      }
    }
    if (calm.matches) continue;
    for (let n = 0; n < 9; n++) {
      const old = t / 1.7, big = Math.round(2 + t * 4 + (n % 3)), far = 4 + (1 - Math.exp(-t * 3)) * (8 + n * 3.2);
      p.globalAlpha = 0.8 * (1 - old) ** 1.4;
      p.fillStyle = n % 3 ? "#8f94b4" : "#c9d0e0";
      p.fillRect(fine(gx + side * far - big / 2), fine(gy - t * (5 + (n * 7) % 9) + Math.sin(n * 2.3) * 3 - big / 2), big, big);
    }
    p.globalAlpha = 1;
  }
}

/** Three of them, in an arc, each bright enough to follow, with fire and then smoke behind it. */
export function drawShells(p, { kaiju: k }) {
  for (const { t, from, to } of k?.shells ?? []) {
    const at = (u) => [mix(from.x, to.x, u), mix(from.y, to.y, u) - Math.sin(u * Math.PI) * 26];
    for (let i = 17; i >= 0; i--) {
      const u = (t - i * 0.016) / FLIES;
      if (u < 0 || u > 1) continue;
      const [x, y] = at(u), big = i ? (i < 5 ? 3 : i < 11 ? 2 : 1) : 4;
      p.globalAlpha = i < 7 ? 1 : 1 - (i - 6) / 13;
      p.fillStyle = i ? (i < 3 ? "#ffd257" : i < 6 ? "#ff8a3d" : i < 9 ? "#b8604a" : "#8f94b4") : "#fffbe6";
      p.fillRect(fine(x - big / 2), fine(y - big / 2), big, big);
    }
    p.globalAlpha = 1;
  }
}

/**
 * The ring around the kaiju that the ship has to be in, with as much of it filled in as the guns are locked on. While they do, a frame closes around the kaiju, and a line of
 * dots goes to it from the ship. When they're locked on it all turns red and blinks, and that means they're about to fire.
 */
export function drawAim(p, game, reach) {
  const { kaiju: k, clock, specials } = game, own = specials.find((s) => s.kind === "battleship" && !s.sunk && !s.comes);
  if (!own || k.part !== "wades") return;
  const can = inRange(game, own), { aimed, locked } = k, red = locked > 0, beat = calm.matches ? 1 : 0.5 + 0.5 * Math.sin(clock * 6), blink = red && !calm.matches && Math.floor(locked * 13) % 2;
  if (k.shells.length) return;
  p.fillStyle = can || red ? "#ffd257" : "#c4d4ff";
  reach(k, GUNS, can || red ? 0.6 : 0.65 + 0.35 * beat, 1, can || red ? 1 : 2);
  if (aimed) p.fillStyle = red ? (blink ? "#fff0d8" : "#ff4a38") : "#ffd257", reach(k, GUNS, 1, red ? 1 : aimed, 2);
  if (!aimed && !can) return;
  const tall = tallOf(game), y = fine(k.y - tall * 0.52), x = fine(k.x), gun = { x: own.x + (own.left ? -13 : 13), y: own.y - 10 }, far = Math.hypot(x - gun.x, y - gun.y), room = Math.round(red ? 11 + Math.max(0, 1 - locked / 0.12) * 5 : 15 + 17 * (1 - aimed) ** 1.4 + (can ? 0 : 3));
  // From the gun to the frame.
  p.fillStyle = red ? (blink ? "#fff0d8" : "#ff4a38") : can ? "#ffd257" : "#a9bdf0";
  for (let d = 5 + (calm.matches || red ? 0 : (clock * 22) % 6), end = far - room * 0.8; d < end; d += red ? 3 : 6) {
    const on = red || d < far * aimed;
    p.globalAlpha = on ? 1 : 0.35;
    p.fillRect(fine(mix(gun.x, x, d / far)), fine(mix(gun.y, y, d / far)), on ? 2 : 1, on ? 2 : 1);
  }
  p.globalAlpha = 1;
  const long = red ? 8 : 6, color = red ? (blink ? "#fff0d8" : "#ff4a38") : can ? "#ffd257" : "#a9bdf0";
  for (const [fill, off] of [["#24152e", 1], [color, 0]]) {
    p.fillStyle = fill;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = x + sx * room, cy = y + sy * room;
      p.fillRect((sx < 0 ? cx : cx - long) - off, cy - 1 - off, long + off * 2, 2 + off * 2);
      p.fillRect(cx - 1 - off, (sy < 0 ? cy : cy - long) - off, 2 + off * 2, long + off * 2);
    }
    // Locked on: a cross in the middle of it as well.
    if (red) for (const [dx, dy, w, h] of [[-room - 5, -1, 6, 2], [room - 1, -1, 6, 2], [-1, -room - 5, 2, 6], [-1, room - 1, 2, 6], [-2, -2, 4, 4]]) p.fillRect(x + dx - off, y + dy - off, w + off * 2, h + off * 2);
  }
}
