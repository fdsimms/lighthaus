// The kaiju and the battleship, drawn (kaiju.js says what they do). The kaiju is an anglerfish as big as an island, with the light that it lures ships with on its forehead, crab's claws and a
// lobster's tail, in a shell with coral and somebody's mast on it. It has to stay a creature of its own: the first one stood upright and had a lizard's head and a row of plates down its back,
// which was too close to Godzilla (the owner's point, 31 December 2026). It's too big for letters, so it's put together from round shapes, and every pixel gets its shade from
// how the shape under it is turned to the light, which comes from the left like everywhere else. Each pose is worked out once, for the dark and for the light.
// It keeps this look (the owner's choice, 31 December 2026, over one with plainer shapes and a dark line around them). What the shells do to it is what was changed: `woundsOf`.
import { glow as shine } from "./sky.js";
import { fine } from "./fine.js";
import { drawFeast } from "./dinnerart.js";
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
  claw: [["#1f1420", "#3c2030", "#63303c", "#8f4742", "#bb6a4e", "#dd9a68", "#f8cf98"], ["#0b0d2a", "#161c42", "#26305c", "#3a4778", "#526394", "#7385b2", "#a4b4d6"]],
  bone: [["#33262c", "#5d4744", "#8d7360", "#b99d7c", "#dcc69c", "#f3e6c0", "#fffbe6"], ["#141636", "#252a52", "#3b4470", "#56638e", "#7685aa", "#9aaac6", "#c6d3e2"]],
  fin: [["#2a1026", "#4f1a34", "#7e2a3e", "#b04345", "#d96a4c", "#f29a62", "#ffd08c"], ["#0d0b2a", "#1a1640", "#2b2356", "#41346e", "#5b4a87", "#7a67a0", "#a291bd"]],
  shell: [["#24121f", "#43212f", "#6b3641", "#97534f", "#bf7a5e", "#dfa678", "#f8d7a0"], ["#0b0a26", "#181538", "#29244f", "#3d3566", "#564b80", "#75689c", "#a295c2"]],
  wood: [["#1e1210", "#3a221a", "#5e3a28", "#865638", "#ae7a4c", "#d2a46a", "#f0d49a"], ["#0a0a20", "#161632", "#262646", "#3a395c", "#525074", "#706e90", "#9a98b6"]],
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

/** One arm, from how far up it is: 0 is in the water, and 1 over its head. `side` is -1 for the one on the left, which is the small one. The other claw is as big as its head. */
function arm(side, up, swing) {
  const x = (v) => M + side * v, big = side > 0 ? 1 : 0.62, s = [x(23), 66, 9], e = [x(mix(35, 36, up)), mix(side > 0 ? 80 : 86, 48, up) + swing, mix(14, 10, up)], h = [x(mix(32, 27, up)), mix(side > 0 ? 71 : 84, 25, up) + swing * 1.6, mix(20, 14, up)];
  // A claw: a thick hand, a finger that doesn't move, and one that does.
  const c = (dx, dy, dz = 0) => [h[0] + side * dx * big, h[1] - dy * big, h[2] + dz], open = 2 + up * 4;
  return [
    limb("skin", s, e, 8, 5.5), ball("claw", ...e, 6, 6, 6), limb("claw", e, h, 5, 7.5 * big), ball("claw", ...c(0, 3), 10.5 * big, 9.5 * big, 9),
    limb("claw", c(5, 8), c(8 + open * 0.4, 18), 5.6 * big, 3.4 * big), limb("claw", c(8 + open * 0.4, 18), c(3 + open * 0.4, 26), 3.4 * big, 0.9), limb("claw", c(-6, 7, 1), c(-7 - open * 0.5, 15, 1), 4.2 * big, 2.8 * big), limb("claw", c(-7 - open * 0.5, 15, 1), c(-2 - open * 0.5, 22, 1), 2.8 * big, 0.8),
  ];
}
/** Its legs on one side, like a crab's: up out of the water, a knee, and down again. */
const legs = (side, step) => [0, 1].flatMap((i) => {
  const knee = [M + side * (38 + i * 7), 67 + i * 10 - step * side * (i ? -1.5 : 1.5), -8 - i];
  return [limb("claw", [M + side * 22, 78, -6], knee, 4.4, 3.2), limb("claw", knee, [M + side * (42 + i * 8), 101, -8], 3.2, 1.2)];
});

