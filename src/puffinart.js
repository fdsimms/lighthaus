// How the puffins (puffins.js) look: by day at their burrows in the cliff, where the keeper feeds them from the top, and at night over the place that something is about to come to.
import { box } from "./brush.js";
import { burrowsOf } from "./dayplace.js";
import { fine } from "./fine.js";
import { sprite } from "./pictures.js";
import { FLOCK } from "./puffins.js";
import { calm } from "./settings.js";

// They're lovable idiots (the owner, 1 January 2027: "i want the puffins to have a better vibe. like lovable idiots"), and not the grim lookouts that they were at first: two big round eyes that never
// look the same way, and nothing behind them. They fly to where danger is because they have no idea that it's dangerous, and it surprises them every time.
/** One that stands. `near` and `far` are where its pupils are in its two eyes, across and down. */
function looking(near, far) {
  const rows = ["...k.......", "..eee.ee...", ".eeeeeeee..", ".eeeekeee..", ".eeeebbrr..", ".kgggwbyrr.", ".kwwwwbyoo.", "..kkkkk....", ".kkwwwwk...", ".kkwwwwk...", "..kwwww....", "...O.O....."].map((row) => [...row]);
  rows[1 + near[1]][1 + near[0]] = rows[1 + far[1]][6 + far[0]] = "p";
  return rows.map((row) => row.join(""));
}
/** Where their eyes go, each in its own time. */
const STARES = [[[1, 1], [1, 2]], [[2, 2], [1, 1]], [[1, 2], [2, 1]], [[2, 1], [0, 1]]].map(([near, far]) => looking(near, far));
/** One that stands, and one that's asleep. The ones on the lighthouse's perch are the same kind (keepsakeart.js). */
export const PUFFIN = STARES[1];
export const ASLEEP = ["...........", "...........", "...k.......", "..ddd.dd...", ".ddddkdd...", ".kkkkkkkbr.", ".kwwwwwbyo.", ".kkkkkkk...", ".kkwwwwk...", ".kkwwwwk...", "..kwwww....", "..OO......."];
export const PUFFINS = { k: "#2e2b48", w: "#fbf6ea", b: "#5a7fc0", y: "#ffd257", o: "#ff9a3d", r: "#e8503c", O: "#ff8a3d", e: "#ffffff", p: "#1a1030", g: "#b4a9c4", d: "#8f8ab2" };
/** With as many little fish across the beak as will fit, which is what puffins are known for. */
const stuffed = (rows) => rows.map((row, y) => { const fish = { 6: ".......sssss", 7: "......fssfss", 8: "......fsf.fs", 9: "......f.s..f" }[y] ?? ""; return [...row.padEnd(12, ".")].map((k, x) => ((fish[x] ?? ".") === "." ? k : fish[x])).join(""); });
/** The one that can't find its fish. */
const wearing = (rows) => ["...sssss...s..", ".spssssssss...", "..fffffff..f..", ...rows.slice(1).map((row) => `..${row}.`)];
/** From the side, with the wings up, level and down. */
const FLYING = [
  ["...kk.ee.....", "...kkeeee.....", "....keepe....", "..kkkeeeebrr.", "OkkkkkggwbyrR", ".OOwwwwwww...", "....wwwww....", "............."],
  [".......ee....", "......eeee...", "......eeep...", ".kkkkkeeeebrr", "OkkkkkggwbyrR", ".OOwwwwwww...", "....wwwww....", "............."],
  [".......ee....", "......epee...", "......eeee...", "..kkkkeeeebrr", "OkkkkkggwbyrR", ".OOkkkwwww...", "...kkkwww....", "...kk........"],
].map((rows) => rows.map((row) => row.slice(0, 13)));
/** What's dark on them is lighter at night, or only their bellies could be seen. */
const AT_NIGHT = { ...PUFFINS, k: "#5a6aa6", w: "#e6ecff", g: "#8fa0d0", R: "#ff6a50" }, SILVER = { s: "#dff0fa", f: "#8fc4e8" }, EDGE = "#1a1838";

/** With a dark line around it. */
function lined(rows, colors) {
  const wide = ["", ...rows, ""].map((row) => `.${row.padEnd(rows[0].length, ".")}.`), has = (x, y) => (wide[y]?.[x] ?? ".") !== ".";
  return sprite(wide.map((row, y) => [...row].map((k, x) => (k === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => has(x + dx, y + dy)) ? "#" : k)).join("")), { ...colors, "#": EDGE }, 0, (color) => color);
}
const pictures = (change) => STARES.map((rows) => lined(change(rows), { ...PUFFINS, ...SILVER })), stands = pictures((rows) => rows), full = pictures(stuffed), hats = pictures(wearing), flies = FLYING.map((rows) => lined(rows, AT_NIGHT));
const little = sprite(["ss..s", ".ffss", "ss..s"], SILVER, 0, (color) => color);

