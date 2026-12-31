// Everybody who's out at sea gets an intro, the first time that they turn up (the owner's idea, 31 December 2026: "goofy intros for all of the different types of thing", "kind of as a 'new
// challenger appeared!' sort of vibe"). First the little thing in the game, with a ! over it. Then a close-up that takes it far too seriously. Then a card that says what it does. Then the
// little one again, with its name over it, which stays there for a moment in the night (nametag.js).
// They were all built as models, like the battleship, and there's a picture of each in meet/. Only on the test page so far.
import { meetSounds as sounds } from "./meetsounds.js";
import { cardOf, isStillOut, MEETS, whoIsNew } from "./meetwords.js";
import { isFarOut, sailOf, SAILS } from "./pictures.js";
import { calm } from "./settings.js";
import { hash, shipIntro, twinkle } from "./shipintro.js";
import { sounds as others } from "./sound.js";
import { staged } from "./staged.js";
import { stare } from "./stare.js";

/** How many seconds there are between two of them, at least. */
const APART = 2.5;
const clamp = (v) => Math.max(0, Math.min(1, v));
/** Up and down with the water, in whole pixels. */
const bobs = (t, much = 2, speed = 1.7) => (calm.matches ? 0 : Math.round(Math.sin(t * speed) * much));
/** There isn't room for all of something long beside its card, so the picture goes along it, from one end to where it stays. `across` is where that is on a window that's wide. */
function along({ since, wide }, from, to, across, long = 1.1) {
  const end = wide ? across : to, part = calm.matches ? 1 : clamp(since / long);
  return from + (end - from) * (1 - (1 - part) ** 2);
}

/** A picture in three layers: what's behind it, itself, which can be one of a few (`body`), and the water in front of it. `water` is where that starts, `y` how far down it is, and `rises` whether what's under the water is left out. */
function float(stage, shot, name, { y = 0, water, rises = false, jolt, body = "body" } = {}) {
  const [wide, tall] = [520, 340];
  return stage.put(shot, [`meet/${name}-back`, { name: `meet/${name}-${body}`, y, part: rises ? [0, 0, wide, Math.max(1, Math.min(tall, water + 6 - Math.round(y)))] : undefined }, `meet/${name}-front`], jolt);
}
const layers = (name, body = "body") => ["back", body, "front"].map((part) => `meet/${name}-${part}`);
/** The one that came up has the same sail in its pictures as in the game. */
const sail = (at) => `body${at ? sailOf(at) : 1}`;

