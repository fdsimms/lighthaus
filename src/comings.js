// Nobody on the sea is there or gone all at once (the owner's point, 31 December 2026: the cook "appeared for like one second before suddenly disappearing" when the night was over).
// Whoever is in the water comes up out of it, and the current takes them away. Boats come into sight over the horizon or from behind the dock. What the rules need to
// know about that is here, and so is how all of it is drawn.
import { fine, finePaper } from "./fine.js";
import { calm } from "./settings.js";

/** 0 until `from`, 1 from `to`, and gently from one to the other. */
const ease = (t, from, to) => {
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

/** How long after a boat is hit whoever was on it is above the water. For the first part of it there's only the boat, going down. */
export const SURFACES = 1.1;
const UNSEEN = 0.45;
/** How long they can be seen there before the current takes them, when the night is over, and how long it takes to. */
export const LOOKS_AROUND = 0.8, CARRIED = 2.6;
/** How long a boat takes to come into sight. */
const APPEARS = 0.7;
/** How far behind the dock one of the player's own starts. */
const BEHIND = 22;

/** How far out of the water they are, from 0 to 1. Who floated in from the side was never under it. */
export const upOf = ({ up }) => (up === undefined ? 1 : ease(up, UNSEEN, SURFACES));
const isBoat = (one) => one.age !== undefined && one.a !== undefined && one.rocking !== undefined && !one.docked && !one.comes;
/** How much of something can be seen, from 0 to 1. `off` is how long the current has had them, and `fades` how much is left of one that's stuck behind a rock. */
export function hereOf(one) {
  if (one.off !== undefined) return 1 - ease(one.off, CARRIED * 0.35, CARRIED);
  if (one.fades !== undefined) return one.fades;
  // From the left side of the window they sail into sight by themselves.
  return isBoat(one) && !one.sunk && one.x > 2 ? ease(one.age, 0, APPEARS) : 1;
}
/** How far to the right of its place one is drawn that has just been sent out from the dock. */
export const behindDock = (one) => (one.kind && !one.keg && isBoat(one) && !calm.matches ? Math.round((1 - ease(one.age, 0, APPEARS)) * BEHIND) : 0);

// ===== Drawing it =====

/** How big a piece of the sea it's drawn on first, and where in that it stands. */
const WIDE = 120, TALL = 100, MIDDLE = 60, FOOT = 70;
/** How far down they start, and where the water is from their place. */
const DEEP = 17, WATER = 2;
let layer = null, steps = 0;

/** Draws `one` with `draw`, which gets what to draw on. While it's coming or going that's a layer of its own, because what's drawn sets its own strength. */
export function drawComing(p, one, isLit, draw) {
  let up = upOf(one), much = hereOf(one);
  if (up >= 1 && much >= 1) return draw(p);
  // Up and down is too much for anyone who has asked for less that moves.
  if (calm.matches) [up, much] = [1, much * up];
  if (up <= 0 || much <= 0) return;
  // The window can have another size by now.
  const scale = p.getTransform().a;
  if (!layer || steps !== scale) [layer, steps] = [finePaper(WIDE, TALL), scale];
  const left = Math.round(one.x) - MIDDLE, top = Math.round(one.y) - FOOT, water = FOOT + WATER, was = p.globalAlpha;
  layer.clearRect(0, 0, WIDE, TALL);
  layer.save();
  layer.translate(-left, -top);
  draw(layer);
  layer.restore();
  const piece = (from, tall, to) => tall > 0 && p.drawImage(layer.canvas, 0, from * scale, WIDE * scale, tall * scale, left, to, WIDE, tall), down = fine((1 - up) * DEEP);
  p.globalAlpha = was * much;
  piece(0, water - down, top + down);
  p.globalAlpha = was * much * up;
  piece(water, TALL - water, top + water);
  p.globalAlpha = was;
  if (up < 1) splash(p, one, top + water, up, isLit);
}

/** The water they push aside on the way up. */
function splash(p, { x, y }, water, up, isLit) {
  const busy = Math.sin(up * Math.PI), wide = Math.round(8 + busy * 10);
  p.fillStyle = isLit ? "#dff1ff" : "#6f94d0";
  p.fillRect(Math.round(x - wide / 2), water, wide, 1);
  if (busy < 0.2) return;
  p.fillStyle = isLit ? "#ffffff" : "#a9c4ee";
  for (let i = 0; i < 6; i++) {
    const at = (up * 1.6 + i / 6) % 1, side = i % 2 ? 1 : -1;
    p.fillRect(Math.round(x + side * (5 + at * 7 + (i % 3))), Math.round(water - Math.sin(at * Math.PI) * (4 + (i % 3) * 2)), 1, 1);
  }
}

/**
 * Keeps sea monsters in sight for a moment after the rules are done with them, when the red lamp scares one off, leftovers call it away or something blows up: one that was
 * still on its way up stops, and one that was up goes under.
 */
export function makeLeaving(sinking) {
  let last = [], before = Infinity, of = null, leaving = [];
  return {
    move(game, dt) {
      // An intro plays on a copy of the night, with other monsters in it.
      const { monsters, clock, mode, dusk } = game, goesOn = mode === "play" && !dusk && clock >= before && of === game;
      if (!goesOn) leaving = [];
      else for (const m of last) if (!monsters.includes(m) && m.t < m.rise + m.stay) leaving.push(m.t < m.rise ? { ...m, stays: 1, going: true } : { ...m, t: m.rise + m.stay, going: true });
      for (const m of leaving) m.stays === undefined ? (m.t += dt) : (m.stays -= dt / sinking);
      leaving = leaving.filter((m) => (m.stays === undefined ? m.t < m.rise + m.stay + sinking : m.stays > 0));
      [last, before, of] = [[...monsters], mode === "play" ? clock : Infinity, game];
    },
    get all() {
      return leaving;
    },
  };
}
