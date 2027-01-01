// How the puffins (puffins.js) look: by day at their burrows in the cliff, where the keeper feeds them from the top, and at night over the place that something is about to come to.
import { box } from "./brush.js";
import { burrowsOf } from "./dayplace.js";
import { fine } from "./fine.js";
import { sprite } from "./pictures.js";
import { FLOCK } from "./puffins.js";
import { calm } from "./settings.js";

/** One that stands, and one that's asleep. The ones on the lighthouse's perch are the same kind (keepsakeart.js). */
export const PUFFIN = ["..kkk...", ".kwwwbr.", ".kwkwborr", ".kkwwyor", "..kkkk..", ".kkwwwk.", ".kkwwwk.", "..kwww..", "..O.O..."].map((row) => row.padEnd(9, "."));
export const ASLEEP = [".........", ".........", "..kkkk...", ".kkkkkk..", ".kkwwbrk.", ".kkwwwok.", ".kkwwwk..", "..kwww...", "..OO....."];
export const PUFFINS = { k: "#2e2b48", w: "#fbf6ea", b: "#5a7fc0", y: "#ffd257", o: "#ff9a3d", r: "#e8503c", O: "#ff8a3d" };
/** With as many little fish across the beak as will fit, which is what puffins are known for. */
const FULL = PUFFIN.map((row, y) => ({ 2: ".kwkwborr..", 3: ".kkwwyorss.", 4: "..kkkssfss.", 5: ".kkwwfkfsf.", 6: ".kkwwwkf.f." })[y] ?? row.padEnd(11, "."));
const LOOKS_UP = ["..kkk.r..", ".kwwkbor.", ".kwkwbo..", ".kkwww...", ...PUFFIN.slice(4)];
/** From the side, with the wings up, level and down. K is an eye. */
const FLYING = [
  ["...kk.......", "...kkk.kkk..", "....kkkwwwb.", "..kkkkkwKwor", "OkkkwwwwwyoR", ".OOwwwwww...", "....wwww....", "............"],
  ["............", ".......kkk..", "..kkkkkwwwb.", ".kkkkkkwKwor", "OkkkkwwwwyoR", ".OOwwwwww...", "....wwww....", "............"],
  ["............", ".......kkk..", "...kkkkwwwb.", "..kkkkkwKwor", "OkkkkkwwwyoR", ".OOkkkwww...", "...kkkww....", "...kk......."],
];
/** What's dark on them is lighter at night, or only their bellies could be seen. */
const AT_NIGHT = { ...PUFFINS, k: "#5a6aa6", w: "#f4f7ff", K: "#1a1838", R: "#ff6a50" }, SILVER = { s: "#dff0fa", f: "#8fc4e8" }, EDGE = "#1a1838";

/** With a dark line around it. */
function lined(rows, colors) {
  const wide = ["", ...rows, ""].map((row) => `.${row.padEnd(rows[0].length, ".")}.`), has = (x, y) => (wide[y]?.[x] ?? ".") !== ".";
  return sprite(wide.map((row, y) => [...row].map((k, x) => (k === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => has(x + dx, y + dy)) ? "#" : k)).join("")), { ...colors, "#": EDGE }, 0, (color) => color);
}
const stands = lined(PUFFIN, PUFFINS), full = lined(FULL, { ...PUFFINS, ...SILVER }), looksUp = lined(LOOKS_UP, PUFFINS), flies = FLYING.map((rows) => lined(rows, AT_NIGHT));
const little = sprite(["ss..s", ".ffss", "ss..s"], SILVER, 0, (color) => color);

function put(p, picture, x, y, left = false) {
  const { width: w, height: h } = picture;
  p.save();
  p.translate(fine(x), fine(y));
  if (left) p.scale(-1, 1);
  p.drawImage(picture, -(w >> 1), -h + 1);
  p.restore();
}

