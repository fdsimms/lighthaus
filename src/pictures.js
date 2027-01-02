// Every picture that doesn't change with the size of the window, drawn as letters: each one is a color.

import { COATS, coatOf } from "./coats.js";
import { mix } from "./brush.js";
import { inKnitHat } from "./knithat.js";

export function paper(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  return canvas.getContext("2d");
}

/** `dim` is how far into the dark it is, from 0 to 1. Lamps, windows and eyes (l and y) glow all the same. `round` is how it gets its shape (`rounded`). */
export function sprite(rows, colors, dim = 0, round = rounded) {
  const p = paper(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((k, x) => {
    if (!colors[k]) return;
    const color = k === "l" || k === "y" ? colors[k] : round(colors[k], rows, x, y);
    p.fillStyle = dim && k !== "l" && k !== "y" ? mix(color, "#0d1a44", dim) : color;
    p.fillRect(x, y, 1, 1);
  }));
  return p.canvas;
}
const flat = (color) => color;
/** Brighter along the left and the top, where the light comes from, and darker along the right and underneath, as everything on the island is. */
function rounded(color, rows, x, y) {
  const has = (dx, dy) => (rows[y + dy]?.[x + dx] ?? ".") !== ".", left = has(-1, 0), right = has(1, 0);
  // Hair and boots stay dark.
  const shine = [1, 3, 5].reduce((sum, i) => sum + parseInt(color.slice(i, i + 2), 16), 0) < 190 ? 0.1 : 0.24;
  if (!left && right) return mix(color, "#fff4dc", shine);
  if (!right && left) return mix(color, "#2b1440", 0.24);
  return !has(0, 1) && has(0, -1) ? mix(color, "#2b1440", 0.2) : !has(0, -1) && has(0, 1) ? mix(color, "#fff4dc", shine * 0.75) : color;
}
/** Where its lamp hangs, and what color that is. */
function lampOf(rows, colors) {
  const y = rows.findIndex((row) => row.includes("l"));
  return y < 0 ? null : { x: rows[y].indexOf("l"), y, color: colors.l };
}
const both = (rows, colors, dim) => ({ lit: sprite(rows, colors), dark: sprite(rows, colors, dim), lamp: lampOf(rows, colors) });

// ===== Boats =====
const HULL = { h: "#c98a55", H: "#7a4630", m: "#3a2430", l: "#ffd257", k: "#3a2430", w: "#e9dfc8", r: "#e0604f", y: "#ffd257", j: "#5a3240", t: "#d2a56b", b: "#a56c46", v: "#bfb09c", d: "#a83a44", o: "#e8935a" };
// The two sides of the sail. The seams in it are a bit darker.
export const SAILS = [["#f6efdc", "#cfc3a8"], ["#e0604f", "#a83a44"], ["#5fc0b0", "#2f8086"], ["#f2b84b", "#bd7f2f"], ["#e79ab8", "#ab5f8c"]];
const NEAR = [
  "........mrr......",
  ".......smr.......",
  "......ssmc.......",
  ".....sssmcc......",
  ".....SSSmCCC.....",
  "....ssssmcccc....",
  "....ssssmccccc...",
  "...SSSSSmCCCCCC..",
  "...sssssmccccccc.",
  ".l.bbbbbmbbbbbbb.",
  ".l......m..tt.t..",
  "hhhhhhhhhhhhhhhhh",
  ".hHHHHjHHHHjHHHh.",
  "..jHHHHHHHHHHHj..",
  "...jjjjjjjjjjj...",
];
const FAR = [
  ".....mr....",
  "....smc....",
  "...ssmcc...",
  "...SSmCCC..",
  "..sssmcccc.",
  ".l...m.tt..",
  "hhhhhhhhhhh",
  ".HHjHHHHjH.",
  "..jjjjjjj..",
];
const STEAM = [
  ".......kk......",
  ".......rd......",
  ".......wv......",
  ".......rd..wv..",
  "..bbbbbbbbbbbb.",
  "...wyywyywyyv..",
  "l..wwwwwwwwwv..",
  "hhhhhhhhhhhhhhh",
  ".HHoHHoHHoHHoH.",
  "..jjjjjjjjjjj..",
];
const steamer = both(STEAM, HULL, 0.5);
const sailboats = SAILS.map(([c, s]) => {
  const colors = { ...HULL, c, s, C: mix(c, s, 0.5), S: mix(s, "#2b1440", 0.22) };
  return { near: both(NEAR, colors, 0.5), far: both(FAR, colors, 0.5) };
});

// The ship that's here for the keeper. Its windows are lit, so it's a row of lights in the dark. There's room on deck at the back.
const LINER = { ...HULL, w: "#f6efdc", v: "#c2b8c8", n: "#5a78b8", N: "#2f4580", M: "#22335f", d: "#a83a44", o: "#ff9a5c" };
const ship = { near: both([
  "..............kk....kk..........",
  "..............rd....rd..........",
  "..............wv....wv.....mrr..",
  "..............rd....rd.....mr...",
  "..........wwwwwwwwwwwwwwwv.m....",
  "..........wyywyywyywyywyyv.m....",
  "..........vvvvvvvvvvvvvvvvvm....",
  "........wwwwwwwwwwwwwwwwwwwwwv..",
  "........wyywyywyywyywyywyywyyv..",
  "........wwwwowwwwwwowwwwwwowwv..",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  ".NNyNNyNNyNNyNNyNNyNNyNNyNNyNNN.",
  "..MNNNNNNNNNNNNNNNNNNNNNNNNNNM..",
  "...dddddddddddddddddddddddddd...",
], LINER, 0.5), far: both([
  "......k..k.......",
  "......r..r...mr..",
  "....wwwwwwwv.m...",
  "....wywywywywwwv.",
  "nnnnnnnnnnnnnnnnn",
  ".NNNNNNNNNNNNNNN.",
  "..ddddddddddddd..",
], LINER, 0.5), speck: both([
  "..r.r..",
  ".wwwww.",
  "nnnnnnn",
], LINER, 0.5) };