/** Where its head is: right under the edge of the shell, with no neck. */
const HEAD = 48;
/** All of it in one pose. `low` and `high` are how far up its left and right arm are, `jaw` how far its mouth is open, `step` which way it leans while it walks, and `look` which way it looks. */
function shapes({ low = 0, high = 0, jaw = 0, step = 0, head = 0, bow = 0, look = 0 }, stage) {
  // What's in the middle of its face moves over more than the rest of its head.
  const hx = M + 1 + step * 1.6 + head + look * 4, hy = HEAD + bow, j = jaw * 9, x = (v) => hx + v, y = (v) => hy + v, f = (v) => hx + look * 5 + v, sx = M + step, sy = bow * 0.4;
  const coral = (color, ...branches) => branches.map(([ax, ay, bx, by, ra, rb]) => limb(color, [sx + ax, ay + sy, -14], [sx + bx, by + sy, -15], ra, rb));
  return [
    // The shell, higher on one side, and what grows on it and sticks in it. That breaks off first.
    ball("shell", sx + 1, 56 + sy, -14, 38, 34, 25), ball("shell", sx + 12, 41 + sy, -13, 24, 21, 21),
    ...coral("fin", [-19, 34, -25, 19, 3.6, 2.6], ...(stage > 1 ? [] : [[-25, 19, -23, 5, 2.6, 1.3], [-25, 20, -34, 11, 2.2, 1.2]]), ...(stage ? [] : [[-29, 15, -30, 5, 1.7, 1]]), [-27, 40, -38, 29, 3, 1.8], [-34, 33, -35, 23, 1.9, 1.1], [-13, 28, -13, 16, 2.6, 1.4]),
    ...coral("wood", ...(stage > 1 ? [[17, 26, 19, 17, 1.9, 1.7]] : stage ? [[17, 26, 22, 8, 1.9, 1.5]] : [[17, 26, 25, -2, 1.9, 1.3], [12, 8, 35, 13, 1.2, 1.1]])),
    ball("shell", sx + 33, 33 + sy, -13, 6, 8, 7), ball("shell", sx + 2, 23 + sy, -13, 5, 6, 6),
    ...legs(-1, step), ...legs(1, step),
    ball("skin", M, 86, -2, 27, 25, 17), ball("belly", M + 1 + look * 4, 90, 2, 19, 22, 15),
    // The fins behind its cheeks.
    ball("fin", x(-23), y(3), 5, 7, 11, 3), ball("fin", x(23), y(3), 5, 7, 11, 3),
    // Its head is nearly all mouth: the skull, the cheeks, the lower jaw that sticks out in front of the upper one, the mouth and the brows.
    ball("skin", x(0), y(0), 9, 21, 14.5, 15), ball("skin", x(-14), y(7 + j * 0.4), 11, 7, 9, 9), ball("skin", x(14), y(7 + j * 0.4), 11, 7, 9, 9),
    ball("mouth", f(0), y(9 + j * 0.5), 17, 15.5, 3.2 + j * 0.62, 9), ball("skin", f(0), y(16.5 + j), 16, 17.5, 5.6, 12), ball("skin", f(0), y(3), 17, 14.5, 5.6, 10),
    limb("skin", [f(-13), y(-8), 20], [f(-2.5), y(-2.5), 27], 3.6, 2.4), limb("skin", [f(13), y(-8), 20], [f(2.5), y(-2.5), 27], 3.6, 2.4),
    // What the light hangs from, up from its forehead and over to one side.
    ...[[[1, -9, 24], [-1, -20, 26], 2.3, 1.7], [[-1, -20, 26], [-8, -27, 26], 1.7, 1.4], [[-8, -27, 26], [-15, -25, 26], 1.4, 1.2], [[-15, -25, 26], [-17, -20, 26], 1.2, 1.2]].map(([a, b, ...r]) => limb("skin", [f(a[0]), y(a[1]), a[2]], [f(b[0]), y(b[1]), b[2]], ...r)),
    ...arm(-1, low, step * 2), ...arm(1, high, -step * 2),
  ];
}

