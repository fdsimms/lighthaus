// Draws what keepers left behind (keepsakes.js), by day and at night, and how the lighthouse is painted. Things on the rock go under what the run left there (traces.js), and the others over
// everything else on the island but the people. What never changes is drawn once and kept.
import { box, mix } from "./brush.js";
import { boarded, sagOf } from "./decay.js";
import { fine, fineBox } from "./fine.js";
import { pace } from "./pace.js";
import { paintOf } from "./paint.js";
import { paper } from "./pictures.js";
import { shore } from "./place.js";
import { calm } from "./settings.js";
import { glow } from "./sky.js";

const NIGHT = "#22265c", LINE = "#24152e";
/** The colors of something as they are at that time: `much` is how much the night takes from them. */
const toneOf = (when) => (color, much = 0.5) => (when === "day" ? color : mix(color, NIGHT, much));
const now = () => (calm.matches ? 0 : pace.time);

const made = new Map();
/** What `draw` puts on a sheet of that size, drawn the first time that `key` is asked for. */
function once(key, wide, tall, draw) {
  if (!made.has(key)) {
    if (made.size > 80) made.clear(); // The window can have many sizes.
    const p = paper(wide, tall);
    draw(p);
    made.set(key, p.canvas);
  }
  return made.get(key);
}
/** `rows` of letters, each a color. */
function put(p, rows, colors, x, y, tint) {
  rows.forEach((row, j) => [...row].forEach((k, i) => colors[k] && box(p, tint(colors[k]), x + i, y + j, 1, 1)));
}
/** One of the pictures in `ART`, with a dark line around it, so that it can be told from what's behind it. `much` is what the night takes from its colors. */
function lined(p, name, when, x, y, { much = 0.5, flip = false } = {}) {
  const [rows, colors] = ART[name], wide = rows[0].length, tall = rows.length, tint = (color) => toneOf(when)(color, much);
  const picture = once(`${name} ${when}`, wide + 2, tall + 2, (to) => {
    const has = (i, j) => colors[rows[j]?.[i]];
    for (let j = -1; j <= tall; j++) for (let i = -1; i <= wide; i++) if (!has(i, j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(i + a, j + b))) box(to, tint(LINE), i + 1, j + 1, 1, 1);
    put(to, rows, colors, 1, 1, tint);
  });
  if (!flip) return p.drawImage(picture, x - 1, y - 1);
  p.save();
  p.translate(x + wide + 1, y - 1);
  p.scale(-1, 1);
  p.drawImage(picture, 0, 0);
  p.restore();
}

// ===== What they look like =====
const HEAD = [
  "....hhhh.....",
  "...hhhHHh....",
  "..fffhHHHh...",
  "..fkfhHHHh...",
  ".fffffHHHHh..",
  "..frfHHHHHh..",
  "...ffHHHHHh..",
  "..fftTHHHHh..",
  ".fffttTTHHhh.",
  "ff.ffttTTHHh.",
  "f...ffttTTHh.",
  "....gttTTTg..",
  "....wggggWb..",
  "....wwsWWWbb.",
  ".....wwsWWWbb",
  "......wwsWWbb",
  ".......bbbbbb",
];
const HEADS = { h: "#ffd257", H: "#c98a2c", f: "#f7cfa8", k: "#2b1c33", r: "#d6604f", t: "#5fc0b0", T: "#2f8086", g: "#ffe49a", w: "#c08a52", W: "#9a6840", s: "#7a4d30", b: "#6a4228" };
const PUFFIN = ["..kkk...", ".kwwwbr.", ".kwkwborr", ".kkwwyor", "..kkkk..", ".kkwwwk.", ".kkwwwk.", "..kwww..", "..O.O..."].map((row) => row.padEnd(9, "."));
const ASLEEP = [".........", ".........", "..kkkk...", ".kkkkkk..", ".kkwwbrk.", ".kkwwwok.", ".kkwwwk..", "..kwww...", "..OO....."];
const PUFFINS = { k: "#2e2b48", w: "#fbf6ea", b: "#5a7fc0", y: "#ffd257", o: "#ff9a3d", r: "#e8503c", O: "#ff8a3d" };
const VANE = [
  "....cc.............",
  "..ccccc....cc...cc.",
  ".cccccccccc..ccc..c",
  "cccccccccDccccc....",
  ".CcccccccCcc..ccc..",
  "..CCCCC...CCcc...c.",
  "....CC.......ccc...",
];
const VANES = { c: "#e0a94a", C: "#a8702e", D: "#2b1c33" };
/** Glass in the cottage's two windows: a fish, and a sun over the sea. */
const GLASS = [["bbbbbbb", "bboobbt", "booootT", "bokoott", "bboobbt", "TTbbbTT", "TTTTTTT"], ["ppppppp", "pprrrpp", "prgggrp", "prgggrp", "TTgggTT", "bbTTTbb", "bbbbbbb"]];
const PANES = { b: "#3f7fd0", o: "#ff8f3d", k: "#2b1c33", t: "#5fc0b0", T: "#37a08f", p: "#c86ab8", r: "#f0604f", g: "#ffd257" };
const LANTERN = ["..k..", ".kkk.", "cllcd", "cllcd", "dlddd", "cllcd", ".kkk.", "..c..", "..c.."];
const LAMPS = [["#e0604f", "#ff9d8a", "#a03a3f"], ["#ffd257", "#fff0b0", "#c98a2c"], ["#5fc0b0", "#b0eadc", "#2f8086"], ["#ff9db4", "#ffd6df", "#c0607f"], ["#f59a45", "#ffcf8f", "#b8602a"]];
const ART = { head: [HEAD, HEADS], puffin: [PUFFIN, PUFFINS], asleep: [ASLEEP, PUFFINS], vane: [VANE, VANES] };