// The red lantern is what gives them away in the dark.
const pirates = both([
  ".........mrrr......",
  ".........mrr.......",
  "....bbbbbmbbbBB....",
  "....bbbbbmbbbBB....",
  "...bbbwwwwwbbbBB...",
  "...bbbwkwkwbbbBB...",
  "...bbbwwwwwbbbBB...",
  "...BBBBwwwBBBBBB...",
  ".kck.bb.bmbbB.b....",
  "..f......m.........",
  "l.rrf....m.......hh",
  "hhrr.....m.....hhhh",
  "hhhhhhhhhhhhhhhhhhh",
  ".HHkHHkHHkHHkHHkHH.",
  "..HjHHHHjHHHHjHHH..",
  "...jjjjjjjjjjjjj...",
], { ...HULL, h: "#8a5a4a", H: "#553243", j: "#3f2436", b: "#5a4a70", B: "#45375c", w: "#f6efdc", k: "#1d1428", l: "#ff5a48", c: "#fff6dc", f: "#f0b48a", r: "#c8404a" }, 0.4);

// Its pole and net are at the back, and the wheelhouse is at the front.
const trawler = both([
  ".m................",
  ".mm...............",
  ".m.m.......kk.....",
  ".m..m......rd.....",
  ".m...m..tttttttt..",
  ".m....m..wyywyv...",
  ".m....n..wyywyv.l.",
  ".m....n..wwwwwv.l.",
  "gggggnnngggggggggg",
  ".GGoGGGGGoGGGGoGG.",
  "..RRRRRRRRRRRRRR..",
  "...jjjjjjjjjjjj...",
], { ...HULL, g: "#d2a56b", G: "#2f8580", R: "#a8443e", j: "#5a2834", t: "#4aa89a", n: "#dfe8ff" }, 0.55);

// The boat with an upgrade on it: a flat one with one big box under a green cloth, and a green lamp at the front.
const LOADED = { ...HULL, l: "#8dff4a", p: "#e0b67c", P: "#8a5a3c", c: "#69c07a", C: "#3c8a63", e: "#f6efdc", g: "#d0644a", G: "#8a3440", J: "#5a2438" };
const loaded = { near: both([
  "............kk...",
  "............rd...",
  "..eeeeee..bbbbbb.",
  ".cccccccc..wCywv.",
  ".cCccCccC..woywv.",
  ".pPpppPpp.wwwwvl.",
  ".pppPpppP.wwwwvl.",
  "ggggggggggggggggg",
  ".GGoGGGGoGGGGoGG.",
  "..JJJJJJJJJJJJJ..",
], LOADED, 0.4), far: both([
  "........k..",
  ".eeee.bbbb.",
  "ccccc.wyyv.",
  "pPppP.wwwvl",
  "ggggggggggg",
  ".GGoGGGoGG.",
  "..JJJJJJJ..",
], LOADED, 0.4) };

// The boat with food for the cook (dinners.js): the same kind of boat with a green lamp, but what's on it is out in the open, two crates of fish and vegetables.
const FOOD = { ...LOADED, s: "#9fd0ee", S: "#eef8ff", o: "#ff9a5c", n: "#69c07a", m: "#6c6380", M: "#a9a0c0" };
const food = { near: both([
  "............kk...",
  "...n........rd...",
  "..nno.sSs.bbbbbb.",
  ".onono.SsSswyywv.",
  ".ppppp.pppppyywv.",
  ".pPPPp.pPPPpwwwvl",
  ".ppppp.pppppwwwvl",
  "ggggggggggggggggg",
  ".GGoGGGGoGGGGoGG.",
  "..JJJJJJJJJJJJJ..",
], FOOD, 0.4), far: both([
  "........k..",
  ".no.sSbbbb.",
  "nonosSwyyv.",
  "pPpPpPwwwvl",
  "ggggggggggg",
  ".GGoGGGoGG.",
  "..JJJJJJJ..",
], FOOD, 0.4) };

/** The fish on the fishing boat, behind its cabin: a bigger pile the fuller its net got, from nothing to all of it. */
const FISH = { s: "#9fd0ee", c: "#eef8ff", w: "#5d7fb8", o: "#ff9a5c", k: "#2b1c33" };
const PILE = ["...s.s..", "..scsw..", ".wcsoos.", ".sscwsc.", "socsswcs", "wsswocsw"];
export const catches = PILE.map((_, i) => both(PILE.slice(PILE.length - 1 - i), FISH, 0.15));

/** What's on deck when boats come with full holds (upgrades.js). */
const CARGO = { t: "#e0b67c", b: "#7d4a35", r: "#5f9fc0", d: "#2f5f86" };
export const cargoes = {
  near: both([
    ".tttt.....",
    ".tbbt.....",
    ".tttt.rrr.",
    "tttttttddd",
    "tbbttbbrrr",
    "tttttttddd",
  ], CARGO, 0.6),
  far: both([
    ".tt...",
    "ttttrr",
    "tbtbdd",
  ], CARGO, 0.6),
};

