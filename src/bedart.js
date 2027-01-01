// The cottage while the keeper goes to bed (bedtime.js): the door that he goes in at, his windows, which go dark, and what comes out of the chimney's side of the roof once he's asleep.
import { bedOf, darkFor, isHome } from "./bedtime.js";
import { GAPS } from "./decay.js";
import { liftOf } from "./knithat.js";

/** Where the windows are, from the cottage's left side and the ground. */
const WINDOWS = [4, 20], OVER = 16;
/** A z in three sizes. */
const ZS = [["###", ".#.", "###"], ["####", "..#.", ".#..", "####"], ["#####", "...#.", "..#..", ".#...", "#####"]];
/** How long one takes to float off, and how long after his light went out the first one comes. */
const FLOATS = 2.7, NODS = 0.35;

/** Whether somebody's light is on in there. Behind boards there's none until he's home, because he never sees to those windows. */
export const isLitUp = (game, shut) => !darkFor(game) && (!shut || isHome(game));

/** The windows at night. The picture of the island has them with the light on, or boarded up. */
export function drawWindows(p, game, shut) {
  const { cottage, top } = game.place, lit = isLitUp(game, shut);
  for (const [i, at] of WINDOWS.entries()) {
    const x = cottage + at, y = top - OVER;
    if (shut) {
      if (lit) for (const [dx, dy] of GAPS[i]) p.fillStyle = dy > 4 ? "#e08a3c" : "#ffc864", p.fillRect(x + dx, y + dy, 1, 1);
    } else if (!lit) {
      p.fillStyle = "#1c1738", p.fillRect(x, y, 7, 7);
      // The moon in the glass.
      p.fillStyle = "#4a4a7e", p.fillRect(x + 1, y + 1, 1, 2), p.fillRect(x + 5, y + 1, 1, 1);
      p.fillStyle = "#5a3f4c", p.fillRect(x + 3, y, 1, 7);
    }
  }
}
/** He's asleep. For anyone who has asked for less that moves there's one, and it stays where it is. */
export function drawSnores(p, game, still) {
  const t = darkFor(game) - NODS, { cottage, top } = game.place;
  if (t < 0 || game.dawn > 0.25) return;
  for (let i = 0; i < 3; i++) {
    const at = still ? 0.45 : (t - (i * FLOATS) / 3) / FLOATS, part = at % 1;
    if (at < 0 || (still && i)) continue;
    const z = ZS[Math.min(2, Math.floor(part * 3))], x = Math.round(cottage + 3 + part * 8 + Math.sin(part * 7) * 1.5), y = Math.round(top - 36 - part * 19);
    for (const [color, off] of [["#141a45", 1], ["#e8ecff", 0]]) {
      p.fillStyle = color;
      z.forEach((row, j) => [...row].forEach((dot, k) => dot === "#" && p.fillRect(x + k + off, y + j + off, 1, 1)));
    }
  }
}
/** The door that he goes in or out at, from in front of it (`out` is 1) to inside (0). There's light behind it. */
export function drawInDoor(p, { x, top, wide, tall }, who, out) {
  const h = 15, there = Math.max(0, Math.round(out * 4) / 4), picture = who.walking[Math.round(out * 4) % 2];
  p.fillStyle = "#ffc46b";
  p.fillRect(x - (wide >> 1), top - tall - 1, wide, tall);
  p.globalAlpha = there;
  // Every step in takes him a little farther back.
  p.drawImage(picture, x - 6, Math.round(top - h - liftOf(picture) - (1 - there) * 2));
  p.globalAlpha = 1;
}
export const doorOf = ({ tower, cottage, top }, which) => (which === "cottage" ? { x: cottage + 15, top, wide: 6, tall: 13 } : { x: tower, top, wide: 5, tall: 9 });

/** How much of the way down each part takes: through the hatch, past the windows, and then he's in the door. */
const HATCH = 0.42, STAIRS = 0.74;
/** Where he is on his way down from the lamp: how far `out` of the hatch, how far `up` by the windows, or how far out of the `door`, each from 0 to 1. Null before that. */
export function wayDown(game) {
  const { part, done } = bedOf(game) ?? {};
  if (part !== "down") return null;
  return done < HATCH ? { out: 1 - done / HATCH } : done < STAIRS ? { up: 1 - (done - HATCH) / (STAIRS - HATCH) } : { door: (done - STAIRS) / (1 - STAIRS) };
}
