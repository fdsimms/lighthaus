// Draws the frozen sea (ice.js): the ice itself pixel by pixel, the northern lights and the snow. Like view.js, it only looks at the game.
import { CELL, CRUSHED, SEEN, THIN, theWay } from "./ice.js";
import { paper } from "./pictures.js";
import { same } from "./scenery.js";

// What a pixel of ice can be, in the order of the colors below. The first is open water.
const [WATER, SLUSH, NEW, STREAK, SHADE, CRACK, WHITE, BRIGHT, GRAY, RIM, SIDE] = Array.from({ length: 11 }, (_, i) => i);
const COLORS = {
  sunset: ["#9a6a8c", "#dc9d9e", "#f7c3a8", "#c78a98", "#8f6490", "#ffd9bd", "#fff0d8", "#e3aeaa", "#fff3dc", "#6e4a7c"],
  twilight: ["#4a4684", "#7a6ca6", "#9580b0", "#68609c", "#474480", "#ab98c4", "#cbb4d4", "#8a7cb0", "#c9b6d8", "#2b2a62"],
  night: ["#223c78", "#4766a2", "#5876b2", "#3c5992", "#29457f", "#7f98ca", "#a3b7de", "#6480b6", "#93acd9", "#1a2f63"],
  dawn: ["#7f9cc0", "#b9c3dc", "#f0d2c4", "#9fb0d0", "#7690b8", "#e9e4ea", "#fff3e2", "#c6c8dc", "#fff6e6", "#51729c"],
  lit: ["#5a9cbc", "#b4dae4", "#dcf2f4", "#97c6d6", "#6aa9c2", "#f3fbff", "#ffffff", "#cbe2ec", "#ffffff", "#4a87a6"],
};
const parts = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const PARTS = Object.fromEntries(Object.entries(COLORS).map(([name, list]) => [name, list.map(parts)]));
/** The colors on the way from one time of day to another, as the numbers that a picture is made of. */
function mix(from, to, much) {
  return Uint32Array.from([0, ...PARTS[from].map((color, i) => {
    const [r, g, b] = color.map((v, k) => Math.round(v + (PARTS[to][i][k] - v) * much));
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  })]);
}
const LIT = mix("lit", "lit", 0);
/** How many times a second the ice is drawn again. */
const TIMES = 14;