/** A dot in the picture, and none next to it. */
const dot = (stage, at, color, x, y, wide, tall) => x >= 0 && x < 519 && y >= 0 && y < 339 && stage.dot(at, color, x, y, wide, tall);
const FOAM = ["#ffffff", "#d3e6fb", "#8fb4e6"];
/** Water that's thrown up from `y`, at each of the places `from`, `since` it happened or every `again` seconds. `way` is which way it goes there: -1 is left, 0 up, and 1 right. */
function spray(stage, at, since, from, { y, high = 90, count = 60, again = 0 }) {
  if (calm.matches) return;
  for (const [n, [x, way, wide = 24]] of from.entries()) for (let i = n * 1000; i < n * 1000 + count; i++) {
    const age = again ? (since + hash(i, 2) * again) % again : since - hash(i, 2) * 0.25, long = 0.35 + hash(i, 1) * 0.55, far = hash(i, 6) ** 1.6;
    if (age < 0 || age > long) continue;
    const up = age * (0.35 + far) * high * 2.4 - age * age * high * 2.2, big = far < 0.4 && age < 0.3 ? 3 : 1 + (i % 2);
    if (up > -3) dot(stage, at, FOAM[i % 3], x + (hash(i, 3) - 0.5) * wide + (way * (0.3 + hash(i, 4)) + (hash(i, 5) - 0.5) * 0.7) * age * high, y - up, big, Math.max(1, big - (i % 2)));
  }
}
/** Bubbles on their way up, rings with a light on them. */
function bubbles(stage, at, { from, to, y, high, count }) {
  for (let i = 0; i < count; i++) {
    const age = (stage.t * (0.35 + 0.3 * hash(i, 5)) + hash(i, 1)) % 1, r = 1 + Math.floor(hash(i, 3) * 4), x = from + (to - from) * hash(i, 2) + Math.sin(stage.t * 3 + i) * 3, up = y - age * high;
    for (let a = 0; a < 12; a++) dot(stage, at, "#8fb4e6", x + Math.cos(a / 1.91) * r, up + Math.sin(a / 1.91) * r);
    dot(stage, at, "#ffffff", x - r * 0.4, up - r * 0.4);
  }
}
/** A star that opens and closes, on something that shines. */
function shine(stage, at, x, y, age) {
  const big = [3, 9, 17, 22, 17, 11, 6, 3][Math.floor(age / 0.06)];
  if (!big || age < 0) return;
  for (const [color, long, wide] of [["#ffe9a8", big, 3], ["#ffffff", big + 5, 1]]) stage.dot(at, color, x - long, y - (wide >> 1), long * 2 + 1, wide), stage.dot(at, color, x - (wide >> 1), y - long, wide, long * 2 + 1);
  for (let i = -Math.floor(big / 2); i <= big / 2; i++) stage.dot(at, "#ffffff", x + i, y + i), stage.dot(at, "#ffffff", x + i, y - i);
}
const NOTE = ["...##", "...#.#", "...#", "...#", ".###", "####", ".##"], HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];
/** Notes and hearts that come out of a mouth at `x` and `y`. */
function sings(stage, at, x, y, { count = 14, far = 170, size = 2 } = {}) {
  for (let i = 0; i < count; i++) {
    const age = calm.matches ? 0.2 + hash(i, 4) * 0.7 : (stage.since * 0.55 + i / count) % 1, way = -Math.PI * (0.04 + 0.92 * hash(i, Math.floor(calm.matches ? 0 : stage.since * 0.55 + i / count))), sx = x + Math.cos(way) * age * far, sy = y + Math.sin(way) * age * far * 0.8 + Math.sin(age * 14 + i) * 5;
    if (!calm.matches && stage.since * 0.55 + i / count < 1 && age > stage.since * 0.55) continue;
    for (const [dx, dy, color] of [[1, 1, "#2a1638"], [0, 0, i % 3 ? ["#ffd257", "#a5f0dc", "#ffc3d6"][i % 3] : "#ff6f91"]]) (i % 3 ? NOTE : HEART).forEach((row, b) => [...row].forEach((one, a) => one === "#" && dot(stage, at, color, sx + a * size + dx, sy + b * size + dy, size, size)));
  }
}
/** A drop that gets heavier, and falls. */
function drips(stage, at, x, y, every, off) {
  const age = calm.matches ? 0.4 : (stage.since + off) % every, falls = Math.max(0, age - every * 0.55), dy = y + Math.min(2, age * 4) + falls * falls * 420;
  for (const [color, a, b, wide, tall] of [["#4f86b8", -1, -1, 3, 4], ["#d8f0ff", 0, -1, 1, 3], ["#ffffff", -1, 0, 1, 1]]) stage.dot(at, color, x + a, dy + b, wide, tall);
}
/** It goes around, and sits down now and then. */
function fly(stage, at, x, y) {
  const t = stage.since, sits = t > 0.75 && t < 1.15, a = calm.matches || sits ? 0 : t * 7, fx = x + Math.sin(a) * 46 + Math.sin(a * 2.7) * 9, fy = y - Math.abs(Math.sin(a * 0.8)) * 40;
  stage.dot(at, "#10131f", fx, fy, 4, 3), stage.dot(at, "#10131f", fx + 1, fy - 1, 2, 5);
  if (sits || Math.floor(t * 30) % 2) stage.dot(at, "#c8d8f0", fx - 2, fy - 2, 3, 1), stage.dot(at, "#c8d8f0", fx + 3, fy - 2, 3, 1);
}
/** A lamp that glares. */
function glow(stage, at, x, y, big, color) {
  for (const [far, dim] of [[1, 0.14], [0.62, 0.2], [0.34, 0.34]]) for (let row = -Math.round(big * far); row <= big * far; row++) {
    const half = Math.round(Math.sqrt(Math.max(0, (big * far) ** 2 - row * row)));
    stage.g.globalAlpha = dim;
    stage.dot(at, color, x - half, y + row, half * 2 + 1);
  }
  stage.g.globalAlpha = 1;
}

