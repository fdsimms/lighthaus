// The small pictures that only the day needs. Each letter is a color.
import { DANGER_ICONS, ICONS, sprite } from "./pictures.js";

const INK = { r: "#e0604f", d: "#8a2f3f", t: "#d2a56b", b: "#a87a45", g: "#ffd257", o: "#bd8a2c", c: "#f3e6b8", s: "#8fc4e8", w: "#5d7fb8", m: "#6c6380", n: "#5fc0b0", G: "#6ab85c", k: "#2b1c33", f: "#f0b48a", h: "#8f6044", W: "#ffffff", p: "#ff9db4", i: "#aab4c8", I: "#77819c",
  // Darker sides, brighter ones, and what's only on somebody's clothes.
  e: "#cf8d6c", v: "#3f5a8a", N: "#2f8086", M: "#4c4560", u: "#d3c8dc", R: "#ff8a70", L: "#b4d090", l: "#7fa868", D: "#4c7048", S: "#d8996c", K: "#54346a",
  // The carpenter's curls, and the pirate's skin and her braid.
  q: "#dd6a34", Q: "#a8432a", B: "#b9805a", E: "#8f5d46", z: "#e2e8f2", Z: "#98a3bb" };
const svg = (rows) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true">${rows.flatMap((row, y) => [...row].map((k, x) => (INK[k] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${INK[k]}"/>` : ""))).join("")}</svg>`;
const drawn = (rows, round) => sprite(rows, INK, 0, round), flat = (color) => color;