/** What has broken off the edge of its shell for how bad it is (`stageOf`): how far to the side and how far down, and how big. */
const BITES = [[], [[33, 26, 8.5]], [[33, 26, 9.5], [9, 17, 6.5], [-37, 57, 7]]];
/** How far each part of it that gets hit has moved in a pose, from where it is when it stands still, in its picture's pixels. What a shell did to it moves along with that part. */
const movedBy = ({ step = 0, head = 0, bow = 0, look = 0 }) => ({ body: [0, 0], shell: [step * SCALE, bow * 0.4 * SCALE], head: [(step * 1.6 + head + look * 4) * SCALE, bow * SCALE] });
/** Answers with the pose in the light and in the dark, and where its eyes and mouth are. */
function sculpt(pose, stage) {
  const all = shapes(pose, stage), high = new Float32Array(W * H).fill(-99), of = new Array(W * H), px = (x, y) => y * W + x, step = (pose.step ?? 0) * SCALE, bow = (pose.bow ?? 0) * SCALE, jaw = pose.jaw ?? 0, hx = MID + (1 + (pose.head ?? 0) + (pose.look ?? 0) * 9) * SCALE + step * 1.6, hy = HEAD * SCALE + bow;
  for (const part of all) for (let y = Math.max(0, Math.floor(part.top)); y < Math.min(H, part.end + 1); y++) for (let x = 0; x < W; x++) {
    const h = part.at(x + 0.5, y + 0.5), i = px(x, y);
    if (h < -90) continue;
    // Skin runs together where two shapes of it meet.
    const near = part.of === "skin" && of[i] === "skin" ? Math.max(0, 2.5 - Math.abs(h - high[i])) : 0;
    if (h > high[i]) high[i] = h, of[i] = part.of;
    high[i] += (near * near) / 10;
  }
  const moved = movedBy(pose);
  for (const [n, [dx, down, big]] of BITES[stage].entries()) {
    const cx = MID + dx * SCALE + moved.shell[0], cy = down * SCALE + moved.shell[1], r = big * SCALE;
    for (let y = Math.max(0, Math.floor(cy - r - 2)); y < cy + r + 2; y++) for (let x = Math.max(0, Math.floor(cx - r - 2)); x < Math.min(W, cx + r + 2); x++) {
      const i = px(x, y), far = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - r * (0.8 + 0.4 * hash(Math.round(Math.atan2(y - cy, x - cx) * 2), n));
      if (far < 0 && of[i] === "shell") of[i] = undefined, high[i] = -99;
    }
  }
  // Warts, and how the shell grew, ring by ring: a little higher or lower than what's around them.
  const bumps = high.slice(), apex = [MID + 9, 12];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y);
    if (!of[i]) continue;
    if (of[i] === "skin" || of[i] === "claw") { const cx = Math.floor(x / 4), cy = Math.floor(y / 4), wart = hash(cx, cy) > (of[i] === "skin" ? 0.45 : 0.7), u = x - cx * 4 - 1 - 2 * hash(cx, cy + 9), v = y - cy * 4 - 1 - 2 * hash(cx + 9, cy); bumps[i] += wart ? Math.max(0, 1.7 - 0.7 * (u * u + v * v)) : (hash(x, y) - 0.5) * 0.5; }
    if (of[i] === "belly") bumps[i] += Math.sin(y * 1.1 + ((x - MID) / 9) ** 2) * 0.7;
    if (of[i] === "shell") { const far = Math.hypot(x - apex[0], (y - apex[1]) * 0.9), a = Math.atan2(y - apex[1], x - apex[0]); bumps[i] += ((far / 5.2 + 0.12 * Math.sin(a * 7)) % 1) * 2.4 + Math.sin(a * 17) * 0.55; }
    if (of[i] === "fin") bumps[i] += Math.sin((x - MID) * 0.9 + y * 0.8) * 0.6;
    if (of[i] === "wood") bumps[i] += (hash(x, y >> 1) - 0.5) * 0.6;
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
  return { lit: pictures[0], dark: pictures[1], of, moved, wounds: {}, eyes: [[hx - 4.4, hy - 1.8], [hx + 4.4, hy - 1.8]], lamp: [hx - 17 * SCALE, hy - 18.5 * SCALE] };
}

