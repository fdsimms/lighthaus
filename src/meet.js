// Everybody who's out at sea gets an intro, the first time that they turn up (the owner's idea, 31 December 2026: "goofy intros for all of the different types of thing", "kind of as a 'new
// challenger appeared!' sort of vibe"). They come before a night begins or after it's over, and never in the middle of one (debuts.js). First the little thing in the game, with a ! over it. Then a close-up that takes it far too seriously. Then a card that says what it does. Then the
// little one again, with its name over it, which stays there for a moment in the night (nametag.js).
// They were all built as models, like the battleship, and there's a picture of each in meet/. In the game each comes up once, ever, and it's kept with the log (log.js).
import { along, bobs, breath, bubbles, clamp, float, fly, glow, layers, shine, sings, spray, steam } from "./meetart.js";
import { SEEN } from "./debuts.js";
import { eveOut, LEAVES } from "./eve.js";
import { eyesOf } from "./kaijuart.js";
import { CRAFTS } from "./meetboats.js";
import { PEOPLES } from "./meetpeople.js";
import { meetSounds as sounds } from "./meetsounds.js";
import { cardOf, comesWhen, EXPLAINS, isStillOut, MEETS, whereIs } from "./meetwords.js";
import { isFarOut, sailOf, SAILS } from "./pictures.js";
import { calm } from "./settings.js";
import { shipIntro, twinkle } from "./shipintro.js";
import { sounds as others } from "./sound.js";
import { staged } from "./staged.js";
import { stareIn } from "./stare.js";

/** The one that came up has the same sail in its pictures as in the game. */
const sail = (at) => `body${at ? sailOf(at) : 1}`;

/** Where the strip of her singing goes on her face, and how big each picture in it is. */
const SINGS = { x: 159, y: 114, wide: 208, tall: 226 };
/** The same on her card, where she sings too (the owner's point, 31 December 2026: the notes came out of a closed mouth). First the one for when she takes a breath, then the one for the loud notes. */
const MOUTHS = { x: 229, y: 122, wide: 48, tall: 55 };