export function makeFrost(place) {
  const { W, H, horizon } = place, deep = H - horizon, dark = paper(W, deep), lit = paper(W, deep), images = [dark, lit].map((p) => p.createImageData(W, deep)), pixels = images.map((image) => new Uint32Array(image.data.buffer));
  const kinds = new Uint8Array(W * deep), marks = new Uint8Array(W * deep), lumps = new Uint8Array(W * deep), ragged = new Float32Array(W * deep), any = same(53);
  let drawnAt = -1, drawnFor = null;

  // What's always the same about it: streaks of snow, cracks, the humps of old ice, and how ragged its edges are.
  for (let i = 0; i < ragged.length; i++) ragged[i] = any() - 0.5;
  for (let i = 0; i < (W * deep) / 34; i++) {
    const y = Math.floor(any() ** 1.2 * deep), x = Math.floor(any() * W), long = 2 + Math.floor(any() * (3 + y / 9)), kind = any() < 0.55 ? STREAK : SHADE;
    for (let k = 0; k < long && x + k < W; k++) marks[y * W + x + k] = kind;
  }
  for (let i = 0; i < (W * deep) / 2600; i++) {
    let x = any() * W, y = any() * deep, a = any() * Math.PI * 2;
    for (let k = 0; k < 14 + any() * 26; k++) {
      if (any() < 0.25) a += (any() - 0.5) * 1.8;
      x += Math.cos(a);
      y += Math.sin(a) * 0.55;
      if (x >= 0 && y >= 0 && x < W && y < deep) marks[Math.floor(y) * W + Math.floor(x)] = CRACK;
    }
  }
  for (let i = 0; i < (W * deep) / 30; i++) {
    const y = Math.floor(any() * (deep - 1)), x = Math.floor(any() * W), long = 2 + Math.floor(any() * 4 + y / 40);
    for (let k = 0; k < long && x + k < W; k++) lumps[y * W + x + k] = BRIGHT, lumps[(y + 1) * W + x + k] = GRAY;
  }

  /** What each pixel is, from how thick the ice is around it. */
  function look({ wide, high, thick }) {
    for (let y = 0; y < deep; y++) {
      const gy = Math.max(0, Math.min(high - 1.001, (y + 0.5) / CELL - 0.5)), j = Math.floor(gy), v = gy - j, up = j * wide, down = Math.min(high - 1, j + 1) * wide;
      for (let x = 0; x < W; x++) {
        const gx = Math.max(0, Math.min(wide - 1.001, (x + 0.5) / CELL - 0.5)), i = Math.floor(gx), u = gx - i, at = y * W + x;
        const deepness = (thick[up + i] * (1 - u) + thick[up + i + 1] * u) * (1 - v) + (thick[down + i] * (1 - u) + thick[down + i + 1] * u) * v, much = deepness + ragged[at] * 0.16;
        let kind = WATER;
        if (much >= 1.25) kind = lumps[at] || WHITE;
        else if (much >= THIN + 0.08) kind = marks[at] || (much < 0.72 ? SHADE : NEW);
        else if (much >= THIN * 0.45 && (x + y) % 2) kind = SLUSH;
        // It's lit along its far edge, and its near one is in the shadow.
        if (y) {
          const above = kinds[at - W];
          if (kind > SLUSH && above <= SLUSH) kind = RIM;
          else if (kind <= SLUSH && above > SLUSH) kinds[at - W] = SIDE;
        }
        kinds[at] = kind;
      }
    }
  }

  /** `t` is how far along the evening is, from 0 to 1, and 1 all night. */
  function move({ ice, clock, dusk }, t, dawn) {
    const now = Math.floor((clock - dusk) * TIMES);
    if (now === drawnAt && ice === drawnFor && !dawn) return;
    drawnAt = now;
    drawnFor = ice;
    look(ice);
    const colors = dawn ? mix("night", "dawn", dawn) : t < 0.5 ? mix("sunset", "twilight", Math.min(1, t / 0.5)) : mix("twilight", "night", Math.min(1, (t - 0.5) / 0.42));
    for (const [which, table] of [colors, LIT].entries()) {
      const to = pixels[which];
      for (let i = 0; i < kinds.length; i++) to[i] = table[kinds[i]];
      [dark, lit][which].putImageData(images[which], 0, 0);
    }
  }

  const draw = (p, isLit) => p.drawImage((isLit ? lit : dark).canvas, 0, horizon);
  return { move, draw };
}

// ===== The sky =====

/** Two curtains that wave slowly. `much` is how dark it is. */
export function drawNorthernLights(g, { W, horizon }, clock, much) {
  if (much <= 0) return;
  for (const [at, tall, slow, colors] of [[0.3, 0.42, 0.11, ["#2f8f86", "#3fc79a", "#7af0b4"]], [0.16, 0.3, 0.17, ["#4a4fa8", "#6d6ad0", "#58c2b0"]]]) for (let x = 0; x < W; x += 2) {
    const wave = Math.sin(x * 0.021 + clock * slow) + Math.sin(x * 0.047 - clock * slow * 1.7) * 0.5, strong = 0.5 + 0.5 * Math.sin(x * 0.035 + clock * slow * 2.3) * Math.sin(x * 0.011 - clock * 0.05);
    const foot = horizon * (at + 0.3) + wave * horizon * 0.09, high = horizon * tall * (0.6 + strong * 0.5);
    colors.forEach((color, i) => {
      g.globalAlpha = much * strong * (0.1 + i * 0.09);
      g.fillStyle = color;
      const top = Math.round(foot - high * (1 - i * 0.32));
      g.fillRect(x, Math.max(0, top), 2, Math.round(foot) - Math.max(0, top));
    });
  }
  g.globalAlpha = 1;
}