/** Teeth, nostrils, barnacles and weed: single pixels, on top. */
function detail(p, dark, { hx, hy, jaw, of, px }) {
  const [bone, , shadow] = dark ? ["#c6d3e2", "", "#0a0d28"] : ["#fffbe6", "", "#1a1418"], dot = (color, x, y, w = 1, h = 1) => { p.fillStyle = color; p.fillRect(Math.round(x), Math.round(y), w, h); };
  // Teeth like needles, no two as long. The lower ones stand up in front of its lip, and that's what it looks so grim with.
  for (let i = -5; i <= 5; i++) {
    const x = hx + i * 1.75, curve = (i * i) / 14, low = 8.2 + jaw * 5.6 - curve, up = [2, 3, 1, 3, 2, 1, 3, 2, 3, 1, 2][i + 5];
    for (let k = 0; k <= up; k++) dot(k === up && up > 1 ? (dark ? "#8fa3bf" : "#d9c79c") : bone, x, hy + low - k);
    if (i % 2 && Math.abs(i) < 5) dot(bone, x + 0.9, hy + 4 - curve * 0.4, 1, jaw > 0.2 ? 3 : 1);
  }
  for (const side of [-1, 1]) dot(shadow, hx + side * 2 - (side > 0 ? 0 : 1), hy + 1.6, 1, 1);
  const [shell, hole] = dark ? ["#8fa3bf", "#1a2146"] : ["#efe3c8", "#6b5648"];
  for (let i = 0; i < 26; i++) {
    // In patches, all over the shell.
    const patch = i % 5, [cx, cy] = [[MID - 12, 22], [MID + 17, 23], [MID - 18, 36], [MID + 4, 17], [MID + 20, 33]][patch], x = Math.round(cx + (hash(i, 3) - 0.5) * 9), y = Math.round(cy + (hash(i, 7) - 0.5) * 7);
    if (y < 1 || y > H - 3 || of[px(x, y)] !== "shell") continue;
    dot(shell, x, y, 2, 1);
    dot(hole, x, y + 1, 1, 1);
  }
  const weed = dark ? ["#1d4a5a", "#2c6570"] : ["#3f7a3a", "#7cae4c"];
  for (let i = 0; i < 16; i++) {
    const x = Math.round(MID - 22 + i * 2.9), start = [...Array(H).keys()].find((y) => of[px(x, y)] === "shell"), long = 2 + Math.round(hash(i, 5) * 7);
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
  // It chews, until it finds out what's in there.
  if (k.pie) return k.pie < 1.2 || (!calm.matches && Math.floor(clock * 6) % 2) ? "roars" : "walk10";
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

/** How tall it stands over the water right now, for what goes off around it. */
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
  drawWounds(p, game, pose, isLit, x, top, y);
  drawEyes(p, k, pose, x, top, y, isLit);
  drawLure(p, game, pose, x, top, y);
  if (k.pie) drawFeast(p, clock, Math.round(k.x), Math.round(top) + 6, k.pie);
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
  // And where its legs go in.
  if (rows > 26) for (const dx of [-25, -21, 23, 27]) p.fillStyle = dx % 2 ? foam : thin, p.fillRect(Math.round(k.x + dx - 2 + (still ? 0 : Math.sin(clock * 2.6 + dx))), Math.round(y) - 1, 5, 1);
  drawBehind(p, game, isLit, true);
  if (!still) drawSmoke(p, game, isLit, y);
}

/** What can be hit in each part of it: an arm that's in front isn't. */
/** Which way each hole is torn: a round one with a light in it looked like one more eye. */
const LIES = [0.5, -0.35, -0.6, 1.2, 0.9, 0.2];
const HITS_ON = { body: ["skin", "belly"], shell: ["shell", "fin"], head: ["skin"] };
/**
 * What the shells have done to it so far, for one pose: for every hit a hole that's burning inside, with a broken edge and cracks around it. They used to be specks of soot at a height over the
 * water, so they looked like flecks, and stayed where they were while it came up or sank (the owner's points, 31 December 2026). These are part of its body, and move with the part they're in.
 */
function woundsOf(pose, hits) {
  return (pose.wounds[hits] ??= (() => {
    const { of, moved, eyes } = pose, all = [0, 1].map(() => paper(W, H)), fires = [];
    for (let nth = 0; nth < hits; nth++) {
      // Only the first of the three shells leaves something: a hole for each was too much to make out.
      const [dx, up, part] = AT[nth % AT.length][0], cx = Math.round(MID + dx + moved[part][0]), cy = Math.round(FOOT - SIZE.y * up + moved[part][1]), deep = nth >= DIVES - 1, big = deep ? 3.7 : 2.9;
      const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && HITS_ON[part].includes(of[y * W + x]) && eyes.every(([ex, ey]) => Math.abs(x - ex) > 3.5 || Math.abs(y - ey) > 3);
      const dot = (x, y, color) => { if (on(x, y)) for (const dark of [0, 1]) all[dark].fillStyle = color(RAMPS[of[y * W + x]][dark], dark), all[dark].fillRect(x, y, 1, 1); };
      // The cracks: each starts at the hole, and turns a little as it goes. They catch the light on one side, or they'd be lost between its warts.
      const fire = [], turn = LIES[nth % LIES.length], torn = (x, y) => { const along = x * Math.cos(turn) + y * Math.sin(turn), over = y * Math.cos(turn) - x * Math.sin(turn); return Math.hypot(along * 0.72, over * 1.3 + Math.sin(along * 1.7 + nth) * 0.7) - big * (0.8 + 0.34 * hash(Math.round(along), nth + 3)); };
      for (let k = 0, many = deep ? 5 : 4; k < many; k++) {
        let a = 0.4 + (k / many) * Math.PI * 2 + hash(nth, k) * 0.7, x = cx + Math.cos(a) * big, y = cy + Math.sin(a) * big * 0.85;
        for (let n = 0, long = (deep ? 4 : 3) + Math.floor(hash(k, nth) * 4); n < long; n++) dot(Math.round(x), Math.round(y) + 1, (ramp) => ramp[5]), dot(Math.round(x), Math.round(y), (ramp) => ramp[0]), deep && n < 3 && on(Math.round(x), Math.round(y)) && fire.push([Math.round(x), Math.round(y), 0.05 - n * 0.12]), x += Math.cos(a), y += Math.sin(a), a += (hash(n + k * 7, nth) - 0.5) * 1.3;
      }
      for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) {
        const far = torn(x, y);
        if (far < 0) dot(cx + x, cy + y, (ramp, dark) => (dark ? "#12061c" : "#240a10")), far < -1 && on(cx + x, cy + y) && fire.push([cx + x, cy + y, -far / big]);
        // The edge that faces the light catches it.
        else if (far < 1.1) dot(cx + x, cy + y, (ramp) => (x + y > -1 ? ramp[6] : ramp[1]));
      }
      if (fire.length) fires.push({ nth, deep, fire, x: cx, y: cy });
    }
    return { lit: all[0].canvas, dark: all[1].canvas, fires };
  })());
}
function drawWounds(p, { kaiju: k, clock }, pose, isLit, x, top, y) {
  if (!k.hits) return;
  const { lit, dark, fires } = woundsOf(pose, k.hits), rows = Math.min(H, Math.ceil(y - top));
  p.drawImage(isLit ? lit : dark, 0, 0, W, rows, x, top, W, rows);
  // It's white hot in there right after a hit, and then it glows: a little after the first two, and like a fire from the third one on.
  for (const { nth, deep, fire, x: cx, y: cy } of fires) {
    const hot = nth === k.hits - 1 ? clamp(1 - (clock - k.hitAt) / 2.6) : 0, burns = (deep ? 0.62 : 0.36) + hot * 0.6 + (calm.matches ? 0 : 0.07 * Math.sin(clock * 5 + nth * 2));
    for (const [gx, gy, far] of fire) {
      if (top + gy > y - 2) continue;
      const v = burns + far * 0.7 - 0.36 + (hash(gx, gy + (calm.matches ? 0 : Math.floor(clock * 7))) - 0.5) * 0.16;
      p.fillStyle = v > 0.95 ? "#fff3c0" : v > 0.72 ? "#ffc247" : v > 0.48 ? "#ff7a2e" : v > 0.26 ? "#c23a22" : "#6e1a24";
      p.fillRect(x + gx, top + gy, 1, 1);
    }
    // And from then on it smokes, too.
    if (deep && !calm.matches && top + cy < y - 3) for (let i = 0; i < 5; i++) {
      const at = (clock * 0.42 + i / 5 + nth * 0.37) % 1, big = 2 + Math.round(at * 2.4);
      p.globalAlpha = 0.95 * (1 - at) ** 0.7 * Math.min(1, at * 8);
      p.fillStyle = i % 2 ? "#6a6f92" : "#9aa0c4";
      p.fillRect(fine(x + cx + Math.sin(at * 5 + i + nth) * (1 + at * 2.5) - big / 2), fine(top + cy - 2 - at * 15), big, big);
      p.globalAlpha = 1;
    }
  }
}
/** The smoke of the shells, all over its chest, and what they knock off it. Then it clears, and there it still is. */
function drawSmoke(p, { kaiju: k, clock, place }, isLit, y) {
  const t = clock - k.hitAt, long = 1.9;
  if (t < 0 || t > long || k.part === "under") return;
  const tall = SIZE.y * showsOf({ kaiju: k, place }), breaks = stageOf(k) > stageOf({ hits: k.hits - 1 });
  // What the shells knocked off it flies away and drops in the sea, and a lot more of it when a piece of its shell and the mast break off.
  for (let i = 0; i < (breaks ? 22 : 9); i++) {
    const [dx, up] = breaks && i % 2 ? [i % 4 > 1 ? 20 : -10, 0.86] : AT[(k.hits - 1) % AT.length][0], side = hash(i, 6) - 0.5, px = k.x + dx + side * 62 * t, py = k.y - tall * up - (24 + 30 * hash(i, 7)) * t + 62 * t * t, big = 1 + Math.floor(hash(i, 8) * (breaks ? 3 : 2));
    if (py > y) continue;
    p.fillStyle = RAMPS[i % 3 ? "shell" : "claw"][isLit ? 0 : 1][2 + (i % 4)];
    p.fillRect(fine(px), fine(py), big, Math.max(1, big - (i % 2)));
  }
  for (let i = 0; i < 26; i++) {
    const [dx, up] = AT[(k.hits - 1) % AT.length][i % 3], old = clamp(t / (long * (0.6 + 0.4 * hash(i, 1)))), big = Math.round(3 + 5 * hash(i, 2) + old * 4), sx = k.x + dx + (hash(i, 3) - 0.5) * (12 + old * 22), sy = k.y - tall * up + (hash(i, 4) - 0.5) * 12 - old * (7 + 9 * hash(i, 5));
    if (old >= 1 || sy + big / 2 > y) continue;
    p.globalAlpha = 0.85 * (1 - old) ** 0.8;
    p.fillStyle = old < 0.14 ? ["#fff3c0", "#ffd257", "#ff8a3d"][i % 3] : old < 0.24 ? "#b8604a" : i % 3 ? "#565a7c" : "#8b90b0";
    p.fillRect(fine(sx - big / 2), fine(sy - big / 2), big, big);
  }
  p.globalAlpha = 1;
}