/** The player's own boats (`SPECIALS`, sea.js). */
const specials = {
  // It comes to help against the kaiju (kaiju.js). In the dark there's a lamp at both ends of it, and its windows are lit. Its funnels, tower and flag are the ones in its intro (shipintro.js).
  battleship: both([
    "...........ffm..m..........",
    "...........ffm.mmm.........",
    ".............m..m..........",
    ".......kk....mwwwww........",
    ".......ss.kk.mwywyw........",
    ".......ss.ss..swwws........",
    ".......ss.ss.wywywyw.......",
    ".......ss.ss.swwwwws.......",
    "..ggggg.ssskskskssss.ggggg.",
    "....ggg.sssssssssssssggg...",
    "l...ggg.shshshshshshsggg..l",
    "hhhhhhhhhhhhhhhhhhhhhhhhhhh",
    ".hHhkhHhkhHhkhHhkhHhkhHhhh.",
    "..HHHHHHHHHHHHHHHHHHHHHHH..",
    "...rrrrrrrrrrrrrrrrrrrrr...",
  ], { h: "#7f8aa3", H: "#59627e", s: "#8d98b0", w: "#b4bece", k: "#2b2f4a", m: "#5d6684", g: "#4b5474", r: "#b8404a", l: "#ffd257", y: "#ffd257", f: "#e8b440" }, 0.36),
  // A raft with a bundle of dynamite on it. The spark on its fuse is drawn by view.js.
  dynamite: both([
    "..........kk...",
    ".........k.....",
    "....r.rr.r.....",
    "...rRrrRrrRd...",
    "...rRrrRrrRd...",
    "...cccccccccC..",
    "...rRrrRrrRd...",
    "...rRrrRrrRd...",
    "ttttjttttjtttt.",
    ".bbjbbbbjbbbb..",
    "..b..b..b..b...",
  ], { k: "#c9b48a", r: "#e0604f", R: "#b8404a", d: "#8a2f3f", c: "#f3e6b8", C: "#cbb98a", t: "#d2a56b", b: "#8a5a3c", j: "#6a4230" }, 0.3),
  // What pirates leave with powder kegs. It's the same red as the dynamite, because it's led the same way.
  keg: both([
    "......kk..",
    ".....k....",
    "..rrrrrR..",
    ".rrrrrRRd.",
    ".cccccccC.",
    ".rrrrrRRd.",
    ".rrrrrRRd.",
    ".cccccccC.",
    "..rrrRRd..",
  ], { k: "#c9b48a", r: "#e0604f", R: "#b8404a", d: "#8a2f3f", c: "#f3e6b8", C: "#cbb98a" }, 0.3),
  // The dog at the front is the one in its intro (meetboats.js), and so is the man in the straw hat on the lightship.
  rescue: both([
    "......m.......",
    "......moo.....",
    "......m..bbb..",
    "..oooooo.bbkw.",
    "...wkwwk.bbwwK",
    "...wwwwv.boool",
    "oooooooooooooo",
    ".wnwwnwwnwwnw.",
    "..OOOOOOOOOO..",
    "...OOOOOOOO...",
  ], { m: "#8a5a3c", o: "#ff7a4a", O: "#c9523a", w: "#fff3e0", v: "#cbbccc", n: "#d2a56b", k: "#34507e", l: "#ffd257", b: "#b5642f", K: "#2b1c33" }, 0.35),
  // Its gold shines in the dark.
  decoy: both([
    "........m......",
    "........mrr....",
    "...ccccpmcp....",
    "...ccccpmcp....",
    "...CCCpCmpC....",
    "....cccpmc.....",
    "........m......",
    "..yGy...m.yGy..",
    ".yGyyGy.myGyGy.",
    "hhhhhhhhhhhhhhh",
    ".hyhhyhhyhhyhh.",
    "..jjjjjjjjjjj..",
  ], { m: "#7a4a30", r: "#e0604f", c: "#f6efdc", C: "#d8cdb8", p: "#b66fb0", y: "#ffd257", G: "#d9942f", h: "#8a5a3c", j: "#5f3b2a" }, 0.35),
  lightship: both([
    "......mmm......",
    ".....mlllm.....",
    ".....mlllm.....",
    "......mmm.hh...",
    ".......m.hhhh..",
    "......mnm.fK...",
    ".......m..tt...",
    "...wwwwmwwwv...",
    "...wkwwmwwkv...",
    "rrrrrrrrrrrrrrr",
    ".rwrwwrwrwwrwr.",
    "..ddddddddddd..",
    "...ddddddddd...",
  ], { m: "#4a3a52", l: "#ffe9a0", w: "#f3e6d8", v: "#c2b2c0", n: "#8a78a8", k: "#34507e", r: "#d8505a", d: "#a0384a", h: "#e8c878", f: "#e08a5a", K: "#1c1430", t: "#4ac0b8" }, 0.35),
};