function put(p, picture, x, y, left = false, over = false) {
  const { width: w, height: h } = picture;
  p.save();
  p.translate(fine(x), fine(y));
  if (left) p.scale(-1, 1);
  if (over) p.translate(0, 2 - h), p.scale(1, -1);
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
/** The one that never opens its beak in time. Its fish ends up on its head, where it'll never think of looking. */
export const MISSES = 4;
/** `scene` is the one in which he feeds them, `fed` whether he has, and `from` where his hand is. */
export function drawPuffins(p, isle, { scene, fed, from }, t) {
  const now = scene?.t ?? -1, still = calm.matches;
  burrowsOf(isle).forEach(({ x, y }, i) => {
    const since = now - THROWS[i], has = fed || since > FALLS, lost = i === MISSES;
    // It jumps for the fish, and with a full beak it hops up and down for a bit. The one that misses it doesn't move at all, and then it looks for it everywhere.
    const hop = still || (lost && scene) ? 0 : since > 0 && since < FALLS * 1.5 ? Math.sin(Math.min(1, since / (FALLS * 1.5)) * Math.PI) * 6 : scene && !has ? Math.abs(Math.sin(now * 7 + i * 1.7)) * 2 : 0;
    // They look around, each in its own time, and at him when there's fish.
    const turned = lost && has && !still ? Math.sin((scene ? now * 5 : t * 0.9) + i) > 0 : scene ? !has && x > from.x : !still && Math.sin(t * 0.5 + i * 2.1) > 0.35;
    const stare = still ? i % STARES.length : Math.floor(t * 0.7 + i * 1.37) % STARES.length;
    put(p, (has ? (lost ? hats : full) : stands)[stare], x, y - hop, turned);
    if (since > 0 && since < FALLS) {
      const f = since / FALLS, high = lost ? 13 : 8;
      put(p, little, from.x + (x + (lost ? 0 : 3) - from.x) * f, from.y + (y - high - from.y) * f - Math.sin(f * Math.PI) * 9, true);
    }
  });
}

// ===== At night =====
/** How wide they circle, and how high over the water. */
const WIDE = 21, DEEP = 8, HIGH = 19;
/** How fast they go around, in turns a second. */
const TURNS = 0.42;
/** The one that goes around the other way, and the one that hasn't noticed that it's upside down. */
const BACKWARD = 3, UPSIDE_DOWN = 1;
/** Where each of them is. They're in a loose bunch on the way, and in a ring once they're there. When something really comes up they get a fright (`flock.fright`), every time. */
export function flockAt({ x, y, near, over, t, fright = 0 }) {
  const still = calm.matches, ring = near * near * (3 - 2 * near), going = over && over.x < x ? -1 : 1, gone = 1 - fright, jumps = fright > 0 ? Math.min(1, gone * 7) * Math.min(1, fright * 2.2) : 0;
  return Array.from({ length: FLOCK }, (_, i) => {
    const back = i === BACKWARD, a = (i / FLOCK + (still ? 0.05 : t * TURNS * (back ? -1 : 1))) * Math.PI * 2, bunch = { x: -going * (Math.abs(i - 2) * 11 - 8), y: (i - 2) * 8 };
    const wide = WIDE * (1 + jumps * 0.55) * ring, at = { x: Math.cos(a) * wide + bunch.x * (1 - ring), y: Math.sin(a) * DEEP * ring + bunch.y * (1 - ring) };
    const bob = still ? 0 : Math.sin(t * 5 + i * 2) * 0.8 + jumps * Math.sin(t * 31 + i * 2) * 1.2, high = jumps * (9 + (i % 3) * 4);
    // Around in a ring, the ones in front fly to the left.
    return { x: x + at.x, y: y - HIGH + at.y + bob - high, ground: y + at.y * 0.9, left: ring > 0.5 ? Math.sin(a) > 0 !== back : going < 0, over: i === UPSIDE_DOWN, wing: still ? 1 : [0, 1, 2, 1][Math.floor(t * (jumps ? 22 : 13) + i * 1.3) % 4] };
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
  for (const { x, y, left, wing, over } of all) if (x > -9 && x < place.W + 9) put(p, flies[wing], x, y + 4, left, over);
}