/** How each is shown: how much of the game around it, how tall it is there (`speck` far out), then the cuts and how long each is, and what the card has behind it. Each `y` and `x` is what's in the middle. */
const ACTS = {
  boat: {
    look: { across: 58, low: -5, tall: 17, speck: 9 }, names: (at) => [...layers("boat-bow", sail(at)), ...layers("boat", sail(at))],
    cuts: [["bow", 1.9]],
    bow(stage, one) {
      const dips = bobs(stage.since, 5, 2.5), at = float(stage, { x: 252, y: 178, tall: 262, across: 226 }, "boat-bow", { y: dips, body: sail(one), jolt: stage.jolt(stage.since, 4) });
      twinkle(stage, at, [318, 304, 140, 34], 34);
      spray(stage, at, stage.since, [[166, -1], [312, 1, 14]], { y: 308 + dips * 0.4, high: 84, count: 150, again: 1.25 });
      if (stage.since > 0.5) glow(stage, at, 246, 95 + dips, 20 + bobs(stage.since, 2, 9), "#ffe9a8");
    },
    card(stage, one) {
      const at = float(stage, { x: 258, y: 158, tall: 262, across: 232 }, "boat", { y: bobs(stage.since), body: sail(one) });
      twinkle(stage, at, [120, 262, 110, 60], 30);
    },
    hear: { bow: sounds.bow, card: sounds.toot },
  },
  fishing: {
    look: { across: 58, low: -4, tall: 14 }, names: () => ["meet/fish-face", ...layers("fishing")],
    cuts: [["fish", 1.9]],
    fish(stage) {
      const at = stage.put({ x: 300, y: 168, tall: 236, across: 226 }, ["meet/fish-face"], stage.jolt(stage.since, 5));
      fly(stage, at, 304, 108);
    },
    card(stage) {
      const at = float(stage, { x: along(stage, stage.wide ? 263 : 330, 246, 263), y: 158, tall: 262, across: 232 }, "fishing", { y: bobs(stage.since) });
      twinkle(stage, at, [340, 250, 100, 70], 36);
      // What comes out of its funnel.
      if (!calm.matches) for (let i = 0; i < 4; i++) {
        const age = (stage.since * 0.8 + i / 4) % 1, r = 2 + Math.round(age * 7);
        stage.g.globalAlpha = 0.5 * (1 - age);
        for (let row = -r; row <= r; row++) stage.dot(at, "#c8d0e4", 274 - age * 26 - Math.round(Math.sqrt(r * r - row * row)), 104 - age * 44 + row, Math.round(Math.sqrt(r * r - row * row)) * 2 + 1);
        stage.g.globalAlpha = 1;
      }
    },
    hear: { fish: sounds.fish, card: sounds.trawler },
  },
  monster: {
    look: { across: 58, low: -2, tall: 9 }, names: () => ["meet/monster-shut", "meet/monster-eye", ...layers("monster")],
    cuts: [["asleep", 1.15], ["opens", 0.75], ["blinks", 0.12], ["stares", 0.7]],
    eye: (stage, name) => stage.put({ x: 281, y: 168, tall: 236, across: 226 }, [`meet/monster-${name}`], stage.jolt(stage.since, name === "eye" ? 3 : 1)),
    asleep(stage) { bubbles(stage, this.eye(stage, "shut"), { from: 140, to: 430, y: 350, high: 380, count: 26 }); },
    opens(stage) { bubbles(stage, this.eye(stage, "eye"), { from: 140, to: 430, y: 350, high: 380, count: 9 }); },
    blinks(stage) { this.eye(stage, "shut"); },
    stares(stage) { this.eye(stage, "eye"); },
    card(stage) {
      const { since } = stage, up = calm.matches ? 1 : clamp(since / 0.5), y = Math.round(210 * (1 - up) ** 2) + (up < 1 ? 0 : bobs(since - 0.5, 3)), at = float(stage, { x: 268, y: 164, tall: 252, across: 232 }, "monster", { y, water: 268, rises: up < 1, jolt: since > 0.3 ? stage.jolt(since - 0.3, 4) : [0, 0] });
      spray(stage, at, since, [[150, -1, 60], [225, -0.2, 90], [312, 0.2, 90], [390, 1, 60]], { y: 270, high: 210, count: 130 });
      bubbles(stage, at, { from: 90, to: 440, y: 322, high: 26, count: 7 });
    },
    hear: { asleep: sounds.asleep, opens: sounds.opens, blinks: sounds.blinks, card: sounds.monster },
  },
  pirates: {
    look: { across: 62, low: -6, tall: 18 }, names: () => ["meet/captain-grin", "meet/captain", ...layers("pirates")],
    cuts: [["grin", 1.7], ["captain", 1.4]],
    grin(stage) {
      const at = stage.put({ x: 250, y: 158, tall: 236, across: 226 }, ["meet/captain-grin"], stage.jolt(stage.since, 4));
      shine(stage, at, 210, 188, calm.matches ? 0.18 : stage.since - 0.85);
    },
    captain(stage) {
      // He laughs with all of him.
      const shakes = calm.matches || stage.since > 1.05 ? 0 : Math.floor(stage.since * 10.5) % 2;
      stage.put({ x: 262, y: 156, tall: 290, across: 230 }, ["meet/captain"], [0, shakes * 2]);
    },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: along(stage, 345, 222, 242), y: 156, tall: 262, across: 232 }, "pirates", { y });
      glow(stage, at, 101, 152 + y, 17 + bobs(stage.since, 1, 8), "#ff5a48");
      twinkle(stage, at, [360, 262, 100, 66], 36);
    },
    hear: { grin: (long) => sounds.grin(long, calm.matches ? 0.1 : 0.85), captain: sounds.captain, card: sounds.pirates },
  },
  sirens: {
    look: { across: 54, low: -6, tall: 19 }, names: () => ["meet/siren-mouth", "meet/siren-uvula", ...layers("siren")],
    cuts: [["mouth", 2.1]],
    mouth(stage) {
      // It swings from side to side, and all nine pictures of that are in one strip. Two pictures of it, 22 times a second, were too much (the owner's point, 31 December 2026: "less jarring").
      const { since } = stage, swings = calm.matches ? 0.5 : since * 1.3 + Math.max(0, since - 0.6) * 1.2, nth = Math.round(Math.abs(((swings * 2 + 0.5) % 2) - 1) * 8), at = stage.put({ x: 260, y: 176, tall: 236, across: 230 }, ["meet/siren-mouth", { name: "meet/siren-uvula", x: 207, y: 166, part: [nth * 107, 0, 107, 110] }]);
      sings(stage, at, 260, 222, { far: 210 });
    },
    card(stage) {
      const at = float(stage, { x: 256, y: 160, tall: 262, across: 232 }, "siren");
      sings(stage, at, 254, 160, { count: 7, far: 150, size: 1 });
      twinkle(stage, at, [370, 262, 100, 66], 36);
    },
    hear: { mouth: sounds.aria, card: sounds.sirens },
  },
  balloonist: {
    look: { across: 54, low: -3, tall: 15 }, names: () => ["meet/balloonist-face", ...layers("balloonist")],
    cuts: [["goggles", 2.1]],
    goggles(stage) {
      const at = stage.put({ x: 261, y: 166, tall: 250, across: 230 }, ["meet/balloonist-face"], stage.jolt(stage.since, 3));
      drips(stage, at, 263, 247, 1.1, 0.25), drips(stage, at, 206, 303, 1.45, 0.9), drips(stage, at, 307, 303, 1.7, 0.4);
    },
    card(stage) {
      const at = float(stage, { x: along(stage, 330, 190, 214, 1.5), y: 158, tall: 262, across: 232 }, "balloonist", { y: bobs(stage.since) });
      bubbles(stage, at, { from: 104, to: 214, y: 236, high: 20, count: 6 });
      twinkle(stage, at, [70, 246, 100, 70], 30);
    },
    hear: { goggles: sounds.goggles, card: sounds.balloonist },
  },
};

