// Every picture that doesn't change with the size of the window, drawn as letters: each one is a color.

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

export function paper(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  return canvas.getContext("2d");
}

/** `dim` is how far into the dark it is, from 0 to 1. Lamps, windows and eyes (l and y) glow all the same. */
function sprite(rows, colors, dim = 0) {
  const p = paper(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((k, x) => {
    if (!colors[k]) return;
    p.fillStyle = dim && k !== "l" && k !== "y" ? mix(colors[k], "#0d1a44", dim) : colors[k];
    p.fillRect(x, y, 1, 1);
  }));
  return p.canvas;
}
const both = (rows, colors, dim) => ({ lit: sprite(rows, colors), dark: sprite(rows, colors, dim) });

// ===== Boats =====
const HULL = { h: "#c98a55", H: "#7a4630", m: "#3a2430", l: "#ffd257", k: "#3a2430", w: "#e9dfc8", r: "#e0604f", y: "#ffd257" };
const SAILS = [["#f6efdc", "#cfc3a8"], ["#e0604f", "#a83a44"], ["#5fc0b0", "#2f8086"], ["#f2b84b", "#bd7f2f"], ["#e79ab8", "#ab5f8c"]];
const NEAR = [
  "........m........",
  ".......sm........",
  "......ssmc.......",
  ".....sssmcc......",
  ".....sssmccc.....",
  "....ssssmcccc....",
  "....ssssmccccc...",
  "...sssssmcccccc..",
  "...sssssmccccccc.",
  ".l......m........",
  ".l......m........",
  "hhhhhhhhhhhhhhhhh",
  ".hHHHHHHHHHHHHHh.",
  "..HHHHHHHHHHHHH..",
  "...HHHHHHHHHHH...",
];
const FAR = [
  ".....m.....",
  "....smc....",
  "...ssmcc...",
  "...ssmccc..",
  "..sssmcccc.",
  ".l...m.....",
  "hhhhhhhhhhh",
  ".HHHHHHHHH.",
  "..HHHHHHH..",
];
const STEAM = [
  ".......kk......",
  ".......rr......",
  ".......rr......",
  ".......kk..ww..",
  "...wwwwwwwwww..",
  "...wyywyywyyw..",
  "l..wwwwwwwwww..",
  "hhhhhhhhhhhhhhh",
  ".HHHHHHHHHHHHH.",
  "..HHHHHHHHHHH..",
];
const steamer = both(STEAM, HULL, 0.62);
const sailboats = SAILS.map(([c, s]) => ({ near: both(NEAR, { ...HULL, c, s }, 0.62), far: both(FAR, { ...HULL, c, s }, 0.62) }));