// ===== Whoever could move in (people.js) =====
const FOLK = { f: "#f0b48a", k: "#2b1c33", h: "#7a4a30", r: "#e0604f", d: "#8a2f3f", W: "#f6efdc", c: "#f3e6b8", w: "#5d7fb8", o: "#bd8a2c", b: "#8a5a3c", t: "#d2a56b", n: "#5fc0b0", N: "#2f8086", G: "#7fb06a", D: "#4c7048", p: "#8f5fb0", P: "#5e3a86", l: "#ffd257", m: "#4a3a52", g: "#ffd257", j: "#5f3b2a", q: "#46296a", e: "#d98c68", V: "#c2b8c8", L: "#a8855c", M: "#c8743a", x: "#ffa040" };
/** The singer's own: her skin, and the flower in her hair. */
const HERS = { ...FOLK, f: "#d8996c", e: "#ff9db4", i: "#54346a" };
/** The boats of the ones who have their own: a houseboat with a cook in it, and one with a singer under strings of lanterns. */
const guests = {
  cook: { near: both([
    "....mm...........",
    "....mm...........",
    "..rrrrrrrrrrr....",
    ".rdrrdrrdrrdrr...",
    "..WWWWWWWWWWV.WW.",
    "..WllWllWbbWV.WWW",
    "..WllWllWbjWV.ff.",
    "..WnpWpnWbbWWWWWl",
    "ttttttttttttttttt",
    ".bbjbbbbjbbbbjbb.",
    "..bbbbbbbbbbbbb..",
    "...jjjjjjjjjjj...",
  ], FOLK, 0.4), far: both([
    "..m........",
    ".rrrrrrr...",
    "rrrrrrrrr..",
    ".WlWlWbW.W.",
    ".WWWWWbW.fl",
    "ttttttttttt",
    ".bbbbbbbbb.",
    "..bbbbbbb..",
  ], FOLK, 0.4) },
  singer: { near: both([
    "........m........",
    ".......mmm.......",
    "......l.m.l......",
    "....l...m.kkl....",
    "...l....m.kiki...",
    "..l.....m.eikkl..",
    ".l......m.kfk..l.",
    "l.......m.WfWf..l",
    "p.......mfWnWN..p",
    "pp......m.nnnN.pp",
    "ppppppppppppppppp",
    ".PgPgPgPgPgPgPgP.",
    "..PPPPPPPPPPPPP..",
    "...qqqqqqqqqqq...",
  ], HERS, 0.4), far: both([
    ".....m.....",
    "...l.m.k...",
    ".l...m.i.l.",
    "l....m.f..l",
    "p....m.WN.p",
    "ppppppppppp",
    ".PgPgPgPgP.",
    "..PPPPPPP..",
  ], HERS, 0.4) },
};
/** The carpenter's ginger curls. */
const CURLY = { ...FOLK, q: "#dd6a34", Q: "#a8432a" };
/** The pirate's own: her skin, and her silver braid. */
const BRAIDED = { ...FOLK, f: "#b9805a", e: "#8f5d46", z: "#e2e8f2", Z: "#98a3bb" };
/** Everybody, and what they're holding on to in the water, with something on it that glows. `body` is where in the picture they are, and `arm` what they wave with. */
const DRIFTING = {
  // A porch, like in her intro (meet/).
  carpenter: { body: [5, 4, 8, 7], arm: [12, 8], colors: CURLY, rows: [
    ".......GG.......",
    ".....GGooGG.....",
    "...GGoorrooGG...",
    ".GGooooooooooGG.",
    ".WWWWWWWWWWWWWW.",
    "..Wll.GGGG...W..",
    "..Wll.GGGGGG.W..",
    "..Wrrqqfkfkq.W..",
    "..WrrqQffffqqW..",
    "..WdrQq.ff.QqW..",
    "..Wrr.cwwwc..W..",
    "..Wrr.WWWWWWWW..",
    "..Wrr.WmWmWmWW..",
    "tttttttttttttttt",
    ".bbtbbbbbbbtbbb.",
    "...tttttttttt...",
  ] },
  pirate: { body: [2, 0, 7, 7], arm: [2, 4], colors: BRAIDED, rows: [
    "....ddd........",
    "..ddddddd......",
    "...zfkfkk......",
    "...Zfffkk...ll.",
    "...z.fe.....ll.",
    "...ZWrWrf...m..",
    "...zrWrW.f..m..",
    "..ttttttttttt..",
    ".tbmbbbbbbbmbt.",
    ".tbmbbbbbbbmbt.",
    "..ttttttttttt..",
  ] },
  // A cap with a fish on it, goggles and a big mustache, like in his intro (meet/).
  balloonist: { body: [1, 1, 7, 10], arm: [0, 8], rows: [
    "..........rrcc......",
    ".....x..ccrrccrr....",
    "...LLL..ccrrccrrcc..",
    "..LLLLLrrccrrccrrcc.",
    "..LLLLLrrccrrccrrcc.",
    "..gkgkgccrrccrrccrr.",
    "..gkgkgccrrccrrccrr.",
    "..feeefrrccrrccrrcc.",
    ".MMMMMMMrccrrccrrcc.",
    ".M.MMM.M.rrccrrcc...",
    "..rcrcrf..m..m..ll..",
    ".ttttttttttttt..ll..",
    ".btbtbtbtbtbtb.mm...",
    ".tbtbtbtbtbtbt......",
    ".ttttttttttttt......",
  ] },
  // These two only end up here when their own boat has sunk: one in his biggest pot, and one on a piece of her deck.
  cook: { body: [1, 0, 6, 7], arm: [0, 3], rows: [
    "..WWWW.........",
    ".WWWWWW........",
    ".WWWWWW........",
    "..fkfk......ll.",
    "..hhhh......ll.",
    ".rWWWWr.....m..",
    ".fWWWWf.....m..",
    "mmmmmmmmmmmmmmm",
    ".wwwwwwwwwwwww.",
    ".wWwwwwwwwwwww.",
    "..wwwwwwwwwww..",
    "...wwwwwwwww...",
  ] },
  singer: { body: [1, 0, 6, 9], arm: [0, 6], colors: HERS, rows: [
    "...kkk..........",
    "..kikik.........",
    "..eeiik.........",
    "..eekkkk........",
    "..fkfkk.....l...",
    "..ffffk....l.l..",
    "..WrrWW...l...l.",
    ".WnnnNW..l..m..l",
    ".WnnnNW.....m...",
    "pppppppppppppppp",
    ".PgPgPgPgPgPgPg.",
    "...PPPPPPPPPP...",
  ] },
  // The cook's big pot, on what's left of a boat (village.js). It's the brass on it that can be seen from far away.
  pot: { body: [3, 1, 9, 7], arm: null, rows: [
    ".............m..",
    ".....gggg....m..",
    "...oggggggo..mW.",
    "...mVVmmmmm..mWW",
    "...oVmmmmmoll...",
    "...mVmmmmmmll...",
    "...mmmmmmmm.m...",
    "....mmmmmm..m...",
    "..ttttttttttttt.",
    ".bbbbjbbbbbjbbb.",
    "..b..bbbbb...b..",
  ] },
};
/** `raft` is what's left once they've been picked up, and `person` who sits on the boat then. */
export const adriftOn = Object.fromEntries(Object.entries(DRIFTING).map(([who, { body: [x, y, w, h], arm, rows, colors = FOLK }]) => {
  const inside = (i, j) => i >= x && i < x + w && j >= y && j < y + h, some = (keep) => rows.map((row, j) => [...row].map((k, i) => (keep(i, j, k) ? k : ".")).join(""));
  // Nobody waves on the wreck with the pot.
  return [who, { body: [x, y], arm, skin: { [HERS.f]: [HERS.f, "#a5776a"], [BRAIDED.f]: [BRAIDED.f, "#8c6659"] }[colors.f] ?? ["#f0b48a", "#b98d80"], ...both(rows, colors, 0.35), lamp: Math.max(...rows.map((row) => row.lastIndexOf("ll"))) + 1 || 12, raft: both(some((i, j, k) => !inside(i, j) && k !== "f"), colors, 0.35), person: both(some(inside).slice(y, y + h).map((row) => row.slice(x, x + w)), colors, 0.35) }];
}));

/** What somebody who was sent rows, with a lantern at the back of it. They're drawn in it themselves. */
const rowboat = both([
  ".m............",
  ".mm...........",
  ".ll...........",
  ".ll...........",
  ".m............",
  "tttttttttttttt",
  ".bbbjbbbbjbbb.",
  "..bbbbbbbbbb..",
], FOLK, 0.4);

/** A boat far out is drawn smaller. */
export const isFarOut = ({ horizon, H }, y) => y < horizon + (H - horizon) * 0.3;
export const sizeOf = (place, y) => (y < place.horizon + 12 ? "speck" : isFarOut(place, y) ? "far" : "near");
/** Which color of sail it has. The pictures in its intro (meet.js) have the same one. */
export const sailOf = (boat) => Math.floor(boat.color * SAILS.length);
/** `size` is how far away it is: near, far, or a speck on the horizon, which only the big ship is ever seen as. */
export function boatPicture(boat, size) {
  if (boat.ferry) return ship[size];
  if (boat.pirates) return pirates;
  if (boat.kind) return specials[boat.keg ? "keg" : boat.kind];
  if (boat.rower) return rowboat;
  if (boat.who) return guests[boat.who][size === "near" ? "near" : "far"];
  if (boat.load) return (boat.load === "food" ? food : loaded)[size === "near" ? "near" : "far"];
  if (boat.fishing) return trawler;
  if (boat.steam) return steamer;
  return sailboats[sailOf(boat)][size === "near" ? "near" : "far"];
}