/** What moves on the whale's face: her mouth with the squid's arm in it, which she chews on and sucks in until it's shut, and her eye, when she looks at it and when she blinks. Then her eyelids from close up. */
const ARM = { name: "meet/whale-arm", x: 126, y: 217, wide: 248, tall: 107 }, LOOKS = { name: "meet/whale-looks", x: 58, y: 181, wide: 50, tall: 36 }, LIDS = { name: "meet/whale-lids", x: 108, y: 110, wide: 184, tall: 189 };
/** What moves on the puffin: its eyes from close up, and then its eyes, its beak and the fish in it. A fish that falls, and the ones that fly behind it: three with the wings up, level and down, the same going left, and all of that upside down. */
const EYES = { name: "meet/puffin-stares-moves", x: 86, y: 108, wide: 325, tall: 204 }, BEAK = { name: "meet/puffin-drops-moves", x: 180, y: 60, wide: 192, tall: 235 }, FALLS = { name: "meet/puffin-falls", wide: 160, tall: 160 }, FLIES = { name: "meet/puffin-flies", wide: 104, tall: 72 };
/** Where the fish are in its beak, from the one in front to the one at the back. */
const HELD = [[248, 108], [236, 106], [224, 105], [212, 107], [200, 109], [190, 110]];
/** One picture of a strip like that, where it belongs. */
const nth = ({ name, x, y, wide, tall }, i) => ({ name, x, y, part: [i * wide, 0, wide, tall] });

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
      steam(stage, at, 274, 104, { count: 4 });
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
  squid: {
    look: { across: 62, low: 0, tall: 11 }, names: () => ["meet/squid-dark", "meet/squid-red", ...layers("squid")],
    cuts: [["lurks", 1], ["flashes", 1.5], ["closer", 0.9]],
    face: (stage, name, tall = 236) => stage.put(tall < 200 ? { x: 132, y: 158, tall, across: 118 } : { x: 260, y: 160, tall, across: 250 }, [`meet/squid-${name}`], stage.jolt(stage.since, 4)),
    lurks(stage) { bubbles(stage, this.face(stage, "dark"), { from: 90, to: 430, y: 350, high: 380, count: 16 }); },
    // Twice, and never faster: so much red that goes on and off can make somebody ill.
    flashes(stage) { this.face(stage, !calm.matches && stage.since > 0.45 && stage.since < 0.75 ? "dark" : "red"); },
    closer(stage) { this.face(stage, "red", 118); },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: along(stage, 330, 236, 252), y: 176, tall: 262, across: 232 }, "squid", { y });
      glow(stage, at, 209, 193 + y, 30 + bobs(stage.since, 2, 7), "#ffc24a");
      twinkle(stage, at, [360, 262, 110, 66], 30);
    },
    hear: { lurks: sounds.lurks, flashes: sounds.flashes, closer: sounds.closer, card: sounds.squid },
  },
  // An enormous face with a tiny eye in it, and she was having her dinner. She looks at us, then at what's hanging out of her mouth, and then it goes in like spaghetti.
  whale: {
    look: { across: 66, low: -4, tall: 9, speck: 6 }, names: () => ["meet/whale-shut", "meet/whale-lids", "meet/whale-face", "meet/whale-arm", "meet/whale-looks", ...layers("whale")],
    cuts: [["sleeps", 1.1], ["wakes", 0.8], ["hangs", 1.15], ["slurps", 1.4]],
    eye: (stage, lids) => stage.put({ x: 212, y: 178, tall: 236, across: 226 }, ["meet/whale-shut", ...(lids === null ? [] : [nth(LIDS, lids)])], stage.jolt(stage.since, 2)),
    /** `arm` is which of the pictures of her mouth, or null for all of it hanging still, and `looks` the same for her eye. Both are in it on a phone that's upright, too. */
    face: (stage, arm, looks, jolt) => stage.put({ x: stage.wide ? 250 : 181, y: 214, tall: 236, across: 228 }, ["meet/whale-face", ...(arm === null ? [] : [nth(ARM, arm)]), ...(looks === null ? [] : [nth(LOOKS, looks)])], jolt),
    sleeps(stage) { this.eye(stage, null); },
    wakes(stage) { this.eye(stage, stage.since < 0.12 || (stage.since > 0.5 && stage.since < 0.6) ? 0 : 1); },
    hangs(stage) { this.face(stage, !calm.matches && Math.floor(stage.since / 0.3) % 2 ? 0 : null, stage.since > 0.7 ? 0 : null, stage.jolt(stage.since, 3)); },
    slurps(stage) {
      const { since } = stage, goes = since - 0.12, arm = goes < 0 ? null : Math.min(4, 1 + Math.floor(goes / 0.09));
      // She has swallowed it: she looks at us again, as if nothing had happened, and blinks.
      this.face(stage, arm, since < 0.75 ? 0 : since > 1 && since < 1.12 ? 1 : null, stage.jolt(goes - 0.3, 3));
    },
    card(stage) {
      const y = bobs(stage.since), at = float(stage, { x: along(stage, 170, 345, 345), y: 170, tall: 262, across: 232 }, "whale", { y });
      breath(stage, at, 415, 144 + y, calm.matches ? 0.7 : (stage.since + 2.4) % 3.4);
      twinkle(stage, at, [60, 276, 120, 52], 30);
    },
    hear: { sleeps: sounds.snores, wakes: sounds.wakes, hangs: sounds.hangs, slurps: sounds.slurps, card: sounds.whale },
  },
  // Two big eyes that never look the same way, and nothing behind them (the owner, 1 January 2027: "like lovable idiots"). One fish slips out of its beak. It opens its beak to get that one back.
  puffins: {
    look: { across: 74, low: -12, tall: 33 }, names: () => ["meet/puffin-stares", EYES.name, "meet/puffin-drops", BEAK.name, FALLS.name, FLIES.name, ...layers("puffins")],
    cuts: [["stares", 1.9], ["drops", 2.5], ["forgets", 1.5]],
    /** It blinks with one eye, and then it remembers the other one. */
    stares(stage) {
      const { since: t } = stage, now = t > 0.6 && t < 0.74 ? 0 : t > 0.84 && t < 0.98 ? 1 : t > 1.3 ? 2 : null;
      stage.put({ x: 246, y: 176, tall: 262, across: 312 }, ["meet/puffin-stares", ...(now === null ? [] : [nth(EYES, now)])], stage.jolt(t, 2));
    },
    /** `at` is which of the pictures of what moves, or null for the one with all of its fish, and `falling` the fish that have left, each with how long ago. */
    beak: (stage, at, falling, jolt) => stage.put({ x: 262, y: stage.wide ? 150 : 166, tall: 262, across: 252 }, ["meet/puffin-drops", ...(at === null ? [] : [nth(BEAK, at)]), ...falling.map(([i, t]) => ({ name: FALLS.name, x: HELD[i][0] + t * (i * 9 - 20), y: HELD[i][1] + 620 * t * t, part: [(t < 0.1 ? 0 : 1 + (Math.floor(t / 0.11 + i) % 2)) * FALLS.wide, 0, FALLS.wide, FALLS.tall] }))], jolt),
    drops(stage) {
      const { since: t } = stage, opens = 1.75, gone = t - opens;
      const falling = [[0, t - 0.55], ...[1, 2, 3, 4, 5].map((i) => [i, gone - (i - 1) * 0.05])].filter(([i, ago]) => ago < 0.8 && (i ? gone >= 0 : ago >= 0)).map(([i, ago]) => [i, Math.max(0, ago)]);
      this.beak(stage, t < 0.55 ? null : t < 1.15 ? 0 : t < opens ? 1 : 2, falling, t < 0.3 ? stage.jolt(t, 3) : stage.jolt(Math.max(0, gone), gone > 0 ? 2 : 0));
    },
    /** It looks at where they went. Then that's gone too, and it's happy. */
    forgets(stage) {
      const { since: t } = stage, sings = t > 0.6;
      this.beak(stage, !sings ? 2 : calm.matches || Math.floor((t - 0.6) / 0.09) % 2 === 0 ? 3 : 4, [], sings && !calm.matches ? [0, Math.floor((t - 0.6) / 0.09) % 2 ? 2 : 0] : undefined);
    },
    /** There's the first one, on its head. Behind it they go around and around: one the other way, and one upside down. */
    card(stage) {
      const t = calm.matches ? 0.35 : stage.since, flock = [0, 1, 2, 3].map((i) => {
        const back = i === 2, a = (t * 0.75 + 0.5) * (back ? -1 : 1) + (i * Math.PI) / 2, wing = calm.matches ? 1 : [0, 1, 2, 1][Math.floor(t * 9 + i * 1.7) % 4], left = Math.sin(a) < 0 === back;
        return { name: FLIES.name, x: 200 + Math.cos(a) * (stage.wide ? 142 : 108), y: 52 + Math.sin(a) * 44 + (back ? 14 : 0), part: [(wing + (left ? 3 : 0) + (i === 1 ? 6 : 0)) * FLIES.wide, 0, FLIES.wide, FLIES.tall] };
      });
      const at = stage.put({ x: 264, y: stage.wide ? 143 : 156, tall: 262, across: 232 }, ["meet/puffins-back", ...flock, "meet/puffins-body", "meet/puffins-front"]);
      twinkle(stage, at, [70, 262, 80, 60], 34);
    },
    hear: { stares: sounds.stares, drops: sounds.drops, forgets: sounds.forgets, card: sounds.puffins },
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
  // Beautiful, and something's wrong with her. She blinks, and has a cat's eyes after that ("that was good"), and then her mouth goes much too far (the owner's choice, 31 December 2026: "drop dead
  // beautiful but in a weird way", with nothing about her too angular).
  sirens: {
    look: { across: 58, low: -12, tall: 22 }, names: () => ["meet/siren-face", "meet/siren-sings", "meet/siren-mouths", ...layers("siren")],
    cuts: [["looks", 1.25], ["blinks", 0.95], ["sings", 2.5]],
    /** `nth` is which of the pictures of her: 0 is the whole one, and the rest are in a strip, with only the part that changes. */
    face: (stage, nth, y) => stage.put({ x: 259, y, tall: 236, across: 230 }, ["meet/siren-face", ...(nth ? [{ name: "meet/siren-sings", x: SINGS.x, y: SINGS.y, part: [(nth - 1) * SINGS.wide, 0, SINGS.wide, SINGS.tall] }] : [])]),
    looks(stage) {
      const at = this.face(stage, 0, 150);
      shine(stage, at, 143, 69, calm.matches ? 0.18 : stage.since - 0.3), shine(stage, at, 384, 67, calm.matches ? 0.18 : stage.since - 0.62);
    },
    blinks(stage) { this.face(stage, stage.since < 0.06 ? 1 : stage.since < 0.2 ? 2 : 3, 150); },
    sings(stage) {
      // As her song goes (aria): two notes on the way up, and then she holds one.
      const { since } = stage, holds = since - 0.6, nth = calm.matches ? 6 : since < 0.12 ? 3 : since < 0.3 ? 4 : holds < 0 ? 5 : [6, 8, 6, 7][Math.floor(holds / 0.15) % 4], at = this.face(stage, nth, 214);
      if (holds > 0 || calm.matches) sings(stage, at, 258, 270, { far: 230 });
    },
    card(stage) {
      const at = float(stage, { x: 256, y: 160, tall: 262, across: 232 }, "siren"), sung = stage.since % 3.2;
      // One long line with a few louder notes in it, a breath, and again.
      const mouth = calm.matches ? -1 : sung > 2.9 ? 0 : [[0.5, 0.95], [1.3, 1.5], [1.7, 2.5]].some(([from, to]) => sung >= from && sung < to) ? 1 : -1;
      if (mouth >= 0) stage.over(at, { name: "meet/siren-mouths", x: MOUTHS.x, y: MOUTHS.y, part: [mouth * MOUTHS.wide, 0, MOUTHS.wide, MOUTHS.tall] });
      sings(stage, at, 253, 152, { count: 7, far: 170, size: 1, near: 78 });
      twinkle(stage, at, [370, 262, 100, 66], 36);
    },
    hear: { looks: sounds.beauty, blinks: sounds.cat, sings: sounds.aria, card: sounds.sirens },
  },
  ...PEOPLES,
  ...CRAFTS,
};