// ===== By day =====
/** When he throws each of them something, in seconds since he started, and how long it's in the air. */
export const THROWS = [0.7, 1.25, 1.8, 2.35, 2.9], FALLS = 0.5;
const ROCK = { light: "#c9bfd9", side: "#7d7196", dark: "#4d4368", hole: "#4a3a52", deep: "#382a44" }, GRASS = ["#7cc062", "#5da554"], WHITE = "#e6e0ee";
/** A hole in the rock for each of them, with a ledge in front. What birds leave on a cliff has run down from it. */
export function drawBurrows(p, isle) {
  burrowsOf(isle).forEach(({ x, y }, i) => {
    const hole = x - 9;
    // The hole, round at the top, with its left edge in the light.
    for (const [dx, up, wide] of [[-4, 7, 8], [-3, 9, 6], [-2, 10, 4]]) box(p, ROCK.dark, hole + dx - 1, y - up, wide + 2, up);
    for (const [dx, up, wide] of [[-4, 6, 8], [-3, 8, 6], [-2, 9, 4]]) box(p, ROCK.hole, hole + dx, y - up, wide, up);
    box(p, ROCK.deep, hole - 3, y - 5, 5, 5);
    box(p, ROCK.deep, hole - 2, y - 7, 3, 2);
    box(p, ROCK.light, hole - 5, y - 6, 1, 6);
    box(p, ROCK.light, hole - 4, y - 8, 1, 2);
    // The ledge sticks out, so it's light on top and has a shadow under it.
    box(p, ROCK.light, x - 14, y, 22, 1);
    box(p, ROCK.side, x - 14, y + 1, 22, 1);
    box(p, ROCK.side, x - 12, y + 2, 17, 1);
    box(p, ROCK.dark, x - 13, y + 3 - (i % 2), 4, 1);
    box(p, ROCK.dark, x - 9, y + 3, 14, 1);
    for (const [dx, long] of [[-3 + (i % 3), 3], [1 + (i % 2), 2], [5, 4 - (i % 3)]]) box(p, WHITE, x + dx, y + 1, 1, long);
    // And a bit of green at the end of it.
    const end = i % 2 ? x + 5 : x - 14;
    for (let j = 0; j < 3; j++) box(p, GRASS[j % 2], end + j, y - 1 - (j === 1 ? 1 : 0), 1, 2 + (j === 1 ? 1 : 0));
  });
}
/** `scene` is the one in which he feeds them, `fed` whether he has, and `from` where his hand is. */
export function drawPuffins(p, isle, { scene, fed, from }, t) {
  const now = scene?.t ?? -1, still = calm.matches;
  burrowsOf(isle).forEach(({ x, y }, i) => {
    const since = now - THROWS[i], has = fed || since > FALLS, looks = scene && !has && now > THROWS[i] - 0.5;
    // It jumps for the fish, and with a full beak it hops up and down for a bit.
    const hop = still ? 0 : since > 0 && since < FALLS * 1.5 ? Math.sin(Math.min(1, since / (FALLS * 1.5)) * Math.PI) * 6 : scene && !has ? Math.abs(Math.sin(now * 7 + i * 1.7)) * 2 : 0;
    // They look around, each in its own time, and at him when there's fish.
    const turned = scene ? !has && x > from.x : !still && Math.sin(t * 0.5 + i * 2.1) > 0.35;
    put(p, has ? full : looks ? looksUp : stands, x, y - hop, turned);
    if (since > 0 && since < FALLS) {
      const f = since / FALLS;
      put(p, little, from.x + (x + 3 - from.x) * f, from.y + (y - 9 - from.y) * f - Math.sin(f * Math.PI) * 9, true);
    }
  });
}

// ===== At night =====
/** How wide they circle, and how high over the water. */
const WIDE = 21, DEEP = 8, HIGH = 19;
/** How fast they go around, in turns a second. */
const TURNS = 0.42;
/** Where each of them is. They're in a loose bunch on the way, and in a ring once they're there. */
export function flockAt({ x, y, near, over, t }) {
  const still = calm.matches, ring = near * near * (3 - 2 * near), going = over && over.x < x ? -1 : 1;
  return Array.from({ length: FLOCK }, (_, i) => {
    const a = (i / FLOCK + (still ? 0.05 : t * TURNS)) * Math.PI * 2, bunch = { x: -going * (Math.abs(i - 2) * 11 - 8), y: (i - 2) * 8 };
    const at = { x: Math.cos(a) * WIDE * ring + bunch.x * (1 - ring), y: Math.sin(a) * DEEP * ring + bunch.y * (1 - ring) };
    const bob = still ? 0 : Math.sin(t * 5 + i * 2) * 0.8;
    // Around in a ring, the ones in front fly to the left.
    return { x: x + at.x, y: y - HIGH + at.y + bob, ground: y + at.y * 0.9, left: ring > 0.5 ? Math.sin(a) > 0 : going < 0, wing: still ? 1 : [0, 1, 2, 1][Math.floor(t * 13 + i * 1.3) % 4] };
  }).sort((a, b) => a.y - b.y);
}
export function drawFlock(p, { flock, place }) {
  if (!flock?.out) return;
  const all = flockAt(flock);
  // Their bellies shine on the water under them, which is where to stay away from.
  if (flock.near > 0.1) for (const { x, ground: y } of all) {
    p.globalAlpha = 0.75 * flock.near;
    box(p, "#a9c4f2", Math.round(x) - 2, Math.round(y), 5, 1);
    box(p, "#7f9fdc", Math.round(x) - 1, Math.round(y) + 1, 3, 1);
  }
  p.globalAlpha = 1;
  for (const { x, y, left, wing } of all) if (x > -9 && x < place.W + 9) put(p, flies[wing], x, y + 4, left);
}
