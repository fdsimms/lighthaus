// Fishing at the dock up close, in clay like the opening and the goodbye (film.js), with their hard cuts: him from behind, every fish on the hook, and the sea monster having its dinner. Only on the
// test page so far (the owner, 31 December 2026). The steps are in fishing.js. Its pictures are in fish/, and a few are from everybody's intro (meet/) and the goodbye (film/).
import { BITES } from "./fishing.js";
import { calm } from "./settings.js";
import { hash } from "./shipintro.js";

export const FISH = ["mackerel", "puffer", "flounder"];
/** What can be in the bucket, by the first letter of each fish. */
const BUCKETS = ["m", "p", "f", "mp", "mf", "pf", "mpf"];
export const PICTURES = [
  ...["back", "hold", "bite", "pull", ...BUCKETS.map((fish) => `bucket-${fish}`), "monster", "chews", "foam", ...FISH.flatMap((one) => [`${one}0`, `${one}1`, `${one}-caught`, `${one}-small`])].map((name) => `fish/${name}`),
  "meet/monster-shut", "meet/monster-eye", "film/fd0", "film/fd1",
];
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), mixed = (a, b, part) => a + (b - a) * part;
/** The dock is 640 by 800, and there are 200 more rows of sky over it. */
const WIDE = 640, TALL = 800, SKY = 200;
/** In the pictures of him: the end of his rod, where the float is, and how wide it has to be for all of that and the bucket. */
const TIP = { hold: [213, 315], bite: [221, 369], pull: [220, 260] }, FLOAT = [232, 478], NEEDS = 286;
/** Between their eyes and their mouth, and where the line goes on from the hook. */
const FACE = { mackerel: [232, 205], puffer: [250, 265], flounder: [262, 225] };
/** The keeper's eyes when they're shut, on his face. */
const BLINK = [303, 265];
const FLOATS = ["......w......", "......w......", "......w......", ".....www.....", "...rrrrrrr...", "..rrRrrrrrd..", ".rrRRrrrrrdd.", ".rrRrrrrrrdd.", ".rrrrrrrrddd.", ".wwwwwwwwwgg.", ".wwwwwwwwggg.", "..wwwwwwggg..", "...wwwwggg...", ".....ggg....."];
const FLOAT_COLORS = { w: "#fff3dc", r: "#e0503a", R: "#ff9d7c", d: "#a42f33", g: "#b9a8b8" };
const HEART = ["..##...##..", ".####.####.", "###########", "#o#########", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."];
const LINE = "#f3ead8", FOAM = "#eafaf6", SHINE = "#fff0d8";

/** It's put over `sea`, and what's pressed goes through it. */
export function makeFishing(sea) {
  const pictures = {}, tops = {};
  const canvas = Object.assign(document.createElement("canvas"), { id: "fishing" }), g = canvas.getContext("2d");
  let isOpen = false, order = [], clock = 0, k = 1, wide = 0, tall = 0, left = 0, top = 0, coming = null;

  function load() {
    coming ??= Promise.all(PICTURES.map((name) => new Promise((ok, no) => {
      const image = new Image();
      image.onload = () => ok((pictures[name] = image));
      image.onerror = no;
      image.src = new URL(`../${name}.webp`, import.meta.url).href;
    }))).then(() => true, () => (coming = null, false)); // It's tried again the next time.
    return coming;
  }
  function fit() {
    const dots = devicePixelRatio || 1;
    Object.assign(canvas, { width: Math.round(innerWidth * dots), height: Math.round(innerHeight * dots) });
    g.imageSmoothingEnabled = false;
  }

  // ===== What it's drawn with =====
  const isTall = () => canvas.height > canvas.width;
  /** Every pixel of a picture is a whole number of the screen's own. */
  const sizeOf = () => (isTall() ? Math.max(1, Math.floor(canvas.width / NEEDS), Math.ceil(canvas.height / (TALL + SKY))) : Math.max(1, Math.ceil(canvas.width / WIDE), Math.ceil(canvas.height / TALL)));
  /** `x` is what's in the middle of the window, `y` the first row in it, and `across` how wide the picture is, so nothing next to it shows. */
  function look(x, y, size, across = WIDE) {
    [k, wide, tall] = [size, canvas.width / size, canvas.height / size];
    left = Math.round(clamp(x, wide / 2, Math.max(wide / 2, across - wide / 2)) - wide / 2);
    top = Math.round(y);
  }
  const draw = (name, x = 0, y = 0) => g.drawImage(pictures[name], (Math.round(x) - left) * k, (Math.round(y) - top) * k, pictures[name].width * k, pictures[name].height * k);
  function dot(color, x, y, w = 1, h = 1) {
    g.fillStyle = color;
    g.fillRect((Math.round(x) - left) * k, (Math.round(y) - top) * k, Math.round(w) * k, Math.round(h) * k);
  }
  function line(color, x0, y0, x1, y1, sag = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(color, mixed(x0, x1, i / n), mixed(y0, y1, i / n) + Math.sin((i / n) * Math.PI) * sag);
  }
  /** The sea, with light on it that comes and goes. */
  function water(x = 0) {
    draw("fish/back", x, -SKY);
    for (let i = 0; i < 60; i++) {
      const beat = calm.matches ? 0 : Math.floor(clock * 2.6 + hash(i, 1) * 7), much = hash(i, beat), down = hash(i + 9, beat);
      if (much > 0.5) dot(SHINE, hash(i, 2 + beat) * WIDE, 345 + down * down * 420, 2 + Math.floor(hash(i, 4 + beat) * 7 * (0.4 + down)));
    }
  }
  function splash(x, y, t, many, far) {
    if (t < 0 || t > 1.1 || calm.matches) return;
    for (let i = 0; i < many; i++) {
      const part = t / (0.5 + hash(i, 2) * 0.6), size = i % 4 ? 2 : 3;
      if (part < 1) dot(i % 3 ? FOAM : "#9fd6e6", x + (hash(i, 1) - 0.5) * far * 2 * part, y - Math.sin(part * Math.PI) * far * (0.4 + hash(i, 3) * 0.9), size, size);
    }
  }
  function ring(x, y, r) {
    dot(FOAM, x - r, y, r * 0.7), dot(FOAM, x + r * 0.3, y, r * 0.7), dot(FOAM, x - r * 0.7, y + Math.ceil(r / 5), r * 1.4);
  }

  // ===== Him on the dock =====
  /** It comes up out of the water on the hook, a bit too high at first, and wags its tail (the owner's idea, 1 January 2027: before, only the line came up). */
  function hooked(kind, since, [tx, ty], [fx, fy]) {
    const name = `fish/${kind}-caught`, { width, height } = pictures[name], still = calm.matches, t = still ? 1 : clamp(since / 0.55), out = t * t * (3 - 2 * t) + Math.sin(t * Math.PI) * t * 0.14, hook = hookOf(name) ?? width >> 1;
    const sways = still ? 0 : Math.sin(since * 11) * 7 * (1 - since * 0.6), x = Math.round(mixed(fx, tx - 2, out) + sways), y = Math.round(mixed(fy + 6, ty + 30, out));
    ring(fx, fy + 2, 8 + since * 34), ring(fx, fy + 2, 5 + since * 16);
    line(LINE, tx, ty, x, y);
    // A few rows at a time, each farther to the side than the one over it. What's still under the water doesn't show.
    for (let row = 0; row < height && y + row < fy + 2; row += 2) {
      const wags = still ? 0 : Math.round(Math.sin(since * 26 - row * 0.05) * 7 * (row / height) ** 2);
      g.drawImage(pictures[name], 0, row, width, 2, (x - hook + wags - left) * k, (y + row - top) * k, width * k, 2 * k);
    }
    splash(fx, fy, since, 44, 62), splash(fx, fy, since - 0.16, 20, 34);
    if (!still) for (let i = 0; i < 14; i++) {
      const part = (since - 0.2 - hash(i, 4) * 0.3) / 0.45, from = y + height * (0.5 + hash(i, 5) * 0.5);
      if (part > 0 && part < 1) dot(i % 3 ? FOAM : "#9fd6e6", x + (hash(i, 6) - 0.5) * width * 0.7, mixed(from, fy, part * part), 1, 3);
    }
  }
  function dock({ state, since, caught }) {
    const size = sizeOf(), high = canvas.height / size, pose = state === "bite" ? "bite" : state === "yank" ? "pull" : "hold", [tx, ty] = TIP[pose], [fx, fy] = FLOAT;
    look(isTall() ? 354 : 334, isTall() ? 750 - high : clamp(620 - high, -SKY, 285), size);
    water();
    if (state === "yank") {
      hooked(order[caught - 1], since, [tx, ty], [fx, fy]);
    } else if (state === "bite") {
      line(LINE, tx, ty, fx, fy + 2), ring(fx, fy + 2, 7 + ((since * 1.6) % 1) * 18), ring(fx, fy + 2, 5), splash(fx, fy, since, 18, 22);
      // The same ! as over a boat that's in trouble.
      const hop = calm.matches ? 0 : Math.max(0, 1 - since / 0.16) * 6;
      for (const [color, x, y, w, h] of [["#2a1638", -2, -2, 9, 29], ["#ffd257", 0, 0, 5, 16], ["#ffd257", 0, 20, 5, 5]]) dot(color, fx + 22 + x, fy - 34 - hop + y, w, h);
    } else {
      const out = state === "cast" ? clamp(since / 0.6) : 1, bob = calm.matches ? 0 : Math.round(Math.sin(clock * 2.1) * 1.6), x = mixed(tx, fx, out), y = mixed(ty, fy, out) - Math.sin(out * Math.PI) * 40;
      line(LINE, tx, ty, x, y - 14 + bob, state === "wait" ? 9 : 0);
      // The last rows of it are under the water.
      FLOATS.slice(0, out < 1 ? 14 : 11).forEach((row, b) => [...row].forEach((one, a) => one !== "." && dot(FLOAT_COLORS[one], x + a - 6, y + b - 12 + bob)));
      if (out === 1) {
        for (let i = 0; i < 9; i++) dot(i < 5 ? "#c9604f" : "#d8cfd4", x - 5 + (i % 3) + (calm.matches ? 0 : Math.round(Math.sin(clock * 4 + i))), y + 3 + i * 2, 9 - (i % 3) * 2);
        ring(x, y + 1, 9);
      }
    }
    draw(`fish/${pose}`);
    // The one that he's just pulling out isn't in the bucket yet.
    const kept = state === "yank" ? caught - 1 : caught;
    if (kept) draw(`fish/bucket-${FISH.filter((one) => order.indexOf(one) < kept).map(([letter]) => letter).join("")}`);
    if (kept && state === "cast" && since < 0.25) splash(456, 520, since, 8, 16);
  }

  // ===== Much too close =====
  /** Where the hook is cut off at the top of its picture, so the line can go on from there. */
  function hookOf(name) {
    if (name in tops) return tops[name];
    const small = Object.assign(document.createElement("canvas"), { width: pictures[name].width, height: 1 }), pen = small.getContext("2d");
    pen.drawImage(pictures[name], 0, -10);
    let at = null;
    try {
      const { data } = pen.getImageData(0, 0, small.width, 1), there = [];
      for (let x = 0; x < small.width; x++) if (data[x * 4 + 3]) there.push(x);
      at = there.length ? there[there.length >> 1] : null;
    } catch {}
    return (tops[name] = at);
  }
  function fish({ since: t, caught }) {
    const kind = order[caught - 1], [mx, my] = FACE[kind], size = isTall() ? Math.max(1, sizeOf() - 1, Math.ceil(canvas.height / (TALL + SKY))) : sizeOf(), high = canvas.height / size;
    look(WIDE / 2, isTall() ? clamp(TALL / 2 - high / 2, -SKY, TALL - high) : 330 - high * 0.62, size);
    water();
    // It comes up too fast, swings, and turns a bit from side to side, a few pictures at a time.
    const wild = calm.matches ? 0 : Math.exp(-t * 3.2), sways = calm.matches ? 0 : Math.sin(t * 9) * (9 * wild + 2), x = WIDE / 2 - mx + sways, y = top + tall / 2 - my - wild * 46 * Math.cos(t * 11);
    const name = `fish/${kind}${calm.matches ? 0 : Math.floor(t * (t < 0.7 ? 7 : 3)) % 2}`, hook = x + (hookOf(name) ?? mx);
    draw(name, x, y);
    line("#fff3dc", hook, y + 6, hook - sways * 2, top - 2), line("#8c7f9e", hook + 1, y + 6, hook + 1 - sways * 2, top - 2);
    if (calm.matches) return;
    for (let i = 0; i < 34; i++) {
      const part = (t + hash(i, 6) * 0.5) / (0.5 + hash(i, 5) * 0.7), falls = part % 1;
      if (part < 1.6 || hash(i, 8) < 0.3) dot(i % 3 ? "#dff3f6" : "#8fc9e0", x + mx + (hash(i, 7) - 0.5) * (190 + falls * 340 * wild), y + my + 20 + (hash(i, 9) - 0.3) * 150 + falls * falls * 190, 2, falls > 0.4 ? 4 : 2);
    }
  }
  /** He pulled too early, and he knows. */
  function face({ since: t }) {
    const { width, height } = pictures["film/fd0"], size = Math.max(1, Math.ceil(canvas.width / width), Math.ceil(canvas.height / height)), high = canvas.height / size;
    look(361, clamp(330 - high / 2, 0, height - high), size, width);
    draw("film/fd0");
    if ((t > 0.5 && t < 0.63) || (t > 0.8 && t < 0.93)) draw("film/fd1", ...BLINK);
  }
  /** Down where it's dark, somebody has smelled the fish. */
  function under({ since: t, state }) {
    const name = state === "asleep" || (t > 0.55 && t < 0.66) ? "meet/monster-shut" : "meet/monster-eye", { width, height } = pictures[name], size = Math.max(1, Math.ceil(canvas.width / width), Math.ceil(canvas.height / height));
    look(281, clamp(168 - canvas.height / size / 2, 0, height - canvas.height / size), size, width);
    draw(name);
    if (calm.matches) return;
    for (let i = 0; i < 22; i++) {
      const part = (t * 0.7 + hash(i, 1)) % 1, x = 140 + hash(i, 2) * 290 + Math.sin(part * 9 + i) * 4, y = 350 - part * 370, r = 2 + Math.floor(hash(i, 3) * 4);
      for (let a = 0; a < Math.PI * 2; a += 0.5 / r) dot("#7fb6d8", x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r));
      dot("#eafaff", x - 1, y - r + 1);
    }
  }

  // ===== The sea monster's dinner =====
  function feed({ since: t }) {
    const size = sizeOf(), high = canvas.height / size, x = WIDE / 2 - 268, y = SKY, sea = y + 276, mouth = [WIDE / 2, y + 238];
    look(WIDE / 2, clamp(420 - high * (isTall() ? 0.5 : 0.62), isTall() ? -SKY : 0, TALL - high), size);
    water();
    const up = clamp(t / 0.55) - clamp((t - 4.35) / 0.6), bob = up < 1 || calm.matches ? 0 : Math.round(Math.sin(clock * 2) * 2);
    const chews = (t > 3.02 && t < 3.5) || BITES.some((at) => t > at && t < at + 0.42 && Math.floor((t - at) * 9) % 2 === 0);
    g.save(), g.beginPath(), g.rect(0, 0, canvas.width, (sea - top) * k), g.clip();
    draw(chews ? "fish/chews" : "fish/monster", x, y + Math.round(240 * (1 - up) ** 2) + bob);
    g.restore();
    if (up > 0.05) draw("fish/foam", x, y + bob);
    if (up > 0.6) for (let i = 0; i < 60; i++) {
      const beat = calm.matches ? 0 : Math.floor(clock * 3 + hash(i, 3) * 4), much = hash(i, beat);
      if (much > 0.35) dot(much > 0.7 ? "#8a62a6" : "#6c4a8e", x + 150 + hash(i, beat + 1) * 236, sea + 8 + hash(i, beat + 2) ** 1.5 * 70, 4 + much * 14);
    }
    splash(WIDE / 2, sea, t - 0.1, 70, 120), splash(WIDE / 2, sea, t - 4.4, 50, 90);
    BITES.forEach((at, i) => {
      const part = (t - at + 0.55) / 0.55, one = pictures[`fish/${order[i]}-small`];
      splash(...mouth, t - at, 20, 50);
      if (part <= 0 || part >= 1) return;
      g.save();
      g.translate(Math.round(mixed(WIDE / 2 + [-90, 95, 0][i], mouth[0], part) - left) * k, Math.round(mixed(top + tall + 30, mouth[1], part) - Math.sin(part * Math.PI) * (110 + 30 * i) - top) * k);
      if (!calm.matches) g.rotate(((Math.round(part * 8) * Math.PI) / 4) * (i % 2 ? -1 : 1));
      g.drawImage(one, (-one.width / 2) * k, (-one.height / 2) * k, one.width * k, one.height * k);
      g.restore();
    });
    for (let i = 0; i < 5; i++) {
      const since = t - 3.1 - i * 0.17, hx = WIDE / 2 + (i - 2) * 46 + Math.sin(since * 5 + i) * 5 - 11, hy = y + 70 - since * 60;
      if (since > 0 && since < 1.3) HEART.forEach((row, b) => [...row].forEach((one, a) => one !== "." && dot(one === "o" ? "#ffd7da" : "#f0506a", hx + a * 2, hy + b * 2, 2, 2)));
    }
  }

  const SHOWS = { land: fish, early: face, asleep: under, awake: under, feed };
  return {
    load,
    get isReady() { return PICTURES.every((name) => pictures[name]); },
    get isOpen() { return isOpen; },
    /** The fish come in another order every time. */
    open() {
      order = FISH.map((one) => [Math.random(), one]).sort(([a], [b]) => a - b).map(([, one]) => one);
      isOpen = true;
      fit();
      sea.after(canvas);
      sea.parentElement.classList.add("fishes");
    },
    draw(scene, dt) {
      clock += dt;
      g.fillStyle = "#05060f";
      g.fillRect(0, 0, canvas.width, canvas.height);
      (SHOWS[scene.state] ?? dock)(scene);
    },
    fit: () => isOpen && fit(),
    close() {
      isOpen = false;
      canvas.remove();
      sea.parentElement.classList.remove("fishes");
    },
  };
}
