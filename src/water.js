// The sea: how deep it looks, its waves, the surf on the beach, the path of light under the sun or the moon, and what's mirrored in it.
// The day and the night draw the same one in other colors.
import { box, clamp, dots, mix, same } from "./brush.js";
import { beachEnd } from "./coast.js";
import { fine } from "./fine.js";
import { shore } from "./place.js";

/**
 * `sea` is its color far away, in the middle and close by. `haze` is where it meets the sky, `shoal` where it's shallow and `bed` what grows there. A wave
 * is `crest` on top and `under` below, some have a `cap` of foam, `surf` is what breaks on the beach, and `glint` is the light on it.
 */
const LOOKS = {
  morning: { sea: ["#86bfd4", "#5a9fc2", "#3f82ab"], haze: "#f2ddc4", shoal: "#93d3c6", bed: "#669fa8", crest: "#b4dbe6", under: "#37749c", cap: "#fff6e6", glint: "#fff0c8" },
  noon: { sea: ["#5cbccd", "#38a0bd", "#2587a8"], haze: "#cdeaf2", shoal: "#7be0cc", bed: "#3f9ea6", crest: "#9fdde4", under: "#1f7796", cap: "#ffffff", glint: "#fffbe0" },
  afternoon: { sea: ["#7fb3b8", "#5090a8", "#397592"], haze: "#ecd0a8", shoal: "#8accb8", bed: "#5e9f98", crest: "#a9d6d0", under: "#2f6888", cap: "#fff6df", glint: "#fff0be" },
  sunset: { sea: ["#a8607f", "#70477c", "#48336b"], haze: "#f2a878", shoal: "#b9788a", bed: "#7d5080", crest: "#c9708a", under: "#3a285c", cap: "#ffc98a", glint: "#ffd58a" },
  twilight: { sea: ["#3d3a78", "#262b62", "#181f4e"], haze: "#a35d8c", shoal: "#54508c", bed: "#3a3a74", crest: "#5a5698", under: "#10153c", cap: "#a87aa8", glint: "#ffd9a0" },
  // Rocks, bubbles and boats have to be found in this one, so its waves are close to the color of the water.
  night: { sea: ["#14295f", "#0f1f4d", "#0b1840"], haze: "#33457f", shoal: "#21457c", bed: "#17335f", crest: "#294a8a", under: "#081232", cap: "#4f6fb0", surf: "#7f9fd8", glint: "#f3e6b8" },
  dawn: { sea: ["#5b84b4", "#46709f", "#355c8c"], haze: "#f0b59a", shoal: "#86b0bf", bed: "#557f9f", crest: "#8fb3d4", under: "#2a4d7a", cap: "#ffe6c8", glint: "#ffdca8" },
  lit: { sea: ["#3f7da6", "#2f6d98", "#285f8a"], haze: "#5b93b3", shoal: "#74bcbd", bed: "#4d93a2", crest: "#a5d3d6", under: "#1d4f74", cap: "#fff6d8", glint: "#ffeeb0" },
};
const between = {};
/** The colors of what moves on it, `t` of the way from one time of day to another. */
export function seaLook(from, to = from, t = 0) {
  const step = Math.round(clamp(t, 0, 1) * 24), key = `${from} ${to} ${step}`, [a, b] = [LOOKS[from], LOOKS[to]];
  return (between[key] ??= Object.fromEntries(["crest", "under", "cap", "surf", "glint"].map((k) => [k, mix(a[k] ?? a.cap, b[k] ?? b.cap, step / 24)])));
}

/** What doesn't move: one color runs into the next in broken lines, and the bottom shows where it's shallow. `long` is how far it goes to the right, and every row starts the same whatever that is. */
export function drawWater(p, place, long, name) {
  const { H, horizon, dock } = place, look = LOOKS[name], deep = H - horizon, steps = 9;
  const at = (t) => (t < 0.12 ? mix(look.haze, look.sea[0], 0.45 + t * 4.5) : t < 0.5 ? mix(look.sea[0], look.sea[1], (t - 0.12) / 0.38) : mix(look.sea[1], look.sea[2], (t - 0.5) / 0.5));
  const colors = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
  for (let y = horizon; y < H; y++) {
    const t = ((y - horizon) / deep) ** 0.72 * steps, band = Math.floor(t), part = t - band, most = 5 + Math.floor((y - horizon) / 9), any = same(((y * 1103515245) % 2147483646) + 1);
    box(p, colors[band], 0, y, long, 1);
    if (part > 0.4) for (let x = -Math.floor(any() * 12); x < long;) {
      const w = 2 + Math.floor(any() * most);
      if (any() < (part - 0.4) * 1.5) box(p, colors[band + 1], x, y, w, 1);
      x += w;
    }
  }
  // It's lighter the closer it gets to the beach, with dark patches of weed.
  const any = same(5), weeds = Array.from({ length: 9 }, () => ({ y: dock.y + 2 + any() * (H - dock.y), far: 5 + any() * 20, r: 2 + any() * 4 }));
  const shallow = (x, y, off) => {
    const much = (1 - off / 34) * Math.min(1, (y - dock.y + 12) / 30) + Math.sin(y * 0.3 + x * 0.12) * 0.1;
    if (!dots(x >> 1, y, much * 1.25)) return;
    box(p, weeds.some((w) => ((w.far - off) / 1.8) ** 2 + (y - w.y) ** 2 < w.r ** 2) ? look.bed : look.shoal, x, y, 1, 1);
  };
  for (let y = dock.y - 12; y < H; y++) {
    const x = Math.floor(shore(place, y));
    for (let off = -6; off < 34; off++) shallow(x - off, y, off);
    if (place.sandEnd && y > dock.y - 2) for (let off = -6, end = Math.floor(beachEnd(place, y)); off < 34; off++) shallow(end + off, y, off);
  }
}