/** The rings of its tail, which trails behind it in the water and shows which way it's going. `front` is for the part that's closer than its body. */
function drawBehind(p, { kaiju: k, clock }, isLit, front) {
  if (k.part !== "wades" || k.blow) return;
  const ramp = RAMPS.claw[isLit ? 0 : 1], fan = RAMPS.fin[isLit ? 0 : 1], [foam, thin] = FOAM(isLit), shown = ease(k.t / 1.5);
  let { x, y, a } = k;
  for (let far = 3; far <= 46; far += 1) {
    // Back along the way it came. It swings from side to side a little.
    a = k.a - (k.bend ?? 0) * far + (calm.matches ? 0 : Math.sin(clock * 2.2 - far * 0.13) * 0.012 * far);
    x -= Math.cos(a), y -= Math.sin(a) * 0.78;
    if (far < 17 || far % (Math.abs(Math.sin(k.a)) > 0.75 ? 9 : 6) !== 5 || y > k.y !== front) continue;
    // A round back for each ring, and the fan at the end.
    const last = far > 40, half = Math.max(3, Math.round(8 - far * 0.09)), tall = Math.round((last ? 7 : 6 - far * 0.06) * shown), fx = Math.round(x), fy = Math.round(y), back = Math.cos(a) > 0 ? -1 : 1;
    if (last) for (const [i, lean] of [-0.9, 0, 0.9].entries()) for (let j = 0; j < tall; j++) {
      const w = 1 + Math.round(Math.sin((j / tall) * 2.6) * 2), from = fx + Math.round(back * j * 0.5 + lean * j * 0.7) - (w >> 1);
      p.fillStyle = fan[3 + (i === 1)], p.fillRect(from, fy - j - 1, w, 1);
      p.fillStyle = fan[5], p.fillRect(from, fy - j - 1, 1, 1);
    }
    else for (let j = 0; j < tall; j++) {
      const w = Math.round(half * Math.sqrt(1 - (j / tall) ** 2));
      p.fillStyle = ramp[j > tall - 3 ? 4 : 2], p.fillRect(fx - w, fy - j - 1, w * 2, 1);
      p.fillStyle = ramp[j > tall - 3 ? 6 : 5], p.fillRect(fx - w, fy - j - 1, Math.max(1, w >> 1), 1);
    }
    p.fillStyle = foam, p.fillRect(fx - half, fy, half * 2, 1);
    p.fillStyle = thin, p.fillRect(fx - half - 2 + (Math.floor(clock * 4 + far) % 2), fy + 1, half * 2 + 3, 1);
  }
}