/** How far over them a name goes: just over their heads, and over the ! that a boat in danger has. */
const above = (who, game, at) => (ACTS[who].look.speck && isFarOut(game.place, at.y) ? ACTS[who].look.speck : ACTS[who].look.tall) + (at.warn ? 13 : 2);

/** The scene for closeup.js. `at` is where they are in the game. */
function sceneOf(who, game, at) {
  const act = ACTS[who], up = game && at ? above(who, game, at) : 0;
  return {
    names: act.names(at), card: cardOf(who, game), back: at && { who: at, ...act.look, up, long: 1.4 },
    plan: () => [...(at ? [{ who: at, ...act.look, up: up + 10, long: 1.05, alert: at.warn ? 0 : 0.3 }] : []), ...act.cuts.map(([shot, long]) => ({ shot, long }))],
    paint: (stage, one) => (one.who ? stage.look(one) : act[one.shot ?? "card"](stage, at)),
    hear: (one) => (one.name ? sounds.back() : one.who ? others.spots() : act.hear[one.shot ?? "card"]?.(one.long)),
  };
}
/** The ones that can be seen again on the test page, and what each is called there. */
export const INTROS = [...MEETS.map((who) => [who, cardOf(who).name]), ["ship", "Battleship"], ["kaiju", "Kaiju"]];