/** The whale that eats squid (cachalotart.js), in paint that has been there for a while: her square head, an eye that's too small for it, white lips, and scars from suckers. */
const WHALE = [
  ".....eeeeeeeeee..........ee......ee.",
  "...eekkkkkkkkkkeee.......ekee..eeke.",
  "..ekkkkkwwwkkkkkkkee......ekkeekke..",
  "..ekkkkwkkkwkkkkkkkkee.....ekkkke...",
  ".ekkwkkwkkkwkkwwkkkkkkee....ekke....",
  ".ekkkwkkwwwkkwkkwkkkkkkkee..ekkd....",
  ".ekkkkwkkkkkkwkkwkdkkkkkkkeeekkd....",
  ".ekkkkkwkkkkkkwwkkkdkkdkkkkkkkd.....",
  ".kkkkkkkkkkkkkkkkbykkdkkkdkkkkd.....",
  "..kkwwwwwwwwwwwkkbbkkkdkkkdkkdd.....",
  "...wwwwwwwwwwwwwkkkkkdkkkkkddd......",
  "....DDDDDDDDDDDDkkkkkkkdkkkdd.......",
  ".....jjjjjjjjjjjkdddddddddd.........",
  "......ddddddddddd...................",
];
const PAINTS = { e: "#e2eafb", k: "#7c8cc2", d: "#4c5992", D: "#2c3160", j: "#a4b0d8", w: "#fffdf4", y: "#ffffff", b: "#1d1630" };
/** Her breath goes forward, and that's how somebody can tell what kind of whale she is. */
const PUFF = ["..w.w..", ".w.w.w.", "..www.w", "...ww..", "....ww.", ".....w."];
function paintWhale(p, x0, y0, tint) {
  WHALE.forEach((row, y) => [...row].forEach((letter, x) => {
    // The rock shows through her skin here and there, but never on her head.
    if (letter !== "." && !(x > 19 && "kd".includes(letter) && (x * 7 + y * 13 + ((x * y) % 5)) % 31 === 0)) box(p, tint(PAINTS[letter]), x0 + x, y0 + y, 1, 1);
  }));
  put(p, PUFF, PAINTS, x0, y0 - PUFF.length, tint);
  // The water that she lies in.
  for (let x = 1; x < 33; x++) if (x % 8 < 6) box(p, tint(x % 8 < 3 ? PAINTS.w : PAINTS.e), x0 + x, y0 + 14 + (x % 8 > 1 && x % 8 < 5 ? 1 : 0), 1, 1);
}