// The ship that's here for the keeper. Its windows are lit, so it's a row of lights in the dark. There's room on deck at the back.
const LINER = { ...HULL, w: "#f6efdc", n: "#5a78b8", N: "#2f4580", d: "#a83a44" };
const ship = { near: both([
  "..............kk....kk..........",
  "..............rr....rr..........",
  "..............rr....rr.....m....",
  "..............rr....rr.....m....",
  "..........wwwwwwwwwwwwwwww.m....",
  "..........wyywyywyywyywyyw.m....",
  "..........wwwwwwwwwwwwwwwwwm....",
  "........wwwwwwwwwwwwwwwwwwwwww..",
  "........wyywyywyywyywyywyywyyw..",
  "........wwwwwwwwwwwwwwwwwwwwww..",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  ".NNyNNyNNyNNyNNyNNyNNyNNyNNyNNN.",
  "..NNNNNNNNNNNNNNNNNNNNNNNNNNNN..",
  "...dddddddddddddddddddddddddd...",
], LINER, 0.5), far: both([
  "......k..k.......",
  "......r..r...m...",
  "....wwwwwwww.m...",
  "....wywywywywwww.",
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
  "....bbbbbmbbbbb....",
  "....bbbbbmbbbbb....",
  "...bbbwwwwwbbbbb...",
  "...bbbwkwkwbbbbb...",
  "...bbbwwwwwbbbbb...",
  "...bbbbwwwbbbbbb...",
  "....bbbbbmbbbbb....",
  ".........m.........",
  ".l.......m.......hh",
  ".hhh.....m.....hhhh",
  "hhhhhhhhhhhhhhhhhhh",
  ".HHkHHkHHkHHkHHkHH.",
  "..HHHHHHHHHHHHHHH..",
  "...HHHHHHHHHHHHH...",
], { ...HULL, h: "#8a5a4a", H: "#553243", b: "#5a4a70", w: "#f6efdc", k: "#1d1428", l: "#ff5a48" }, 0.4);

// Its pole and net are at the back, and the wheelhouse is at the front.
const trawler = both([
  ".m................",
  ".mm...............",
  ".m.m.......kk.....",
  ".m..m......rr.....",
  ".m...m...wwwwww...",
  ".m....m..wyywyw...",
  ".m....n..wyywyw.l.",
  ".m....n..wwwwww.l.",
  "gggggnnngggggggggg",
  ".GGGGGGGGGGGGGGGG.",
  "..GGGGGGGGGGGGGG..",
  "...GGGGGGGGGGGG...",
], { ...HULL, g: "#58b98f", G: "#2b6f5c", n: "#dfe8ff" }, 0.55);

/** The fish on the fishing boat, behind its cabin: a bigger pile the fuller its net got, from nothing to all of it. */
const FISH = { s: "#9fd0ee", c: "#eef8ff", w: "#5d7fb8", o: "#ff9a5c", k: "#2b1c33" };
const PILE = ["...s.s..", "..scsw..", ".wcsoos.", ".sscwsc.", "socsswcs", "wsswocsw"];
export const catches = PILE.map((_, i) => both(PILE.slice(PILE.length - 1 - i), FISH, 0.15));

/** The player's own boats (`SPECIALS`, sea.js). */
const specials = {
  // A raft with a bundle of dynamite on it. The spark on its fuse is drawn by view.js.
  dynamite: both([
    "..........kk...",
    ".........k.....",
    "....r.rr.r.....",
    "...rrrrrrrrr...",
    "...rrrrrrrrr...",
    "...cccccccccc..",
    "...rrrrrrrrr...",
    "...rrrrrrrrr...",
    "tttttttttttttt.",
    ".bbbbbbbbbbbb..",
    "..b..b..b..b...",
  ], { k: "#c9b48a", r: "#e0604f", c: "#f3e6b8", t: "#d2a56b", b: "#8a5a3c" }, 0.3),
  rescue: both([
    "......m.......",
    "......moo.....",
    "......m.......",
    "...wwwwww.....",
    "...wkwwkw...l.",
    "...wwwwww...l.",
    "oooooooooooooo",
    ".wwwwwwwwwwww.",
    "..oooooooooo..",
    "...oooooooo...",
  ], { m: "#8a5a3c", o: "#ff7a4a", w: "#fff3e0", k: "#34507e", l: "#ffd257" }, 0.35),
  // Its gold shines in the dark.
  decoy: both([
    "........m......",
    "........mrr....",
    "...ccccpmcp....",
    "...ccccpmcp....",
    "...cccpcmpc....",
    "....cccpmc.....",
    "........m......",
    "..yyy...m.yyy..",
    ".yyyyyy.myyyyy.",
    "hhhhhhhhhhhhhhh",
    ".hyhhyhhyhhyhh.",
    "..hhhhhhhhhhh..",
  ], { m: "#7a4a30", r: "#e0604f", c: "#f6efdc", p: "#b66fb0", y: "#ffd257", h: "#8a5a3c" }, 0.35),
  lightship: both([
    "......mmm......",
    ".....mlllm.....",
    ".....mlllm.....",
    "......mmm......",
    ".......m.......",
    "......mmm......",
    ".......m.......",
    "...wwwwmwwww...",
    "...wkwwmwwkw...",
    "rrrrrrrrrrrrrrr",
    ".rwrwwrwrwwrwr.",
    "..rrrrrrrrrrr..",
    "...rrrrrrrrr...",
  ], { m: "#4a3a52", l: "#ffe9a0", w: "#f3e6d8", k: "#34507e", r: "#d8505a" }, 0.35),
};

// ===== Whoever could move in (people.js) =====
const FOLK = { f: "#f0b48a", k: "#2b1c33", h: "#7a4a30", r: "#e0604f", d: "#8a2f3f", W: "#f6efdc", c: "#f3e6b8", w: "#5d7fb8", o: "#bd8a2c", b: "#8a5a3c", t: "#d2a56b", n: "#5fc0b0", N: "#2f8086", p: "#8f5fb0", P: "#5e3a86", l: "#ffd257", m: "#4a3a52", g: "#ffd257" };
/** The boats of the ones who have their own: a houseboat with a cook in it, and one with a singer under strings of lanterns. */
const guests = {
  cook: { near: both([
    "....mm...........",
    "....mm...........",
    "..rrrrrrrrrrr....",
    ".rrrrrrrrrrrrr...",
    "..WWWWWWWWWWW.WW.",
    "..WllWllWbbWW.WWW",
    "..WllWllWbbWW.ff.",
    "..WWWWWWWbbWWWWWl",
    "ttttttttttttttttt",
    ".bbbbbbbbbbbbbbb.",
    "..bbbbbbbbbbbbb..",
    "...bbbbbbbbbbb...",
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
    "....l...m...l....",
    "...l....m....l...",
    "..l.....m.kkk.l..",
    ".l......m.kfk..l.",
    "l.......m..nn...l",
    "p.......m.nnnn..p",
    "pp......m.nnnn.pp",
    "ppppppppppppppppp",
    ".PgPgPgPgPgPgPgP.",
    "..PPPPPPPPPPPPP..",
    "...PPPPPPPPPPP...",
  ], FOLK, 0.4), far: both([
    ".....m.....",
    "...l.m.l...",
    ".l...m...l.",
    "l....m.k..l",
    "p....m.n..p",
    "ppppppppppp",
    ".PgPgPgPgP.",
    "..PPPPPPP..",
  ], FOLK, 0.4) },
};
/** Everybody, and what they're holding on to in the water, with something on it that glows. `body` is where in the picture they are, and `arm` what they wave with. */
const DRIFTING = {
  carpenter: { body: [3, 0, 6, 7], arm: [2, 4], rows: [
    "....rrr.........",
    "...rrrrr........",
    "...hfkfk........",
    "...hffff....ll..",
    ".....ff.....ll..",
    "...wcwwcf...m...",
    "...wwwww.f..m...",
    "tttttttttttttttt",
    ".bbtbbbbbbtbbbb.",
    "...tttttttttt...",
  ] },
  pirate: { body: [2, 0, 7, 7], arm: [2, 4], rows: [
    "....ddd........",
    "...ddddd.......",
    "..d.fkkk.......",
    "....fffk....ll.",
    ".....ff.....ll.",
    "...rWrWrf...m..",
    "...WrWrW.f..m..",
    "..ttttttttttt..",
    ".tbmbbbbbbbmbt.",
    ".tbmbbbbbbbmbt.",
    "..ttttttttttt..",
  ] },
  balloonist: { body: [2, 3, 5, 7], arm: [1, 6], rows: [
    "..........rrrr.....",
    "........crrrrrcc...",
    ".......ccrrrrrccrr.",
    "...hh..ccrrrrrccrrr",
    "..hhhh.ccrrrrrccrrr",
    "..hkfk.ccrrrrrccrrr",
    "..hfff.ccrrrrrccrrr",
    "....ff.ccrrrrrccrrr",
    "..orrrof..m...m....",
    "..ooooo.f.m..m..ll.",
    ".tttttttttttt...ll.",
    ".btbtbtbtbtbb.mm...",
    ".ttttttttttttt.....",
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
  singer: { body: [1, 0, 6, 7], arm: [0, 4], rows: [
    "..kkkkp.........",
    ".kkkkkpp........",
    ".kkfkfk.....l...",
    ".kkffff....l.l..",
    ".kk.nn....l...l.",
    "..nnnnf..l..m..l",
    "..nnnn.f....m...",
    "pppppppppppppppp",
    ".PgPgPgPgPgPgPg.",
    "...PPPPPPPPPP...",
  ] },
};
/** `raft` is what's left once they've been picked up, and `person` who sits on the boat then. */
export const adriftOn = Object.fromEntries(Object.entries(DRIFTING).map(([who, { body: [x, y, w, h], arm, rows }]) => {
  const inside = (i, j) => i >= x && i < x + w && j >= y && j < y + h, some = (keep) => rows.map((row, j) => [...row].map((k, i) => (keep(i, j, k) ? k : ".")).join(""));
  return [who, { body: [x, y], arm, lamp: Math.max(...rows.map((row) => row.lastIndexOf("ll"))) + 1 || 12, ...both(rows, FOLK, 0.35), raft: both(some((i, j, k) => !inside(i, j) && k !== "f"), FOLK, 0.35), person: both(some(inside).slice(y, y + h).map((row) => row.slice(x, x + w)), FOLK, 0.35) }];
}));

/** A sailboat far out is drawn smaller. */
/** `size` is how far away it is: near, far, or a speck on the horizon, which only the big ship is ever seen as. */
export function boatPicture(boat, size) {
  if (boat.ferry) return ship[size];
  if (boat.pirates) return pirates;
  if (boat.kind) return specials[boat.kind];
  if (boat.who) return guests[boat.who][size === "near" ? "near" : "far"];
  if (boat.fishing) return trawler;
  if (boat.steam) return steamer;
  return sailboats[Math.floor(boat.color * sailboats.length)][size === "near" ? "near" : "far"];
}

// ===== The sea monster =====
// The left half and the middle: the right half is the same, in shadow.
const MONSTER = [
  "........pppp",
  "......pppppp",
  ".....phppppp",
  ".pp..phppppp",
  "p.pp.ppppppp",
  "...p.pyykppp",
  "...p.pyykppp",
  "..pp.ppppppp",
  "..p..ppwkwkw",
  ".pp..ppkkkkk",
  ".p...ppwkwkw",
  ".pp..ppppppp",
  "..pppppppppp",
  "...ppppppppp",
].map((half) => half + [...half.slice(0, -1)].reverse().join("").replace(/h/g, "p").replace(/p/g, (_, i) => (i > 2 ? "s" : "p")));
export const monster = both(MONSTER, { p: "#9a63c9", s: "#6a429c", h: "#d3a8f2", y: "#ffd257", k: "#2b1c33", w: "#f6efdc" }, 0.35);

// ===== The keeper =====
/** One for each keeper there has been, in turn: the next one has another coat. Red is hard to see in front of the tower, so it isn't the second. */
const COATS = [["#ffcf3f", "#d99b22"], ["#5fc0b0", "#2f8086"], ["#e79ab8", "#ab5f8c"], ["#9d86e0", "#67509f"], ["#e0604f", "#a83a44"], ["#f3e6b8", "#bda77a"]];
const FACE = { f: "#f0b48a", e: "#b9795c", k: "#2b1c33", b: "#34507e" };
/** With a dark line around him, but not under his feet: the first coat is as yellow as the windows, and he got lost in front of them (the owner's point, 28 December 2026). */
function inCoats(rows) {
  const wide = ["", ...rows].map((row) => `.${row.padEnd(rows[0].length, ".")}.`), has = (x, y) => (wide[y]?.[x] ?? ".") !== ".";
  const lined = wide.map((row, y) => [...row].map((k, x) => (k === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => has(x + dx, y + dy)) ? "#" : k)).join(""));
  return COATS.map(([y, o]) => sprite(lined, { ...FACE, y, o, "#": "#24152e" }));
}
const keeper = inCoats([
  "...yyyy...",
  "..yyyyyy..",
  ".yyyyyyyy.",
  "..ffkfkf..",
  "..ffffff..",
  "..yyyyyy..",
  ".yyyyyyyo.",
  "ff.yyyyoff",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...bb.bb..",
  "...bb.bb..",
  "..kkk.kkk.",
]);
/** Nodding off: the head hangs, and the eyes are shut. */
const sleepy = inCoats([
  "..........",
  "..yyyy....",
  ".yyyyyy...",
  "yyyyyyyy..",
  ".fefeff...",
  ".ffffyyy..",
  ".yyyyyyyo.",
  ".ffyyyyoo.",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...bb.bb..",
  "...bb.bb..",
  "..kkk.kkk.",
]);
export const siren = both([
  "...pppp.....",
  "..pppppp....",
  "..pffffp....",
  "..pfkfkp....",
  "..pfffff....",
  ".pppfrrf....",
  ".ppffffff...",
  ".ppgggg.ff..",
  "..pffff..f..",
  "...tttt.....",
  "..ttttt...T.",
  "..tttttt.TT.",
  "...TTttttT..",
  ".....TTTT...",
], { p: "#ff8fb0", f: "#ffd9b8", k: "#3a2430", r: "#d8405a", g: "#ffd257", t: "#4fd0b8", T: "#2b8f8a" }, 0.22);
/** The same one with an arm over the eyes. */
export const blinded = both([
  "...pppp.....",
  "..pppppp....",
  "..pffffp....",
  ".ffffffff...",
  "ffffffffff..",
  ".pppfkkf.f..",
  ".ppffffff...",
  ".ppgggg.....",
  "..pffff.....",
  "...tttt.....",
  "..ttttt...T.",
  "..tttttt.TT.",
  "...TTttttT..",
  ".....TTTT...",
], { p: "#ff8fb0", f: "#ffd9b8", k: "#3a2430", g: "#ffd257", t: "#4fd0b8", T: "#2b8f8a" }, 0.22);
/** A fish on its way up, to the right. */
export const leaping = sprite([
  "...ss..",
  "..ssks.",
  ".sssss.",
  "Ssss...",
  "SS.....",
], { s: "#d5ecff", S: "#8fc4e8", k: "#1d1428" });
export const notes = [sprite(["..nn.", "..n.n", "..n..", "nnn..", "nnn.."], { n: "#ffb3d0" }), sprite([".nnnn", ".n..n", ".n..n", "nn.nn", "nn.nn"], { n: "#ffd257" })];

const LEGS = {
  apart: ["..bb..bb..", ".bb....bb.", ".kkk...kkk"],
  together: ["...bbbb...", "...bbbb...", "...kkkkk.."],
};
const standing = [
  "...yyyy...",
  "..yyyyyy..",
  ".yyyyyyyy.",
  "..ffkfkf..",
  "..ffffff..",
  "..yyyyyy..",
  "..yyyyyo..",
  "..yfyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
];
/** Two steps of a walk to the right. */
const walking = [inCoats([...standing, ...LEGS.apart]), inCoats([...standing, ...LEGS.together])];
const waving = inCoats([
  "ff.yyyy.ff",
  ".yyyyyyyy.",
  ".yyyyyyyy.",
  "..ffkfkf..",
  "..ffffff..",
  "..yyyyyy..",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...yyyyo..",
  "...bb.bb..",
  "...bb.bb..",
  "..kkk.kkk.",
]);
/** How this keeper looks, with 1 more at the top and the sides for the line around him, where `homes` is how many have sailed home before. */
export const keeperOf = (homes) => {
  const coat = homes % COATS.length;
  return { still: keeper[coat], sleepy: sleepy[coat], waving: waving[coat], walking: walking.map((step) => step[coat]) };
};

// ===== Killer whales =====
// Its fin is tall and leans back, and the white by its eye always shows. With less of it out of the water, it looked like one more rock.
const WHALE = { k: "#262b57", e: "#93a8e2", s: "#7f88ad", w: "#ffffff" }, whale = (rows) => ({ lit: sprite(rows, { ...WHALE, k: "#15172f", e: "#4a5580" }), dark: sprite(rows, WHALE) });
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
/** Its edge and what's inside it in the dark, and in the light its edge, its bright side, its other side and the lines in that. */
const STONE = {
  bare: { dark: ["#262a5c", "#1a1d49"], lit: ["#d9cdb0", "#a08d8a", "#6c6380", "#5b5474"], tall: 1.5 },
  snow: { dark: ["#a9bce4", "#1a1d49"], lit: ["#ffffff", "#a08d8a", "#6c6380", "#5b5474"], tall: 1.5 },
  berg: { dark: ["#dfeaff", "#8ba4d8"], lit: ["#ffffff", "#e3f6fb", "#a9d8e8", "#86c1d8"], tall: 2.3 },
};
function newRock(r, kind) {
  const { dark: [darkEdge, inside], lit: [litEdge, bright, side, line], tall } = STONE[kind], high = Math.ceil(r * tall) + (kind === "bare" ? Math.floor(r / 2) : 3);
  const dark = paper(r * 2 + 3, high), lit = paper(r * 2 + 3, high);
  const [left, right] = [-0.5 + Math.random() * 0.4, 0.2 + Math.random() * 0.4];
  for (let i = -r; i <= r; i++) {
    const t = i / r, peaks = Math.max(0, (1 - Math.abs(t - left) * 1.2) * 0.8, 1 - Math.abs(t - right) * 1.35);
    const height = Math.round(r * tall * peaks + 2 * (1 - t * t));
    for (let j = 0; j < height; j++) {
      const edge = j >= height - 2;
      dark.fillStyle = edge ? darkEdge : inside;
      lit.fillStyle = edge ? litEdge : t > right - 0.05 ? bright : j % 3 ? side : line;
      for (const p of [dark, lit]) p.fillRect(i + r + 1, high - 1 - j, 1, 1);
    }
  }
  return { dark: dark.canvas, lit: lit.canvas };
}

// ===== What's on the buttons =====
const INK = { r: "#e0604f", d: "#8a2f3f", t: "#d2a56b", b: "#a87a45", g: "#ffd257", o: "#bd8a2c", c: "#f3e6b8", s: "#8fc4e8", w: "#5d7fb8", m: "#6c6380", n: "#5fc0b0" };
const icon = (rows) => {
  const dots = rows.flatMap((row, y) => [...row].map((k, x) => (INK[k] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${INK[k]}"/>` : "")));
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true">${dots.join("")}</svg>`;
};
const DYNAMITE = icon([".......gg...", "......c..g..", ".....c......", "..rrrrrrrr..", "..rrrrrrrr..", "..cccccccc..", "..rrrrrrrr..", "tttttttttttt", ".bbbbbbbbbb.", "ss..ss..ss.."]);

export const ICONS = {
  oil: icon(["...dddd.....", "...d..d....r", ".rrrrrrr..rr", ".rrrrrrr.rr.", ".rrrrrrrrr..", ".rcrrrrrr...", ".rcrrrrr....", ".rcrrrrd....", ".rrrrrdd....", ".ddddddd...."]),
  rope: icon(["...tttttt...", "..tbbbbbbt..", ".tb......bt.", ".tb.tttt.bt.", ".tb.t..t.bt.", ".tb.tttt.bt.", ".tb......bt.", "..tbbbbbbt..", "...ttttttt..", ".........tt."]),
  key: icon(["..gggg......", ".gg..gg.....", ".g....g.....", ".gg..ggggggg", "..gggg..o.oo", "........o..o", "............"]),
  bell: icon(["....gg....", "...gggg...", "..gcgggg..", "..gcgggg..", "..gcgggg..", "..gcgggo..", ".gcggggoo.", "gggggggggg", "oooooooooo", "....oo...."]),
  crate: icon(["tttttttttt", "tbbbbbbbbt", "tbtbbbbtbt", "tbbtbbtbbt", "tbbbttbbbt", "tbbbttbbbt", "tbbtbbtbbt", "tbtbbbbtbt", "tbbbbbbbbt", "tttttttttt"]),
  narrow: icon(["............", "..........gg", "rr....gggggg", "rrgggggggccg", "rrgggggccccc", "rrgggggggccg", "rr....gggggg", "..........gg", "............"]),
  sound: icon(["...c...c...", "..cc....c..", "cccc..c..c.", "cccc...c.c.", "cccc...c.c.", "cccc..c..c.", "..cc....c..", "...c...c..."]),
  quiet: icon(["...c.......", "..cc.r...r.", "cccc..r.r..", "cccc...r...", "cccc..r.r..", "cccc.r...r.", "..cc.......", "...c......."]),
  pause: icon(["ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc", "ccc..ccc"]),
};
/** One for each danger in a forecast (forecasts.js). */
export const DANGER_ICONS = {
  monsters: icon(["...nnn......", "..nn.nn.....", "..n...n..nn.", ".....nn.nn.n", "....nn..n...", "...nn..nn...", "...nn..nn...", "...nnn.nnn..", "ss.nnn.nnn.s", "..ss..ss..ss"]),
  pirates: icon(["..cccccc..", ".cccccccc.", ".c..cc..c.", ".c..cc..c.", ".ccc..ccc.", "..cccccc..", "..c.cc.c..", "tt......tt", "..tt..tt..", "....tt....", "..tt..tt..", "tt......tt"]),
  doze: icon(["......ccccc", ".........c.", "........c..", ".......c...", "......ccccc", ".cccc......", "...c.......", "..c........", ".cccc......"]),
  wind: icon(["......sss...", ".....s...s..", ".........s..", "sssssssss...", "............", "ssssssssssss", "...........s", "..ssssss...s", "........s.s.", "......ss...."]),
  sirens: icon(["......gggg", "...ggggggg", "...ggg...g", "...g.....g", "...g.....g", "...g...ggg", ".ggg..gggg", "gggg..ggg.", "ggg......."]),
  fog: icon(["...cccccc...", ".cccccccccc.", "............", "ssssssssss..", "..ssssssssss", "............", "cccccccc....", "...ccccccccc", "............", ".ssssssss..."]),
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
  lightship: icon(["....gggg....", "....gccg....", "....gggg....", ".....cc.....", "...cccccc...", ".....cc.....", "rrrrrrrrrrrr", ".rccrccrccr.", "..rrrrrrrr..", "ss..ss..ss.."]),
};