// ===== The sea monster =====
// It looks fierce here on purpose: how cute it is comes as a surprise in its intro (meet.js), like the keeper's tired face does. A version with big round eyes was turned down (the owner's
// choice, 31 December 2026).
// The left half and the middle: the right half is the same, in shadow.
const MONSTER = [
  "........pppp",
  "......pphppp",
  ".....phhpqpp",
  ".pp..phpppqp",
  "p.pp.pqqqppp",
  "...p.pyykppp",
  "...p.pyykppp",
  "..pp.ppppqpp",
  "..p..ppwkwkw",
  ".pp..ppkkkkk",
  ".p...ppwkwkw",
  ".pp..pqppppp",
  "..ppqppqppqp",
  "...pqppqppqp",
];
// A big one has horns, and more teeth.
const BIG_MONSTER = [
  ".......c.........",
  "......cc.....pppp",
  "......cC...pphppp",
  "......cCC.phhpqpp",
  ".pp....CCphhppppp",
  "pppp....phhpqpppq",
  "p..pp..pphpppppqp",
  "...pp..ppppqppppp",
  "...pp..pqqqqppppp",
  "..pp...pyyyqqpppp",
  "..pp...pykyypppqp",
  ".pp...pppyypppppp",
  ".pp...ppppppppppp",
  ".pp...ppkkkkkkkkk",
  ".ppp..ppwkwwkwwkw",
  "..pp..ppkkkkkkkkk",
  "..ppp.ppwkwwkwwkw",
  "...pppppqpppppppp",
  "...pqppqppqpppqpp",
  "....pqppppqppqppp",
  "....ppqppqppqppqp",
];
const wholeOf = (halves) => halves.map((half) => half + [...half.slice(0, -1)].reverse().join("").replace(/h/g, "p").replace(/p/g, (_, i) => (i > 2 ? "s" : "p")).replace(/c/g, "C"));
export const monster = both(wholeOf(MONSTER), { p: "#9a63c9", s: "#6a429c", h: "#d3a8f2", q: "#59358c", y: "#ffd257", k: "#2b1c33", w: "#f6efdc" }, 0.35);
export const bigMonster = both(wholeOf(BIG_MONSTER), { p: "#a9569f", s: "#712f73", h: "#e6a0d8", q: "#5f2a68", y: "#ffd257", k: "#2b1c33", w: "#f6efdc", c: "#f6efdc", C: "#c9b99a" }, 0.35);

// ===== The keeper =====
/** The light comes from the left, so there's a brighter line down his coat (Y), and a darker one under the brim, at the buttons and at the hem (O). */
const FACE = { f: "#f0b48a", e: "#c98765", k: "#2b1c33", b: "#34507e", B: "#263a60", K: "#5a4668" };
/** With a dark line around him, but not under his feet: the first coat is as yellow as the windows, and he got lost in front of them (the owner's point, 28 December 2026). */
function inCoats(rows) {
  const wide = ["", ...rows].map((row) => `.${row.padEnd(rows[0].length, ".")}.`), has = (x, y) => (wide[y]?.[x] ?? ".") !== ".";
  const lined = wide.map((row, y) => [...row].map((k, x) => (k === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => has(x + dx, y + dy)) ? "#" : k)).join(""));
  return Object.fromEntries(Object.entries(COATS).map(([name, [y, o]]) => [name, sprite(lined, { ...FACE, y, o, Y: mix(y, "#ffffff", 0.45), O: mix(o, "#2b1440", 0.35), "#": "#24152e" }, 0, flat)]));
}
const keeper = inCoats([
  "...YYyy...",
  "..Yyyyyo..",
  ".YyyyyyyO.",
  "..ffkfke..",
  "..fffffe..",
  "..OyyyyO..",
  ".YyyyyyyO.",
  "ff.YyOyoff",
  "...YyyyO..",
  "...YyOyO..",
  "...OooOO..",
  "...bB.bB..",
  "...bB.bB..",
  "..Kkk.Kkk.",
]);
/** Looking out at the sea, with his hands behind his back. */
const away = inCoats([
  "...YYyy...",
  "..Yyyyyo..",
  ".YyyyyyyO.",
  ".YyyyyyyO.",
  "..OOOOOO..",
  "..OyyyyO..",
  ".YyyyyyyO.",
  ".YyyyyyOO.",
  "...YffyO..",
  "...YyyyO..",
  "...OooOO..",
  "...bB.bB..",
  "...bB.bB..",
  "...KK.KK..",
]);
// A crown, webbed fins for ears, lids in purple and eyes that glow: everything on her that stands out in her pictures too (meet/siren-*).
const SHE = { y: "#ffd257", h: "#ffc3d6", p: "#ff8fb0", P: "#cf5f8c", d: "#a8456f", f: "#ffe2d0", v: "#9a78b8", a: "#19c9b4", c: "#ffa9a4", e: "#eebfa8", r: "#d8305a", q: "#ec7488", k: "#5a1a34", g: "#f2b33d", u: "#a5f0dc", t: "#4fd0b8", T: "#2b8f8a" };
export const siren = both([
  "...y.y.y.......",
  "...yyyyy.......",
  "..hppdpPP......",
  "utpfvfvfPtu....",
  "ttpfafafPtt....",
  ".tpcfefcPt.....",
  "f.pfqrqfP......",
  "f.hpfffpP......",
  ".fhfffffP......",
  "..hggfggP......",
  "..h.fff.P......",
  "..h.fefeP......",
  "..httTtt...u.u.",
  "..uttTttt..uttt",
  ".uttTtttTt..tT.",
  ".tTttttTttt.T..",
  "..TTttTttttT...",
  "....TTTTTT.....",
], SHE, 0.22);
/** The same one with an arm over the eyes. */
export const blinded = both([
  "...y.y.y.......",
  "...yyyyy.......",
  "..hppdpPP......",
  "utpfffffPtu....",
  "ffffffffffe....",
  ".tpffffffffe...",
  "..pfkkkfP.f....",
  "..hpfkfpP.f....",
  "..hffffffff....",
  "..hggfggP......",
  "..h.fff.P......",
  "..h.fefeP......",
  "..httTtt...u.u.",
  "..uttTttt..uttt",
  ".uttTtttTt..tT.",
  ".tTttttTttt.T..",
  "..TTttTttttT...",
  "....TTTTTT.....",
], SHE, 0.22);
/** A fish on its way up, to the right. */
export const leaping = sprite([
  "...ss..",
  "..ssks.",
  ".sssss.",
  "Ssss...",
  "SS.....",
], { s: "#d5ecff", S: "#8fc4e8", k: "#1d1428" });
export const notes = [sprite(["..nn.", "..n.n", "..n..", "nnn..", "nnn.."], { n: "#ffb3d0" }, 0, flat), sprite([".nnnn", ".n..n", ".n..n", "nn.nn", "nn.nn"], { n: "#ffd257" }, 0, flat)];