/** Where the lanterns hang: from the balcony to the cottage's chimney. */
function lanternsOn({ tower, lamp, cottage, top }, t) {
  const a = { x: tower + 14, y: lamp + 9 }, b = { x: cottage + 5, y: top - 27 }, long = b.x - a.x, many = long > 20 ? 5 : 4;
  const on = (k) => ({ x: a.x + long * k, y: a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * 5 });
  // A little to each side in the wind.
  return { a, b, on, each: Array.from({ length: many }, (_, i) => { const { x, y } = on((i + 0.75) / (many + 0.5)); return { x: fine(Math.round(x) + Math.sin(t * 1.7 + i * 1.3) * 0.8), y: Math.round(y), nth: i }; }) };
}
/** A low wall, on a phone held sideways, and a short one on a small phone held upright. */
/** The stovepipe is on the side of the window that's away from the chalk marks, when there isn't much room. */
const pipeOf = (o, x) => (o.wide && !isLow(o) ? x - 10 : x + 9);
const isLow = ({ dock, top }) => dock.y - top < 40, isShort = ({ wide, dock, top }) => !wide && dock.y - top < 55;

/**
 * Where each of them is, and how it's drawn: `at` is its middle, `draw(p, place, look)` puts it there, and `lights(g, place, much, look)` is what it does in the dark. `look` is `{ when, tint, t, way,
 * paint, pattern }`: the time of day and its colors, the clock, the wind, and the lighthouse's colors and how they're painted on.
 */