const FISH = ["............", "....sss.....", "..ssssss..ss", ".scssssssss.", ".kssssssssw.", "sssssssssss.", "..wwwwww..ww", "....www.....", "............"];
const PLANK = ["..........tt", "........tttb", "......tttbb.", "....tttbb...", "..tttbb.....", "tttkb.......", "tbb........."];
const IRON = ["..iiii....", ".iiiiii...", ".ii..iiI..", ".....iiI..", "....iiI...", "iiiiiiiii.", "IiiiiiiiI.", ".IIIIIII.."];
const GLASS = ["...rrrr...", "..rppprr..", ".rpprrrrr.", ".rprrrrrr.", ".rrrrrrrd.", ".rrrrrrdd.", "..rrrrdd..", "...dddd..."];
const BOTTLE = ["........tt", ".......nn.", "......nn..", "..nnnnn...", ".nccccn...", "nccccnn...", "ncccnn....", "nnnnn.....", ".nnn......"];
/** For the buttons, by what there is to do (JOBS, day.js), and for what's found on the beach (STUFF). */
export const icons = {
  sun: svg(["....g....", ".g..g..g.", "..ggggg..", "..gcggg..", "ggggggggg", "..ggggg..", "..ggggg..", ".g..g..g.", "....g...."]),
  dock: svg(FISH),
  lighthouse: svg(["....k.......", "...rrr......", "..rrrrr.....", "..cgggc..W..", "..cgggc.WWW.", "..cgggc..W..", ".mmmmmmm....", "..ccccc.....", "..rrrrr..W..", "..ccccc.WWW.", ".rrrrrrr.W..", ".ccccccc...."]),
  rocks: svg(["....kkkk....", "...k....k...", "...rrrrrr...", "..rrrrrrrr..", "...gggggg...", "...ggcCgg...", "...gcccgg...", "...gggggg...", "..rrrrrrrr..", "...rrrrrr...", "............", "............"]),
  camp: svg(["......r.....", ".....rr.....", ".....rgr....", "....rggr.r..", "...rrggrrr..", "...rgggggr..", "..rrgccggr..", "..rggcccgr..", "...rgcccr...", ".bb.gccg.bb.", "..ttbbbbtt..", ".bbtt..ttbb."]),
  garden: svg(["...g.g.g..", "..gggggg..", ".gghhhhgg.", "..ghhhhg..", ".gghhhhgg.", "..gggggg..", "...gGGg...", "..G.GG....", ".GGGGG.GG.", "....GGGG..", "....GG...."]),
  shed: svg(["..iiiii.....", ".iiiiiii....", ".IIIIIIiii..", "....tt......", "....tt......", "....tt......", "tttttttttttt", "bbbbbbbbbbbb", ".bb......bb.", ".bb......bb."]),
  puffins: svg(["...k........", "..WWWkWWW...", ".WWWWWWWWW..", ".WkWWWWWkW..", ".WWWWWvvrr..", ".kWWWWvgrrr.", ".kkWWWvggg..", "..kkkkkk....", ".kkWWWWWk...", ".kkWWWWWk...", "..kWWWWk....", "...R..R....."]),
  beach: svg(["......tt....", "....ttb.....", "..ttb....pp.", ".tb.....pppp", "..........p.", "cccccccccccc", "cctccccctccc", "ssscccccccss", ".sssssssss..", "...WWWWW...."]),
  plank: svg(PLANK), iron: svg(IRON), glass: svg(GLASS), bottle: svg(BOTTLE), rope: ICONS.rope,
};
/** What's broken in the ruined lighthouse (ruin.js), and the lighthouse itself, for its button. */
export const wrecks = {
  lens: svg(["....cccc....", "..ccssssWc..", ".cssssskssc.", ".cssssksssc.", "csssskksssWc", "csssssskkssc", "cssssskksssc", "cssskksssssc", ".csskssssdc.", ".cwsksssswc.", "..ccwwwwcc..", "....cccc...."]),
  gears: svg(["....hhhh....", ".hh.hoohh.h.", ".hhhohhohhh.", "..hohhhhoh..", "hhohhkkhhohh", "hohhkkkkhhoh", "hhhhkkkkhhbh", "hhohhkkhhobh", "..hohhhhbh..", ".hhhhhbbhhh.", ".h..hhhb.hh.", "....hhhh...."]),
  tank: svg(["...mmmmmm...", "..miiiiiIm..", "..miiiiiIm..", "..mmmmmmmm..", "..miiiiiIm..", "..miihiiIm..", "..mihkiiIm..", "..mmkmmmmm..", "..miikiiIm..", "...mmkmmm...", "....kk......", ".kkkkkkkk..."]),
  dock: svg(["............", "tt.........t", "tttb....tttt", "bbtttb..bbbb", ".b...b....b.", ".b..tt....b.", ".b..bb....b.", ".b...t....b.", "sbs..b..ssbs", ".ssss..ssss.", "..ssss..ss..", "............"]),
  tower: svg(["....k.......", "...r.r......", "..rr.rr.....", "..csk.c.....", "..ck.gc.....", "..cgk.c.....", ".mmm.mm.....", "..ccbcc.....", "..rkrbr..G..", "..cbkcc.GG..", ".rrrkbr.GGG.", ".cbckcc.GG.G"]),
};
export const finds = { plank: drawn(["........tt", ".....ttttb", "..tttttbb.", "ttttkbb...", "tbbb......"]), rope: drawn(["..tttt...", ".tbbbbt..", "tb.tt.bt.", "tb.tt.bt.", ".tbbbbttt", "..tttt..."]), iron: drawn(IRON), glass: drawn(GLASS), bottle: drawn(BOTTLE),
  // What belongs to the people in the village (village.js).
  ladle: drawn(["ii........", ".ii.......", "..ii......", "...iiiii..", "...IiiiI..", "....III..."]), level: drawn(["gggggggggg", "gootGGtoog", "oooooooooo"]), spyglass: drawn([".......ss", "....ggoss", ".ttgooo..", "ttboo....", "bb......."]),
  hat: drawn(["..WWWu...", ".WWWWWuu.", ".uWWuWWu.", "..rrrrr..", "..uuuuu.."]), oar: drawn(["..........tt", ".........ttt", ".......tttb.", ".....ttbb...", "...ttb......", "ttt........."]), boot: drawn([".hhhh...", ".hkhh...", ".hhhh...", ".hhhhhh.", "khhhhhhh", "kkkkkkkk"]),
};
export const fish = drawn(["...ss..", "..ssss.s", ".kssssss", "..wwww.w"].map((r) => r.padEnd(8, ".")));
export const heart = drawn([".rr.rr.", "rprrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], flat);
export const flower = [drawn(["..g.g..", ".ggggg.", "gghhhgg", ".ghkhg.", "gghhhgg", ".ggggg.", "..g.g.."]), drawn([".GG.", "GGGG"])];
export const gull = [drawn(["WW...WW", "..WiW..", "...k..."]), drawn(["...i...", ".WWWWW.", "W..k..W"])];
export const crab = drawn(["r.....r", "rr...rr", ".rkrkr.", ".rrrrr.", "r.r.r.r"]);
export const cat = [drawn(["o...o......", "ooooo......", "okoko...oo.", "oopoohoho.o", ".oocoohoho.", ".ooooooooo.", ".oo.oo.oo.."]), drawn(["...........", "...........", "o...o......", "ooooohohoo.", "okoko.hohoh", "oopoooooooo", ".ooooooooo."])];
/** The people who live here (people.js), from head to foot. The first rows are their face. */
const FOLK = {
  cook: ["...WWWWu..", "..WWWWWWu.", "..WuWuWWu.", "...uuuuu..", "...fkfke..", "...pfffe..", "...hhhhh..", "..RrWWWrd.", ".RrWoWWWrd", ".RrWoWWurd", ".ffWWWWuff", "...WWWWu..", "...mM.mM..", "...mM.mM..", "...kk.kk.."],
  // A round face in a cloud of ginger curls, and a long one with a silver braid: nobody should take one of these two for the other (the owner, 1 January 2027).
  carpenter: ["..LLlll...", ".Lllllll..", ".LllDDDDD.", "ggqfkfkq..", "qqqffffeqq", "qQqpffpeqQ", "QqQ.ffe.qQ", ".Qcwccwcq.", ".ffwwwvff.", "...bobb...", "...wwwv...", "...wv.wv..", "...wv.wv..", "...bb.bb.."],
  pirate: ["...ddddd..", "..dWddWdd.", ".ddddddddd", "d.zBkBkkZ.", "..zBBBkkZ.", "..ZpBBEZ..", "..z.BE....", "..ZWWWWu..", ".rzrrrrrd.", ".BZWWWWuB.", ".BrrrrrdB.", "...kkgkk..", "...mM.mM..", "..kkk.kkk."],
  balloonist: ["...hhhhh..", "..hhhhhhh.", "..hsWhsWh.", "..hhfffhh.", "...fkfke..", "...pfffe..", "..Rrrrrrd.", "..ooorRooo", ".ooooRooo.", ".ffoocooff", "..obbbbbo.", "...bb.bb..", "...bb.bb..", "...kk.kk.."],
  singer: ["...KkKk...", "..kkKkkk..", ".ppkKkKkk.", ".pgkkkkkk.", "..SkSkSkk.", "..SSSSSkk.", "...rrS....", ".WWWSSWWWu", "WWnnSnNWWu", ".SWnnnNWS.", ".WgggggoW.", "..nnNnnNN.", "..nnNnnNN.", ".nNnnNnnNN"],
};
/** Two of each: standing, and in the middle of a step. */
export const folk = Object.fromEntries(Object.entries(FOLK).map(([who, rows]) => [who, [drawn(rows), drawn([...rows.slice(0, -2), rows.at(-1).replace(/^(.*)(kkk|kk|bb)(.*)$/, "$1$2$3"), "....kk...."])]]));
/** For the list at the camp. */
export const faces = { sailor: svg(["..wwwwww..", ".wwwwwwww.", ".kkkkkkkk.", ".ffffffff.", ".fkffffkf.", ".ffffffff.", ".hhffffhh.", ".hhhkkhhh.", "..hhhhhh..", ".ccwwwwcc."]), ...Object.fromEntries(Object.entries(FOLK).map(([who, rows]) => [who, svg([...rows.slice(0, 9), "..........".slice(0, 10)].slice(0, 10))])) };
/** What each of them has brought along, for where they are by day. */
const STRIPES = ["r", "r", "c", "c", "r", "r", "c", "c"];
/** The balloon, half full, with patches on it, and the basket under it. */
export const balloon = (() => {
  const wide = 27, rows = [];
  for (let y = 0; y < 27; y++) {
    const half = y < 14 ? Math.sqrt(1 - ((13 - y) / 13.5) ** 2) * 13 : 13 - (y - 14) * 0.78;
    rows.push(Array.from({ length: wide }, (_, x) => { const off = (x - 13) / (half || 1); return Math.abs(off) > 1 ? "." : off > 0.72 ? "d" : STRIPES[Math.floor((off + 1) * 3.99)]; }).join(""));
  }
  const put = (x, y, w, h, k) => { for (let j = y; j < y + h; j++) rows[j] = rows[j].slice(0, x) + k.repeat(w) + rows[j].slice(x + w); };
  put(6, 8, 4, 4, "n"); put(16, 15, 3, 3, "w"); put(12, 3, 3, 2, "o");
  for (const line of ["..........t.....t..........", "..........t.....t..........", ".........bbbbbbbbb.........", ".........tbtbtbtbt.........", ".........btbtbtbtb.........", ".........bbbbbbbbb........."]) rows.push(line);
  return drawn(rows);
})();
const SAILOR = ["..wwwww...", ".wwvwvwv..", ".kkkkkkk..", "..fkfke...", "..pfffe...", "..hhhhh...", "..chhhcc..", ".cwwwwwvc.", ".fccccccf.", "..wwwwwv..", "..cccccc.."];
export const sailor = { standing: drawn([...SAILOR, "..mm.mm...", "..mm.mm...", "..kk.kk..."]), sitting: drawn([...SAILOR, ".mmmmm....", ".mm.......", "kkk......."]) };