/** Only a few flakes. */
export function drawSnow(g, { W, H }, clock) {
  g.fillStyle = "#dfe8ff";
  for (let i = 0; i < Math.round((W * H) / 2400); i++) {
    const speed = 7 + (i % 5) * 2.5, y = (i * 61.7 + clock * speed) % H, x = (((i * 97.3 + clock * (3 + (i % 3)) + Math.sin(clock * 0.8 + i) * 4) % W) + W) % W;
    g.globalAlpha = i % 3 ? 0.4 : 0.75;
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  g.globalAlpha = 1;
}

// ===== On the ice =====

/** The lantern of a boat that's still out of sight, so that there's time to plan a way for it. */
export function drawComing(g, { coming, clock, place }) {
  for (const { x, y, at } of coming) {
    const soon = at - clock;
    if (soon > SEEN || soon < 0) continue;
    const lx = Math.max(3, Math.round(x)), ly = x < 0 ? Math.round(y) - 6 : place.horizon - 1, on = soon < 2 || Math.sin(clock * 5) > -0.4;
    g.fillStyle = "#ffb03d";
    for (const [r, much] of [[5, 0.16], [3, 0.3]]) {
      g.globalAlpha = on ? much : much / 3;
      for (let j = -r; j <= r; j++) {
        const half = Math.floor(Math.sqrt(r * r - j * j));
        g.fillRect(lx - half, ly + j, half * 2 + 1, 1);
      }
    }
    g.globalAlpha = 1;
    g.fillStyle = on ? "#fff7d0" : "#c98f4a";
    g.fillRect(lx - 1, ly - 1, 2, 2);
  }
}

/** Dots along the open water that a boat follows to the dock by itself. */
export function drawWays(g, game) {
  g.fillStyle = "#ffe27a";
  for (const boat of game.boats) {
    if (boat.sunk || boat.docked || boat.towed) continue;
    theWay(game, boat).forEach(({ x, y }, i) => {
      if (i < 3 || (i - Math.floor(game.clock * 5)) % 4) return;
      g.globalAlpha = 0.75;
      g.fillRect(Math.round(x), Math.round(y), 2, 1);
    });
  }
  g.globalAlpha = 1;
}

const FLAKE = ["..x.x..", "x..x..x", ".x.x.x.", "..xxx..", ".x.x.x.", "x..x..x", "..x.x.."];
/** Over a boat that's frozen in: a snowflake, and how long it has left. */
export function drawFrozen(g, { frozen }, x, y, clock) {
  const left = 1 - frozen / CRUSHED;
  g.fillStyle = "#16224c";
  g.fillRect(x - 4, y - 4, 9, 9);
  g.fillRect(x - 8, y + 6, 17, 4);
  g.fillStyle = left < 0.4 && Math.floor(clock * 6) % 2 ? "#ff6b5b" : "#e6f6ff";
  FLAKE.forEach((row, j) => [...row].forEach((dot, i) => dot === "x" && g.fillRect(x - 3 + i, y - 3 + j, 1, 1)));
  g.fillStyle = left < 0.4 ? "#ff6b5b" : "#8fe0ff";
  g.fillRect(x - 7, y + 7, Math.max(1, Math.round(15 * left)), 2);
}

/** The crew of a boat that's lost, on their way to the dock on foot. */
export function drawWalkers(p, { clock }, { x, y, crews, t }, isLit) {
  const many = Math.min(3, crews + 2), walks = t > 1;
  for (let i = 0; i < many; i++) {
    const sx = Math.round(x) - i * 5, sy = Math.round(y) + (i % 2), step = walks && Math.floor(clock * 6 + i) % 2;
    p.fillStyle = isLit ? "#2f3560" : "#141a40";
    p.fillRect(sx, sy - 2, 1, step ? 1 : 2);
    p.fillRect(sx + 2, sy - 2, 1, step ? 2 : 1);
    p.fillStyle = (isLit ? ["#e0604f", "#4a87c6", "#e0a03f"] : ["#8a3f4a", "#34568f", "#8f6a3f"])[i];
    p.fillRect(sx, sy - 5, 3, 3);
    p.fillStyle = isLit ? "#ffd9b8" : "#c9a79c";
    p.fillRect(sx, sy - 8, 3, 3);
    p.fillStyle = isLit ? "#5a3a30" : "#2a2038";
    p.fillRect(sx, sy - 9, 3, 1);
  }
}