/** The light on its forehead, that it lures ships with. It goes out while it's hurt, and flickers the worse it is. */
function drawLure(p, { kaiju: k, clock }, { lamp }, x, top, y) {
  const stage = stageOf(k), swing = calm.matches ? 0 : Math.sin(clock * 1.7) * 0.8, lx = fine(x + lamp[0] + swing), ly = fine(top + lamp[1]), out = ["hurt", "sinks"].includes(k.part) || (k.part === "falls" && k.t > 1.2) || (k.stung > STUNG - 0.4) || (stage > 0 && !calm.matches && hash(Math.floor(clock * 9), 3) < stage * 0.12);
  if (ly > y - 3) return;
  const dot = (color, dx, dy, w, h) => (p.fillStyle = color, p.fillRect(lx + dx, ly + dy, w, h));
  if (!out) shine(p, Math.round(lx + 0.5), Math.round(ly), 13, "#7dffd0", 0.55 + (calm.matches ? 0 : 0.12 * Math.sin(clock * 3.1)));
  dot("#0b2a33", -2, -1, 5, 3), dot("#0b2a33", -1, -2, 3, 5);
  dot(out ? "#1f5a58" : "#6ff2c4", -1, -1, 3, 3);
  if (!out) dot("#f4fff0", -1, -1, 2, 2);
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

/** Its tail, like a lobster's, up out of the water where the ship was, over it, and down. It goes by `blow`. */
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
  const t = blow.t - blow.rise, up = ease((t + 0.35) / 0.3) * (1 - ease((t - 0.75) / (SLAMS - 0.8))), over = ease((t - 0.12) / 0.3), ramp = RAMPS.claw[isLit ? 0 : 1], fin = RAMPS.fin[isLit ? 0 : 1], [foam, thin] = FOAM(isLit), side = blow.x > game.kaiju.x ? 1 : -1, y0 = blow.y + 3;
  const N = 46, at = (u) => ({ x: blow.x - side * 13 + side * (u * 12 + over * u * u * 26), y: y0 - up * (Math.sin(u * (1.5 + over * 1.5)) * (46 - over * 16)) });
  const dot = (color, x, y, w, h = 1) => { const top = Math.round(y), rows = Math.min(h, Math.round(y0) - top + 1); if (rows > 0) p.fillStyle = color, p.fillRect(Math.round(x), top, Math.max(1, Math.round(w)), rows); };
  // The fan at its end is behind the last ring.
  const end = at(1), before = at(0.93), way = Math.atan2(end.y - before.y, end.x - before.x);
  for (const lean of [-0.95, 0.95, -0.5, 0.5, 0]) for (let k = 0; k < 17; k++) {
    const a = way + lean, w = 2 + Math.sin((k / 17) * 2.7) * 4.4, x = end.x + Math.cos(a) * k, y = end.y + Math.sin(a) * k * 0.9;
    dot(fin[k > 14 ? 6 : lean ? 4 : 5], x - w / 2, y - w * 0.3, w, Math.max(1, Math.round(w * 0.6)));
    if (k < 13) dot(fin[2], x, y, 1);
  }
  for (let i = 0; i <= N; i++) {
    // Each ring is thicker where the next one starts, with an edge that catches the light, and a leg that hangs from it.
    const u = i / N, { x, y } = at(u), ring = (i % 7) / 7, r = 8.6 * (1 - u * 0.5) * (0.86 + 0.2 * ring);
    if (y - r > y0) continue;
    if (i % 7 === 3) { const n = at(u + 0.02), a = Math.atan2(n.y - y, n.x - x) + (side * Math.PI) / 2; for (let k = 0; k < r + 5; k++) dot(ramp[k > r + 2 ? 1 : 3], x + Math.cos(a) * k, y + Math.sin(a) * k, k > r + 2 ? 1 : 2); }
    for (let k = -Math.round(r); k <= r; k++) { const row = Math.round(y + k * 0.8), v = clamp((ring > 0.8 ? 0.95 : ring < 0.1 ? 0.12 : 0.66) - (k / r) * 0.4 + BAYER[((row % 4) + 4) % 4 * 4 + (i % 4)] * 0.22) * 6; if (row <= y0) dot(ramp[Math.round(v)], x - r * 0.55, row, r * 1.1); }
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