const THINGS = {
  lanterns: {
    at: (o) => { const { a, b } = lanternsOn(o, 0); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 6 }; },
    draw(p, o, { when, tint, t }) {
      const { on, each } = lanternsOn(o, t);
      for (let i = 0; i <= 60; i++) { const { x, y } = on(i / 60); box(p, tint("#4a3a5e", 0.3), x, y, 1, 1); }
      for (const { x, y, nth } of each) {
        const [c, l, d] = LAMPS[nth], of = { c, l, d, k: "#3a2430" };
        // The paper keeps its color at night, because there's a light in it.
        p.drawImage(once(`lantern ${nth} ${when}`, 5, 9, (to) => put(to, LANTERN, of, 0, 0, (color) => (color === of.k ? tint(color) : color))), x - 2, y + 1);
      }
    },
    lights(g, o, much, { t }) {
      for (const { x, y, nth } of lanternsOn(o, t).each) fineBox(g, "#fff3c4", x - 1, y + 3, 2, 3), glow(g, Math.round(x), y + 5, 9, LAMPS[nth][0], 0.42 * much);
    },
  },
  figurehead: {
    // On the wall between the two windows, and below the tip of the tentacle. The top of the ladder has to stay clear.
    at: ({ tower, top, lamp }) => { const y = lamp + Math.round(Math.min(36, (top - lamp) * 0.64)); return { x: tower - 15, y }; },
    draw(p, o, { when, tint }) {
      const { y } = THINGS.figurehead.at(o), wall = o.tower - Math.round(6 + ((y - o.lamp) * 5) / 68), left = wall - 11;
      // An iron bracket under her holds her up.
      const iron = tint("#4a4066"), lit = tint("#7a7094");
      for (let i = 0; i < 6; i++) box(p, tint(LINE), wall - 5 + i, y + 9 + i, 2, 2);
      for (let i = 0; i < 6; i++) box(p, i % 2 ? iron : lit, wall - 5 + i, y + 9 + i, 1, 1);
      lined(p, "head", when, left, y - 9);
      box(p, iron, wall, y + 3, 2, 12), box(p, lit, wall, y + 3, 1, 12), box(p, tint(LINE), wall, y + 5, 1, 1), box(p, tint(LINE), wall, y + 12, 1, 1);
    },
  },
  whale: {
    side: 5, // so that her head is in the picture of it
    at: (o) => (isLow(o) ? { x: o.cottage + 19, y: o.top + 15 } : isShort(o) ? { x: o.topX + 21, y: o.top + 29 } : { x: o.wide ? o.cottage - 24 : o.topX + 31, y: o.top + (o.wide ? 23 : 43) }),
    draw(p, o, { when, tint }) {
      const { x, y } = THINGS.whale.at(o);
      p.drawImage(once(`whale ${when}`, 40, 24, (to) => paintWhale(to, 1, 7, (color) => tint(mix(color, "#6a5a78", 0.12), 0.52))), x - 19, y - 12);
    },
  },
  room: {
    // Under the cottage, like a cellar. On a low wall it's between the marks and the whale.
    at: (o) => (isLow(o) ? { x: o.topX + 64, y: o.top + 13 } : { x: o.cottage + 12, y: o.top + (isShort(o) ? 13 : o.wide ? 17 : 19) }),
    draw(p, o, { when, tint, t }) {
      const { x, y } = THINGS.room.at(o), night = when === "night", dark = tint(LINE), left = x - 5, up = y - 5;
      // The stovepipe comes out of the rock beside the window.
      const px = pipeOf(o, x);
      box(p, dark, px - 2, up - 8, 5, 1), box(p, dark, px - 1, up - 7, 4, 11), box(p, tint("#8f86a6"), px, up - 7, 1, 10), box(p, tint("#5b5272"), px + 1, up - 7, 1, 10), box(p, tint("#b9b0c8"), px - 1, up - 7, 4, 1);
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.2 + i / 4) % 1;
        p.globalAlpha = (1 - k) * 0.7;
        fineBox(p, tint("#efe6f2", 0.35), px + Math.sin(k * 5 + i) * 1.4 + k * 2, up - 10 - k * (isLow(o) ? 5 : 9), 1 + k * 2, 1 + k * 2);
      }
      p.globalAlpha = 1;
      // The window, as in the cottage: a pale frame, four panes, and curtains.
      box(p, dark, left - 1, up - 1, 13, 12), box(p, tint("#ffeccb", 0.3), left, up, 11, 10);
      box(p, night ? "#ffd257" : "#7fc4e0", left + 1, up + 1, 9, 8);
      if (night) box(p, "#fff0b0", left + 3, up + 3, 5, 4); else box(p, "#d8f1f8", left + 2, up + 1, 3, 2), box(p, "#5fa6cc", left + 1, up + 7, 9, 2);
      for (let j = 0; j < 7; j++) { const wide = j < 2 ? 3 : j < 5 ? 2 : 1; box(p, tint("#e0604f", 0.12), left + 1, up + 1 + j, wide, 1), box(p, tint("#b8443f", 0.12), left + 10 - wide, up + 1 + j, wide, 1); }
      box(p, tint("#ffeccb", 0.3), left + 5, up, 1, 10), box(p, tint("#ffeccb", 0.3), left + 1, up + 5, 9, 1);
      // Its own small roof, with the cottage's tiles.
      for (let j = 0; j < 4; j++) {
        const half = 4 + j;
        box(p, dark, x - half - 1, up - 5 + j, half * 2 + 3, 1);
        for (let k = -half; k <= half; k++) box(p, tint((k + j) % 3 ? (k < 0 ? "#a878a4" : "#7c5088") : k < 0 ? "#8f628f" : "#644074"), x + k, up - 5 + j, 1, 1);
      }
      box(p, dark, x - 4, up - 6, 9, 1), box(p, dark, x - 8, up - 1, 17, 1);
      // The flower box.
      box(p, dark, left - 2, up + 11, 15, 4), box(p, tint("#a5683f"), left - 1, up + 11, 13, 3), box(p, tint("#c98a55"), left - 1, up + 11, 13, 1), box(p, tint("#7c4a30"), left + 7, up + 12, 5, 2);
      for (let i = 0; i < 6; i++) box(p, tint(i % 2 ? "#4a9a4c" : "#6fb85c", 0.3), left - 1 + i * 2, up + 9 + (i % 2), 2, 2 - (i % 2));
      for (const [dx, dy, c] of [[-1, 9, "#ff8fb0"], [2, 8, "#ffd257"], [5, 9, "#ff8fb0"], [8, 8, "#f4efff"], [11, 9, "#ffd257"]]) box(p, tint(c, 0.25), left + dx, up + dy, 1, 1);
    },
    lights(g, o, much) {
      const { x, y } = THINGS.room.at(o);
      glow(g, x, y, 14, "#ff9d3d", 0.4 * much);
    },
  },
  puffins: {
    at: ({ tower, lamp }) => ({ x: tower + 16, y: lamp + 1 }),
    draw(p, { tower, lamp }, { when, tint, t }) {
      // There's room for one on the balcony, and a perch for the other one.
      const plank = lamp + 6;
      // A brace holds it up, from an iron plate on the lighthouse's wall, under the balcony.
      const foot = lamp + 21, brace = (i) => foot - Math.round((i * 13) / 14);
      for (let i = 0; i <= 14; i++) box(p, tint(LINE), tower + 7 + i, brace(i) - 1, 2, 4);
      for (let i = 0; i <= 14; i++) box(p, tint("#c98a55"), tower + 7 + i, brace(i), 1, 1), box(p, tint("#8a5a3c"), tower + 7 + i, brace(i) + 1, 1, 1);
      box(p, tint(LINE), tower + 4, foot - 3, 4, 8), box(p, tint("#6b5a86"), tower + 5, foot - 2, 2, 6), box(p, tint("#b7a8d4"), tower + 5, foot - 1, 1, 1), box(p, tint("#b7a8d4"), tower + 5, foot + 2, 1, 1);
      box(p, tint(LINE), tower + 14, plank - 1, 13, 4), box(p, tint("#c98a55"), tower + 14, plank, 12, 1), box(p, tint("#8a5a3c"), tower + 14, plank + 1, 12, 1);
      for (const [i, x] of [6, 17].entries()) {
        // One of them looks around now and then, and the other one hops. They sleep at night.
        const turned = i === 0 && Math.floor(t / 2.6) % 3 === 1, hop = i === 1 && t % 6.5 > 6.26 ? 1 : 0;
        lined(p, when === "night" ? "asleep" : "puffin", when, tower + x, lamp - 3 - hop, { much: 0.16, flip: turned });
      }
    },
  },
  vane: {
    at: ({ cottage, top }) => ({ x: cottage + 14, y: top - 46 }),
    draw(p, { cottage, top }, { when, tint, t, way, sinks }) {
      // It goes down with the roof when that sags.
      const x = cottage + 14, y = top - 36 + sinks;
      box(p, tint("#3a2c4e", 0.3), x, y - 10, 1, 11), box(p, tint("#8a78a8", 0.3), x - 3, y - 2, 7, 1), box(p, tint("#ffd257"), x, y - 3, 1, 1);
      lined(p, "vane", when, fine(x - 9 + Math.sin(t * 1.3) * 0.7), y - 13, { much: 0.28, flip: way < 0 });
    },
  },
  model: {
    up: 9, // how far over its foot the middle of its picture is
    // On a rock at the edge of the water. On an upright phone the oil is right below there at night.
    at: (o) => { const y = o.dock.y + (o.wide ? 26 : 20); return { x: Math.round(shore(o, y)) + 11, y }; },
    draw(p, o, { when, tint, paint, pattern }) {
      const { x, y: foot } = THINGS.model.at(o), [a, b, c] = paint, whites = when === "day" ? ["#fffaf0", "#eee5d6", "#c2b8c8"] : ["#f6efdc", "#ddd3bd", "#a99fae"];
      const dark = tint(LINE), y0 = foot - 14;
      // Its shadow on the sand, the rock and what grows on it.
      p.globalAlpha = 0.3;
      box(p, "#3a2038", x - 6, foot + 1, 17, 2);
      p.globalAlpha = 1;
      for (const [y, l, r] of [[-3, -5, 5], [-2, -7, 6], [-1, -8, 7], [0, -8, 8], [1, -7, 8]]) {
        box(p, tint("#6d6285"), x + l, foot + y, r - l + 1, 1), box(p, tint(y < -1 ? "#b5a8c4" : "#978aab"), x + l, foot + y, Math.round((r - l) * 0.45), 1), box(p, tint("#4c4266"), x + r - 2, foot + y, 3, 1);
      }
      for (const [dx, y, w, col] of [[-7, 1, 4, "#4f9a56"], [-8, 0, 2, "#6fb85c"], [3, 1, 3, "#3f7d50"], [-2, -1, 1, "#4c4266"], [-1, 0, 1, "#4c4266"], [5, -2, 1, "#f2e8dc"], [6, -1, 1, "#f2e8dc"]]) box(p, tint(col), x + dx, foot + y, w, 1);
      for (let y = 0; y < 12; y++) {
        const half = y > 5 ? 3 : 2;
        for (let k = -half; k <= half; k++) {
          const on = pattern === "bands" || pattern === "tentacle" ? Math.floor(y / 3) % 2 : painted(pattern, k * 2.4, y * 3.4, half * 2.4);
          box(p, (on ? [a, b, c] : whites)[k < -half / 3 ? 0 : k < half / 2 ? 1 : 2], x + k, y0 + y, 1, 1);
        }
        box(p, dark, x - half - 1, y0 + y, 1, 1), box(p, dark, x + half + 1, y0 + y, 1, 1);
      }
      box(p, tint("#3a2430"), x, y0 + 9, 1, 3);
      box(p, tint("#4d3d66"), x - 4, y0 - 1, 9, 1);
      box(p, when === "day" ? "#a8d8e6" : "#ffd257", x - 1, y0 - 4, 3, 3), box(p, tint("#4d3d66"), x - 2, y0 - 4, 1, 3), box(p, tint("#4d3d66"), x + 2, y0 - 4, 1, 3);
      box(p, b, x - 2, y0 - 5, 5, 1), box(p, b, x - 1, y0 - 6, 3, 1), box(p, a, x, y0 - 7, 1, 1);
    },
    lights(g, o, much, { t }) {
      const { x, y } = THINGS.model.at(o), on = 0.55 + 0.45 * Math.sin(t * 1.6 + 1.6);
      box(g, "#fff3c4", x - 1, y - 18, 3, 3), glow(g, x, y - 17, 10, "#ffb84d", 0.55 * much * on);
    },
  },
  glass: {
    at: ({ cottage, top }) => ({ x: cottage + 13, y: top - 13 }),
    draw(p, { cottage, top }, { when }) {
      for (const [i, x] of [4, 20].entries()) {
        put(p, GLASS[i], PANES, cottage + x, top - 16, when === "night" ? (c) => mix(c, "#ffd98a", 0.12) : (c) => mix(c, "#bfe4ee", 0.12));
        for (const [a, b] of [[3, 0], [0, 4], [6, 2]]) box(p, "rgba(43,28,51,.45)", cottage + x + a, top - 16 + b, 1, a === 3 ? 7 : 1);
      }
    },
    lights(g, { cottage, top }, much) {
      for (const [i, x] of [4, 20].entries()) {
        g.globalAlpha = much;
        put(g, GLASS[i], PANES, cottage + x, top - 16, (c) => mix(c, "#fff0b0", 0.22));
        g.globalAlpha = 1;
        glow(g, cottage + x + 3, top - 12, 14, i ? "#ff7a8a" : "#5fa8ff", 0.4 * much);
      }
    },
  },
};