const LEGS = {
  apart: ["..bB..bB..", ".bB....bB.", ".Kkk...Kkk"],
  together: ["...bBbB...", "...bBbB...", "...Kkkkk.."],
};
const standing = [
  "...YYyy...",
  "..Yyyyyo..",
  ".YyyyyyyO.",
  "..ffkfke..",
  "..fffffe..",
  "..OyyyyO..",
  "..YyyyyO..",
  "..yfyOyO..",
  "...YyyyO..",
  "...YyOyO..",
  "...OooOO..",
];
/** Two steps of a walk to the right. */
const walking = [inCoats([...standing, ...LEGS.apart]), inCoats([...standing, ...LEGS.together])];
const waving = inCoats([
  "ff.YYyy.ff",
  ".YyyyyyyO.",
  ".YyyyyyyO.",
  "..ffkfke..",
  "..fffffe..",
  "..OyyyyO..",
  "...YyOyO..",
  "...YyyyO..",
  "...YyOyO..",
  "...YyyyO..",
  "...OooOO..",
  "...bB.bB..",
  "...bB.bB..",
  "..Kkk.Kkk.",
]);
/** Both arms are out in front of him, for what he has just thrown (dinnerart.js). */
const threw = inCoats([
  "....YYyy...",
  "...Yyyyyo..",
  "..YyyyyyyO.",
  "...ffkfke..",
  "...fffffe..",
  "..OyyyyyOff",
  "..YyyyyyyO.",
  "..YyyOyOff.",
  "..YyyyyO...",
  "..YyOyO....",
  "..OooOO....",
  "..bB..bB...",
  ".bB....bB..",
  "Kkk....Kkk.",
]);
// At work, from the side, so that he's turned to what he's hammering (the owner's point, 31 December 2026: "the keeper doesn't turn towards what he's hammering"). The hammer is drawn on its own (dayview.js),
// or the knit hat would cover it.
const SIDE = ["...YYyy......", "..Yyyyyo.....", ".YyyyyyyO....", "..ffffkf.....", "..fffffff...."], LEGS_AT_WORK = ["...YyyyO.....", "...YyyyO.....", "...OooOO.....", "...bB.bB.....", "..bB...bB....", "..Kkk..Kkk..."];
const UP = ["..OyyyyOyyff.", "..YyyyyyyO...", "..YyyyyO....."], ON_KNEES = ["..OooobBb....", ".bBBb..bB....", "KkbBb..Kkk..."], RAISED = [...SIDE.slice(0, 3), "..ffffkf..ff.", "..fffffff.y..", "..OyyyyOyyO..", "..YyyyyyyO...", "..YyyyyO....."];
const DOWN = [...SIDE, "..OyyyyO.....", "..YyyyyyyO...", "..YyyyyOyff.."];
const atWork = { raised: inCoats([...RAISED, ...LEGS_AT_WORK]), down: inCoats([...DOWN, ...LEGS_AT_WORK]), wall: inCoats([...SIDE, ...UP, ...LEGS_AT_WORK]), kneelRaised: inCoats([...RAISED, ...ON_KNEES]), kneelDown: inCoats([...DOWN, ...ON_KNEES]) };
/** How the keeper looks, with 1 more at the top and the sides for the line around him. `ago` is 1 for the one who's on his way home, once the next one is there. */
export const keeperOf = (game, ago = 0) => {
  const coat = coatOf(game, ago), inHat = game.keepsakes?.hat ? inKnitHat : (picture) => picture;
  return { still: inHat(keeper[coat]), away: inHat(away[coat], { back: true }), waving: inHat(waving[coat], { handsUp: true }), threw: inHat(threw[coat], { right: 1 }), walking: walking.map((step) => inHat(step[coat])), atWork: (how) => inHat(atWork[how][coat]) };
};

// ===== Killer whales =====
// Its fin is tall and leans back, and the white by its eye always shows. With less of it out of the water, it looked like one more rock.
const WHALE = { k: "#262b57", e: "#93a8e2", s: "#7f88ad", w: "#ffffff" }, whale = (rows) => ({ lit: sprite(rows, { ...WHALE, k: "#15172f", e: "#4a5580" }, 0, flat), dark: sprite(rows, WHALE, 0, flat) });
/** On the water, to the right. */
export const whaleSwims = whale([
  "..........ee...............",
  "..........eke..............",
  "..........ekke.............",
  "...........ekk.............",
  "...........ekkk............",
  "...........ekkk............",
  "..........ekkkkk...........",
  "......eeeekkkkkkeeee.......",
  "...eeekkkkkkkkkkkkkkeee....",
  "..ekksssskkkkkkkkkwwwkkee..",
  ".ekkkkssskkkkkkkkwwwwkkkke.",
  "ekkkkkkkkkkkkkkkkkkkkkkkkww",
  ".kkkkkkkkkkkkkkkkkkkkwwwww.",
]);
const JUMP = [
  "...............eee...",
  ".............eekkke..",
  "...........eekkwwkke.",
  ".........ekkkkkkwkke.",
  "........ekkkkkkkkwwe.",
  "......eekkkkkkkwwww..",
  ".....ekkkkkkkkwwww...",
  "...e.kkkkkkkkwwww....",
  "..ekkkkksskkwwwkk....",
  "..ekkkkkkkkwww.kk....",
  ".ekkkkkkkkww...k.....",
  "ekkkkkkkw............",
  "ee.kkkk..............",
  "...ekk...............",
  "....ee...............",
];
export const whaleJumps = { up: whale(JUMP), down: whale([...JUMP].reverse()) };

// ===== Rocks =====
const rocks = new WeakMap();