/** How far over them a name goes: just over their heads, and over the ! that a boat in danger has. A sea monster that's up is taller than its bubbles. */
const above = (who, game, at) => (ACTS[who].look.speck && isFarOut(game.place, at.y) ? ACTS[who].look.speck : at.rise && at.t > at.rise ? 15 : ACTS[who].look.tall) + (at.warn ? 13 : 2);

/** The scene for closeup.js. `at` is where they are in the game. */
function sceneOf(who, game, at) {
  const act = ACTS[who], up = game && at ? above(who, game, at) : 0;
  return {
    names: act.names(at, game), card: cardOf(who, game, at), back: at && { who: at, ...act.look, up, long: 1.4 },
    plan: () => [...(at ? [{ who: at, ...act.look, up: up + 10, long: 1.05, alert: at.warn ? 0 : 0.3 }] : []), ...act.cuts.map(([shot, long]) => ({ shot, long }))],
    paint: (stage, one) => (one.who ? stage.look(one) : act[one.shot ?? "card"](stage, at)),
    hear: (one) => (one.name ? sounds.back() : one.who ? others.spots() : act.hear[one.shot ?? "card"]?.(one.long)),
  };
}
/**
 * The same for somebody who's out there at night while he's asleep (eve.js), from his window going dark to them leaving again, or null when there's no place for them. It begins on the water when it's
 * `tonight` that they come. `heard` is called with what goes on meanwhile. For the kaiju it's how they look at each other (stare.js), and then it goes under.
 */