/** Rows of waves that get bigger and farther apart toward the front. */
export function wavesOn({ H, horizon }, long) {
  const any = same(41), all = [];
  for (let y = horizon + 2, step = 1.7; y < H + 4; y += step, step *= 1.1) {
    const d = (y - horizon) / (H - horizon), size = 4 + d * 22;
    for (let x = -size; x < long + size; x += size * (1.25 + any() * 1.3)) all.push({ x, y: y + (any() - 0.5) * step * 0.9, d, size: size * (0.7 + any() * 0.5), speed: 0.5 + any() * 0.5, at: any() * 6.3, cap: any() < 0.3 });
  }
  return { all, around: long + 60 };
}
/** Each comes up, moves along, and goes down again. Only those between `left` and `right` are drawn. */
export function drawWaves(p, { all, around }, look, t, left, right) {
  for (const w of all) {
    const up = Math.sin(t * w.speed + w.at);
    if (up < -0.35) continue;
    const wide = Math.round(w.size * (0.35 + 0.65 * Math.min(1, up + 0.35))), x = Math.round(((((w.x + t * (0.8 + w.d * 3.4) + 30) % around) + around) % around) - 30 + (w.size - wide) / 2), y = Math.round(w.y + up * w.d * 1.2);
    if (wide < 2 || x > right || x + wide < left) continue;
    box(p, look.crest, x, y, wide, 1);
    if (wide < 8) continue;
    box(p, look.crest, x + wide * 0.28, y - 1, wide * 0.44, 1);
    box(p, look.under, x + 2, y + 1, wide - 3, 1);
    if (wide > 14) box(p, look.under, x + wide * 0.3, y + 2, wide * 0.4, 1);
    if (w.cap && up > 0.62 && w.d > 0.22) for (let i = 0; i < wide * 0.44; i++) if ((i * 5 + Math.floor(w.at * 9)) % 7 < (up - 0.55) * 11) box(p, look.cap, x + wide * 0.28 + i, y - 1, 1, 1);
  }
}

/** Three waves at a time that roll in and break on the sand, and the water around the posts of the dock. */
export function drawSurf(p, place, look, t) {
  const { dock, H, sandEnd } = place;
  for (let k = 0; k < 3; k++) {
    const near = (t * 0.13 + k / 3) % 1, color = near > 0.55 ? look.surf : look.crest, out = 19 * (1 - near), wide = 1 + near * 2.4;
    for (let y = dock.y - 5; y < H; y++) {
      if ((y * 7 + k * 3 + ((y * y) >> 3)) % 11 >= 1 + near * 9) continue;
      const wavy = Math.sin(y * 0.16 + k * 2 + t * 0.4) * 2;
      box(p, color, shore(place, y) + Math.sin(y * 0.37) * 1.4 - out + wavy, y, wide, 1);
      if (sandEnd && y > dock.y + 4) box(p, color, beachEnd(place, y) + out - wavy, y, wide, 1);
    }
  }
  for (let x = dock.x + 2, i = 0; x < dock.to - 5; x += 9, i++) {
    const wide = 4 + Math.round(Math.sin(t * 1.7 + i * 2));
    box(p, look.surf, x + 1 - wide / 2, dock.y + 9, wide, 1);
    box(p, look.under, x - 1, dock.y + 10, 4, 1);
  }
}

/** The path of light under the sun or the moon at x. `far` is how much of it is bright: at night it's dim where the boats are, so nothing gets lost in it. */
export function drawPath(p, { H, horizon }, { glint, crest }, x, t, much = 1, far = 1) {
  if (much <= 0) return;
  const deep = H - horizon, dim = far < 1 ? mix(glint, crest, 0.78) : glint;
  p.globalAlpha = much;
  for (let y = horizon + 1; y < horizon + deep * (far < 1 ? 0.5 : 0.8); y++) {
    const d = (y - horizon) / deep, wide = 5 + d * 40, many = 2 + Math.floor(d * 5), any = same(y * 97 + 3);
    for (let i = 0; i < many; i++) {
      const r = any(), s = any(), w = 2 + r * (3 + d * 9);
      if (Math.sin(t * (0.9 + s) + y * 1.7 + i * 2.4) > -0.15 + d * 1.15 + Math.abs(s - 0.5) * 0.7) box(p, d > far * (0.8 + s) ? dim : glint, x + (s - 0.5) * wide - w / 2 + Math.sin(t * 0.7 + y) * 1.5, y, w, 1);
    }
  }
  p.globalAlpha = 1;
}

/** A picture upside down in the water under it, fainter and more broken up the farther down. `tall` is how much of the picture is out of the water, from its top. */
export function mirror(p, picture, x, foot, t, { left = false, strong = 0.5, most = 16, tall = picture.height, off = 0 } = {}) {
  const h = Math.min(tall - off, most), w = picture.width, from = fine(x - w / 2);
  p.save();
  if (left) p.translate(from * 2 + w, 0), p.scale(-1, 1);
  for (let j = 0; j < h; j++) {
    if ((j + Math.floor(t * 1.6)) % 4 === 3) continue;
    p.globalAlpha = strong * (1 - j / (h + 2));
    p.drawImage(picture, 0, tall - off - 1 - j, w, 1, from + Math.round(Math.sin(j * 0.9 + t * 2.4) * (0.4 + j * 0.13)), foot + 1 + j, w, 1);
  }
  p.restore();
}