/** `closeUp` is what they're shown with (closeup.js), `nameTag` is for the name over them, and `draw` draws a game. Each comes up once, until the page is opened again. */
export function makeMeets(closeUp, nameTag, draw) {
  const met = new Set(), scene = (who, ...where) => ({ ship: shipIntro, kaiju: stare })[who] ?? sceneOf(who, ...where);
  let ended = -Infinity;
  return {
    prepare: () => closeUp.prepare(...INTROS.map(([who]) => scene(who)), ...SAILS.map((_, i) => scene("boat", null, { color: i / SAILS.length }))),
    /** Shows whoever has just turned up, if there's anybody. */
    look(game) {
      if (closeUp.isOpen || performance.now() - ended < APART * 1000) return;
      const one = whoIsNew(game, met);
      if (!one) return;
      const { who, at } = one;
      if (closeUp.show(scene(who, game, at), game, () => ((ended = performance.now()), nameTag.follow(cardOf(who).name, () => isStillOut(game, at) && { x: at.x, y: at.y - above(who, game, at) })))) met.add(who);
    },
    /** Shows one by itself, in a night that nobody plays. Answers whether it could. */
    async show(who, place) {
      const { game = null, at } = staged(who, place) ?? {};
      await closeUp.prepare(scene(who, game, at));
      if (closeUp.isOpen) return true;
      if (game) draw(game);
      return closeUp.show(scene(who, game, at), game, () => {});
    },
  };
}