function eveScene(who, game, { tonight = false, heard }) {
  const kaiju = who === "kaiju", look = kaiju ? { across: 74, low: 3 } : ACTS[who].look, out = eveOut(game, who, { low: look.low, tonight, still: calm.matches });
  if (!out) return null;
  const { night, at, cam, long, alert } = out, up = kaiju ? 30 : above(who, night, who === "monster" ? { ...at, t: at.rise + 1 } : at), first = { who: cam, ...look, up: up + 10, long, alert: kaiju ? Infinity : alert, quiet: true, begins: true };
  const stood = { x: 0, y: 0 }, moves = (dt, leaving) => {
    // The view stays where it was while the kaiju goes under.
    if (kaiju && !leaving) Object.assign(stood, eyesOf(night));
    for (const what of out.moves(dt, leaving)) heard(what, at);
  };
  if (kaiju) {
    const { names, plan, paint, hear } = stareIn(game);
    // The kaiju has just been seen, so it goes on with him.
    return { game: night, moves, names, paint: (stage, one) => paint(stage, one), plan: (still) => [first, ...plan(still).slice(2), { who: stood, ...look, up: 14, long: LEAVES.kaiju, name: "Kaiju", gone: out.isGone }], hear: (one, all) => (one.begins ? undefined : one.name ? sounds.back() : hear(one, all)) };
  }
  const scene = sceneOf(who, night, at), card = cardOf(who, night, at);
  return {
    ...scene, game: night, moves, card: tonight ? card : { ...card, says: [...card.says, comesWhen(who, game.night)] }, back: { who: at, ...look, up, long: LEAVES[who], gone: out.isGone },
    plan: () => [first, ...scene.plan().filter((one) => !one.who)],
    hear: (one) => (one.begins ? undefined : scene.hear(one)),
  };
}
/** The ones that can be seen again on the test page, and what each is called there. */
export const INTROS = [...MEETS.map((who) => [who, cardOf(who).name]), ["ship", "Battleship"], ["kaiju", "Kaiju"]];
/**
 * `closeUp` is what they're shown with (closeup.js), `nameTag` is for the name over them, `draw` draws a game, and `heard` is called with what goes on in the scenes at night (eve.js). `meet` is called with
 * whoever has just had theirs.
 */