/** Each rock gets a shape of its own, the first time it's drawn. */
/** `icy` puts snow on it. An iceberg is a rock too, taller and all ice. */
export function rockPicture(rock, icy = false) {
  if (!rocks.has(rock)) rocks.set(rock, newRock(rock.r, rock.berg ? "berg" : icy ? "snow" : "bare"));
  return rocks.get(rock);
}
/** Its edge, what's inside it and its brighter side in the dark, and in the light its edge, its bright side, its other side, the lines in that, and where it's wet. */
const STONE = {
  bare: { dark: ["#2b3068", "#1a1d49", "#222655"], lit: ["#d9cdb0", "#a08d8a", "#6c6380", "#5b5474", "#4f7a62"], tall: 1.5 },
  snow: { dark: ["#a9bce4", "#1a1d49", "#222655"], lit: ["#ffffff", "#a08d8a", "#6c6380", "#5b5474", "#4c4668"], tall: 1.5 },
  berg: { dark: ["#dfeaff", "#8ba4d8", "#a3b9e6"], lit: ["#ffffff", "#e3f6fb", "#a9d8e8", "#86c1d8", "#6fb0cc"], tall: 2.3 },
};
function newRock(r, kind) {
  const { dark: [darkEdge, inside, facing], lit: [litEdge, bright, side, line, wet], tall } = STONE[kind], high = Math.ceil(r * tall) + (kind === "bare" ? Math.floor(r / 2) : 3);
  const dark = paper(r * 2 + 3, high), lit = paper(r * 2 + 3, high);
  const [left, right] = [-0.5 + Math.random() * 0.4, 0.2 + Math.random() * 0.4];
  for (let i = -r; i <= r; i++) {
    const t = i / r, peaks = Math.max(0, (1 - Math.abs(t - left) * 1.2) * 0.8, 1 - Math.abs(t - right) * 1.35);
    const height = Math.round(r * tall * peaks + 2 * (1 - t * t));
    for (let j = 0; j < height; j++) {
      // The side toward the lighthouse is brighter, with dots where the two meet. There are cracks in both, and weed where the water gets to it.
      const edge = j >= height - 2, faces = t - right + 0.05 + j * 0.012, near = faces > 0.1 || (faces > -0.1 && (i + j) % 2 === 0), crack = (i * 5 + j * 3 + ((j * j) >> 2)) % 13 === 0;
      dark.fillStyle = edge ? darkEdge : near ? facing : inside;
      lit.fillStyle = edge ? litEdge : j < 2 && (i * 3 + j) % 5 < 3 ? wet : crack ? line : near ? bright : j % 3 ? side : line;
      for (const p of [dark, lit]) p.fillRect(i + r + 1, high - 1 - j, 1, 1);
    }
  }
  return { dark: dark.canvas, lit: lit.canvas };
}