const ON_WALL = ["whale", "room"], ON_LAND = ["glass", "vane", "model", "figurehead", "puffins", "lanterns"], NOTHING = { things: [], pattern: "bands" };
/** How long something new takes to drop into place, in seconds. */
const DROPS = 0.45;
const has = ({ keepsakes, broken }, id) => !!keepsakes?.things.includes(id) && !(id === "glass" && boarded(broken).cottage);
const lookOf = ({ keepsakes, broken = [] }, when, paint) => ({ sinks: sagOf(broken), when, tint: toneOf(when), t: now(), way: pace.way, paint: paintOf(paint, when), pattern: (keepsakes ?? NOTHING).pattern });

/** What's on the rock itself, which goes under what the run left there. */
export const drawOnWall = (p, place, game, when, paint) => drawAll(p, place, game, when, paint, ON_WALL);
export const drawKeepsakes = (p, place, game, when, paint) => drawAll(p, place, game, when, paint, ON_LAND);
function drawAll(p, place, game, when, paint, ids) {
  const { fell } = game.keepsakes ?? NOTHING, look = lookOf(game, when, paint);
  for (const id of ids) if (has(game, id)) {
    // Something new drops into place. What's on the rock is just there.
    const since = fell?.id === id && !calm.matches && ids === ON_LAND ? pace.time - fell.at : DROPS;
    p.save();
    if (since < DROPS) p.translate(0, -Math.round((1 - since / DROPS) ** 2 * 26));
    THINGS[id].draw(p, place, look);
    p.restore();
  }
}
/** What lights up when it's dark. `much` is how dark. */
export function lightKeepsakes(g, place, game, when, much, paint) {
  if (much > 0 && game.keepsakes) for (const id of [...ON_WALL, ...ON_LAND]) if (has(game, id)) THINGS[id].lights?.(g, place, much, lookOf(game, when, paint));
}
/** Where the chalk marks on the rock (traces.js) have to stop, so that they aren't on the window. */
export function marksUntil(game, place) {
  if (!has(game, "room")) return Infinity;
  const { x } = THINGS.room.at(place);
  return Math.min(x - 8, pipeOf(place, x) - 2);
}
/** Where one is, for what flies up when it's left there. */
export const keepsakeAt = (id, place) => THINGS[id]?.at(place) ?? { x: place.tower, y: place.top - 30 };