export function makeMeets(closeUp, nameTag, draw, { meet = () => {}, heard = () => {} } = {}) {
  const scene = (who, ...where) => ({ ship: shipIntro, kaiju: stareIn(where[0]) })[who] ?? sceneOf(who, ...where);
  /** Which boat comes first isn't known, so it's all the sails there are. */
  const scenes = (who, game) => [scene(who, game), ...(who === "boat" ? SAILS.map((_, i) => scene("boat", null, { color: i / SAILS.length })) : [])];
  const load = (game, ...all) => closeUp.prepare(...all.filter(Boolean).flatMap((who) => scenes(who, game))), isReady = (who, game) => scenes(who, game).every(closeUp.isReady);
  const name = (who, game, at) => nameTag.follow(cardOf(who).name, () => isStillOut(game, at) && { x: at.x, y: at.y - above(who, game, at) });
  /** Tonight's new one, in the game: whoever sailed in while it got dark, or the lightship. The player's other boats aren't out yet. */
  const newOne = (game) => (SEEN.includes(game.debut) ? null : whereIs(game, game.debut));
  return {
    load, isReady,
    prepare: () => load(null, ...INTROS.map(([who]) => who)),
    /** Whether tonight's intro tells what the evening would. */
    explains: (game, id) => !!game.debut && EXPLAINS[id] === game.debut,
    /** Shows tonight's new one, right as it gets dark. Answers whether it could: the pictures may not be here yet. */
    opens(game, after) {
      const { debut: who } = game;
      if (!isReady(who, game)) return false;
      const at = newOne(game), one = SEEN.includes(who) ? eveScene(who, game, { tonight: true, heard }) ?? scene(who, game, null) : scene(who, game, at);
      return closeUp.show(one, one.game ?? game, () => {
        if (at) name(who, game, at);
        after();
      }) && (meet(who), true);
    },
    /** Shows who's out there once the keeper has gone to bed, and comes tomorrow. Answers whether it could. */
    sees(game, who, after) {
      const one = isReady(who, game) && eveScene(who, game, { heard });
      return !!one && closeUp.show(one, one.game, after) && (meet(who), true);
    },
    /** One of the player's own boats is out for the first time, on the night of its intro. */
    named: (game, own) => name(own, game, game.specials.at(-1)),
    /** Shows one by itself, in a night that nobody plays, with what keepers left behind (keepsakes.js). Answers whether it could. */
    async show(who, place, keepsakes = null) {
      const { game = null, at } = staged(who, place) ?? {};
      if (game) game.keepsakes = keepsakes;
      await closeUp.prepare(scene(who, game, at));
      if (closeUp.isOpen) return true;
      if (game) draw(game);
      return closeUp.show(scene(who, game, at), game, () => {});
    },
  };
}