// ===== What's on the buttons =====
const INK = { r: "#e0604f", d: "#8a2f3f", t: "#d2a56b", b: "#a87a45", g: "#ffd257", o: "#bd8a2c", c: "#f3e6b8", s: "#8fc4e8", w: "#5d7fb8", m: "#6c6380", n: "#5fc0b0" };
/** Rows of letters as a small picture for a page. */
export const icon = (rows, colors = INK) => {
  const dots = rows.flatMap((row, y) => [...row].map((k, x) => (colors[k] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colors[k]}"/>` : "")));
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true">${dots.join("")}</svg>`;
};
const DYNAMITE = icon([".......gg...", "......c..g..", ".....c......", "..rrrrrrrr..", "..rrrrrrrr..", "..cccccccc..", "..rrrrrrrr..", "tttttttttttt", ".bbbbbbbbbb.", "ss..ss..ss.."]);

export const ICONS = {
  oil: icon(["...dddd.....", "...d..d....r", ".rrrrrrr..rr", ".rrrrrrr.rr.", ".rrrrrrrrr..", ".rcrrrrrr...", ".rcrrrrr....", ".rcrrrrd....", ".rrrrrdd....", ".ddddddd...."]),
  rope: icon(["...tttttt...", "..tbbbbbbt..", ".tb......bt.", ".tb.tttt.bt.", ".tb.t..t.bt.", ".tb.tttt.bt.", ".tb......bt.", "..tbbbbbbt..", "...ttttttt..", ".........tt."]),
  glow: icon([".......ccc", "......cc..", "......cc..", ".......cc.", "........cc", ".......cc.", "....ccc...", "..cc......", ".cc.......", ".cc......."]),
  bell: icon(["....gg....", "...gggg...", "..gcgggg..", "..gcgggg..", "..gcgggg..", "..gcgggo..", ".gcggggoo.", "gggggggggg", "oooooooooo", "....oo...."]),
  crate: icon(["tttttttttt", "tbbbbbbbbt", "tbtbbbbtbt", "tbbtbbtbbt", "tbbbttbbbt", "tbbbttbbbt", "tbbtbbtbbt", "tbtbbbbtbt", "tbbbbbbbbt", "tttttttttt"]),
  sail: icon([".....c......", ".....cc.....", ".....ccc....", ".....cccc...", ".....c......", "rrrrrrrrrrrr", ".rccccccccr.", "..rrrrrrrr.."]),
  medal: icon(["rr......rr", ".rr....rr.", "..rr..rr..", "...gggg...", "..gccggg..", ".gcggggog.", ".gcggggog.", ".gggggoog.", "..ggooog..", "...gggg..."]),
  pause: icon(["ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc"]),
};
/** What stands for the supplies, wherever there's a number of them. */
export const stockIcon = (game) => (game.oily ? ICONS.oil : ICONS.crate);
/** The cook's dinners, and food for them (dinners.js). */
export const DINNER_ICONS = {
  food: icon([".....n......", "..n.nnn.ss..", ".nnooo.scss.", "nnoooosssssc", "tttttttttttt", "tbbbbbbbbbbt", "tttttttttttt", "tbbbbbbbbbbt", "tbbbbbbbbbbt", "tttttttttttt"]),
  coffee: icon(["...c...c....", "....c...c...", "...c...c....", "............", "ccccccccc...", "cbbbbbbbccc.", "cccccccccc.c", "cscccccccc.c", "cscccccccccc", ".cccccccc...", "..cccccc....", "ssssssssss.."]),
  pie: icon([".........g..", ".......mgcg.", "......m..g..", "......m.....", "...trtrtr...", "..trtrtrtrt.", ".trtrtrtrtrt", "bbbbbbbbbbbb", ".tbtbtbtbtb.", "..bbbbbbbb..", "..ssssssss..", "...wwwwww..."]),
  stew: icon(["....c..c....", "...c..c.....", "............", "..nn.oo.ss..", ".noosssonns.", "mmmmmmmmmmmm", ".mcmmmmmmmw.", "mmcmmmmmmmwm", "mmcmmmmmmmwm", ".mmmmmmmmww.", ".mmmmmmmmww.", "..mmmmmmww.."]),
};
Object.assign(ICONS, { stew: DINNER_ICONS.stew, pie: DINNER_ICONS.pie });
/** One for each danger in a forecast (forecasts.js). */
export const DANGER_ICONS = {
  monsters: icon(["...nnn......", "..nn.nn.....", "..n...n..nn.", ".....nn.nn.n", "....nn..n...", "...nn..nn...", "...nn..nn...", "...nnn.nnn..", "ss.nnn.nnn.s", "..ss..ss..ss"]),
  pirates: icon(["..cccccc..", ".cccccccc.", ".c..cc..c.", ".c..cc..c.", ".ccc..ccc.", "..cccccc..", "..c.cc.c..", "tt......tt", "..tt..tt..", "....tt....", "..tt..tt..", "tt......tt"]),
  wind: icon(["......sss...", ".....s...s..", ".........s..", "sssssssss...", "............", "ssssssssssss", "...........s", "..ssssss...s", "........s.s.", "......ss...."]),
  sirens: icon(["......gggg", "...ggggggg", "...ggg...g", "...g.....g", "...g.....g", "...g...ggg", ".ggg..gggg", "gggg..ggg.", "ggg......."]),
  fog: icon(["...cccccc...", ".cccccccccc.", "............", "ssssssssss..", "..ssssssssss", "............", "cccccccc....", "...ccccccccc", "............", ".ssssssss..."]),
  // Only on the test page so far.
  squid: icon([".....rr.....", "....rrrr....", "..rrrrrrrr..", ".rrrrrrrrrr.", "....rrrd....", "....rrrd....", "...ccrrcc...", "...ccrrcc...", "..r.r.d.d...", ".r..r.d..d..", ".r.r...d.d.."]),
};
/** One for each upgrade (upgrades.js). */
export const UPGRADE_ICONS = {
  rudder: icon([".....tt.....", ".t..tttt..t.", "..tt.tt.tt..", "..t..tt..t..", ".tt..tt..tt.", "tttttccttttt", "tttttccttttt", ".tt..tt..tt.", "..t..tt..t..", "..tt.tt.tt..", ".t..tttt..t.", ".....tt....."]),
  rope: ICONS.rope,
  bell: ICONS.bell,
  dock: icon(["...gggg.....", "..gccccg....", "..gccccg....", "...gggg.....", "....b.......", "....b.......", "tttttttttttt", "bbbbbbbbbbbb", "..b...b...b.", "..b...b...b."]),
  watch: icon(["..........gg", "........ttgg", "......tttbg.", "....gtttbb..", "..ttgtbb....", ".ctttgb.....", "scttbb......", "sscbb.......", ".ss........."]),
  dynamite: DYNAMITE,
  box: icon(["....cccc....", "....c..c....", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "dddddggddddd", "rrrrrggrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "dddddddddddd"]),
  rings: icon(["...rrcc...", "..rrrccc..", ".rr....cc.", "rr......cc", "rr......cc", "cc......rr", "cc......rr", ".cc....rr.", "..cccrrr..", "...ccrr..."]),
  red: icon(["..cccccc..", ".crrrrrrc.", "crccrrrrrc", "crcrrrrrrc", "crrrrrrrrc", "crrrrrrrdc", "crrrrrrddc", ".crrrrddc.", "..cccccc.."]),
  loot: icon(["..bbbbbbbb..", ".bttttttttb.", "bttttttttttb", "gggggggggggg", "gcggcgggcggg", "bbbbboobbbbb", "bttttoottttb", "bttttttttttb", "bbbbbbbbbbbb"]),
  horn: icon([".......dd...", ".....ddrr..c", "ggdddrrrr.c.", "ggrrrrrrr...", "ggrrrrrrr.cc", "ggdddrrrr...", ".....ddrr.c.", ".......dd..c"]),
  nets: icon(["c..c..c..c..", ".cc.cc.cc...", "....sss.....", "..ssssss..ss", ".scssssssss.", "sssssssssss.", "..wwwwww..ww", "....www.....", ".cc.cc.cc...", "c..c..c..c.."]),
  wax: icon(["....gggg....", "..ggccgggg..", ".ggcggggggo.", ".gggggggggo.", "ggggggggggoo", "oggggggggoo.", ".oooooooo...", "..gg..oo....", "..gg........"]),
  spare: icon([".....c......", ".....cc.....", ".....ccc....", ".....cccc...", ".....c......", "rrrrrrrrrrrr", ".cccccccccc.", "..rrrrrrrr.."]),
  rescue: icon(["....rrcc....", "...rr..cc...", "...cc..rr...", "....ccrr....", "rrrrrrrrrrrr", ".cccccccccc.", "..rrrrrrrr..", "ss..ss..ss.."]),
  decoy: icon([".....crr....", ".....c......", "..gg.c.gg...", ".gggggggggg.", "tttttttttttt", ".tgtgtgtgtt.", "..bbbbbbbb..", "ss..ss..ss.."]),
  // The ones that are only on the test page so far.
  blast: icon([".....r......", ".r...g...r..", "..gr.gg.rg..", "...gggggg...", "..rgccccgr..", "rgggccccgggr", "..rgccccgr..", "...gggggg...", "..gr.gg.rg..", ".r...g...r..", ".....r......"]),
  kegs: icon(["......gg....", ".....c..g...", "..rrrrrrrr..", ".rrrrrrrrdd.", ".cccccccccc.", ".rrrrrrrrdd.", ".rrrrrrrrdd.", ".cccccccccc.", "..rrrrrrdd..", "ss..ss..ss.."]),
  giant: icon(["..g..gg..g..", "...g....g...", "g...cccc...g", "..gccccccg..", "..cccccccc..", "gccccccccccg", "gccccccccccg", "..cccccccc..", "..gccccccg..", "g...cccc...g", "...g....g...", "..g..gg..g.."]),
  heavy: icon(["....tttt....", "....tbbt.gg.", ".tttttttt.oo", ".tbbttbbtggg", ".tbbttbbtooo", ".ttttttttggg", "rrrrrrrrrrrr", ".rccccccccr.", "..rrrrrrrr..", "ss..ss..ss.."]),
  lightship: icon(["....gggg....", "....gccg....", "....gggg....", ".....cc.....", "...cccccc...", ".....cc.....", "rrrrrrrrrrrr", ".rccrccrccr.", "..rrrrrrrr..", "ss..ss..ss.."]),
};
/** The lenses (lens.js). */
export const LENS_ICONS = {
  clear: icon(["...cccccc...", "..cssssssc..", ".csscsssssc.", "csscsssssssc", "cscssssssssc", "cssssssssssc", "cssssssssssc", "cssssssssssc", "csssssssswsc", ".cssssswwsc.", "..cssssssc..", "...cccccc..."]),
  warning: icon(["c..........c", ".c..rrrr..c.", "...rccccr...", "..rccccccr..", "..rccsscccr.", "..rccsscccr.", "..rccccccr..", "...rccccr...", ".c..rrrr..c.", "c..........c"]),
};