// ===== How the lighthouse is painted =====
/** Whether it has its color `x` from the middle and `y` down from the balcony. It's round, so what goes around it gets narrower at the sides. */
export function painted(pattern, x, y, half) {
  const side = Math.asin(Math.max(-1, Math.min(1, x / (half + 0.6)))) / (Math.PI / 2);
  if (pattern === "spiral") return Math.floor((y + side * 9 + 180) / 9) % 2;
  if (pattern === "diamonds") return Math.abs(x) / half + Math.abs(((y + 2) % 22) - 11) / 11 < 0.99 ? 1 : 0;
  if (pattern === "checks") return (Math.floor(y / 9) + Math.floor((side + 1) * 1.5 - 0.001)) % 2;
  return pattern === "tentacle" ? 0 : Math.floor(y / 14) % 2;
}
/** Discs along a path, drawn as one round arm with an outline: light from above on the left, and suckers along its lower edge. `path` is from the thick end to the tip. */
function drawArm(p, path, [light, usual, dark], tint) {
  const cells = new Map(), key = (x, y) => x + "," + y;
  path.forEach(({ x, y, r }, i) => {
    for (let j = Math.floor(y - r - 1); j <= y + r + 1; j++) for (let k = Math.floor(x - r - 1); k <= x + r + 1; k++) {
      const d = Math.hypot(k - x, j - y) / (r + 0.35), was = cells.get(key(k, j));
      if (Math.hypot(k - x, j - y) <= r + 1.2 && (!was || d < was.d)) cells.set(key(k, j), { d, k, j, i, side: ((j - y) * 0.86 + (k - x) * 0.3) / Math.max(1, r) });
    }
  });
  for (const { d, k, j, side } of cells.values()) if (d <= 1) box(p, tint(side < -0.3 ? light : side < 0.35 ? usual : dark), k, j, 1, 1); else box(p, tint(LINE, 0.3), k, j, 1, 1);
  // The suckers: round, pale and getting smaller, with a dark middle on the big ones.
  let gone = 0;
  path.forEach(({ x, y, r, front }, i) => {
    const was = path[i - 1] ?? { x, y }, step = Math.hypot(x - was.x, y - was.y);
    gone += step;
    if (r < 1.5 || !front || gone < Math.max(2.6, r * 1.25)) return;
    gone = 0;
    // Below the middle, square to where the arm goes.
    const dx = x - was.x, dy = y - was.y, long = step || 1, nx = -dy / long, ny = dx / long, sign = ny < 0 ? -1 : 1, cx = Math.round(x + nx * sign * r * 0.42), cy = Math.round(y + ny * sign * r * 0.42), rim = tint("#ffeedd", 0.2);
    if (r >= 3.4) box(p, rim, cx - 1, cy - 1, 3, 3), box(p, tint(dark), cx, cy, 1, 1); else if (r >= 2.2) box(p, rim, cx, cy, 2, 2); else box(p, rim, cx, cy, 1, 1);
  });
}
/** It comes out of the ground beside the tower, goes around it, between the windows, and ends in a curl. */
export function drawTentacle(p, { tower, lamp, top }, when, paint) {
  const tone = toneOf(when), tint = (color, much = 0.12) => tone(color, much), foot = lamp + 14, tall = top - foot, edge = (y) => 6 + ((y - foot) * 5) / 68;
  const parts = [], arc = (from, to, r1, r2) => {
    const out = [];
    for (let i = 0; i <= 60; i++) { const k = i / 60, turn = (k - 0.5) * Math.PI, y = from + (to - from) * k; out.push({ x: tower + Math.sin(turn) * (edge(y) + 0.8), y, r: r1 + (r2 - r1) * k, front: Math.abs(turn) < 1.3 }); }
    return out;
  };
  // Where it goes behind the tower it isn't drawn, so every part that can be seen is a path of its own.
  const rise = Math.min(11, tall * 0.17), low = tall > 58 ? lamp + 50 : tall > 46 ? lamp + 47 : null, high = lamp + (tall > 46 ? 25 : 24);
  const root = [], rx = tower + edge(top) + 4;
  for (let i = 0; i <= 24; i++) { const k = i / 24; root.push({ x: rx + 0.6 - Math.sin(k * 1.5) * 5, y: top - 1 - k * 9, r: 4.2 - k * 0.5, front: false }); }
  parts.push({ path: root, behind: true });
  if (low) parts.push({ path: arc(low + rise / 2, low - rise / 2, 4, 3.4) });
  parts.push({ path: arc(high + rise / 2, high - rise / 2, low ? 3 : 3.4, 2.4) });
  // The tip: out from behind on the left, and curled up.
  const tip = [], cx = tower - 12, cy = lamp + 19;
  for (let i = 0; i <= 12; i++) tip.push({ x: tower - 6 - i * 0.42, y: lamp + 16.5 - Math.sin((i / 12) * Math.PI) * 0.6, r: 2 - i * 0.02, front: false });
  for (let i = 0; i <= 44; i++) { const k = i / 44, turn = -Math.PI / 2 - k * 5.6, far = 4.6 - k * 3; tip.push({ x: cx + 0.6 + Math.cos(turn) * far, y: cy + 1.8 + Math.sin(turn) * far, r: 1.9 - k * 1.1, front: k < 0.55 }); }
  parts.push({ path: tip, behind: true });
  const cover = (path) => { p.save(); p.beginPath(); p.rect(-999, -999, 3000, 3000); for (let y = Math.floor(lamp + 14); y < top; y++) p.rect(tower + Math.round(edge(y)) + 1, y, -(Math.round(edge(y)) * 2 + 1), 1); p.clip("evenodd"); p.beginPath(), p.rect(-999, -999, 3000, 999 + top), p.clip(); drawArm(p, path, paint, tint); p.restore(); };
  for (const { path, behind } of parts) if (behind) cover(path); else drawArm(p, path, paint, tint);
  // Loose earth where it comes up.
  for (const [dx, dy, w, c] of [[-5, 0, 11, "#6a4632"], [-4, -1, 3, "#8a5f42"], [1, -1, 4, "#7a5038"], [-6, 0, 2, "#8a5f42"], [5, 0, 2, "#4f3326"]]) box(p, tint(c, 0.4), rx + dx, top + dy - 1, w, 1);
}

// ===== Pictures for the buttons =====
const SKY = "#8ecbe6", FAR = "#a9dcee";
/** One of them, as it is by day. The first of the others is the island (daylight.js), for what's behind a thing. */
export function keepsakePicture(id, { isle, art }, paint, wide = 28, tall = 22) {
  const p = paper(wide, tall), look = { ...lookOf({}, "day", paint), t: 0, way: 1 };
  box(p, SKY, 0, 0, wide, tall);
  box(p, FAR, 0, tall - 9, wide, 9);
  if (THINGS[id]) {
    const { x, y } = THINGS[id].at(isle);
    p.translate(-Math.round(x - (THINGS[id].side ?? 0) - wide / 2), -Math.round(y - (THINGS[id].up ?? 0) - tall / 2));
    p.drawImage(art.land, 0, 0);
    THINGS[id].draw(p, isle, look);
    return p.canvas;
  }
  const mid = wide / 2, whites = ["#fffaf0", "#eee5d6", "#c2b8c8"];
  for (let y = 0; y < tall; y++) {
    const half = 9 + y * 0.09, from = Math.round(mid - half), to = Math.round(mid + half);
    for (let x = from; x <= to; x++) {
      const t = (x - mid) / half;
      box(p, (painted(id, (x - mid) * 0.92, y + 26, half * 0.92) ? look.paint : whites)[t < -0.25 ? 0 : t < 0.45 ? 1 : 2], x, y, 1, 1);
    }
    box(p, LINE, from - 1, y, 1, 1);
    box(p, LINE, to + 1, y, 1, 1);
  }
  if (id === "tentacle") p.translate(mid - 40, -39), drawTentacle(p, { tower: 40, lamp: 0, top: 120 }, "day", look.paint);
  return p.canvas;
}
