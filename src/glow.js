// A path of light on the water for somebody who was sent out (the owner's idea, 2 January 2027): the light goes over the sea once and leaves a glow behind, one of them follows it, and the light is free for
// somebody else. Only on the test page so far (docs/village.md). Like sea.js, which calls it, this never draws or touches the page.

/** How long it lasts on the water, and how long before that it starts to fade, in seconds. */
export const LASTS = 26, FADES = 6;
/** How far apart its points are, how close somebody is to one before they go on to the next, and how close to the path they have to be to see it. */
const GAP = 3, THERE = 6, JOINS = 18;
/** The light can be off this long before the path is done, for somebody who goes from one key to another. */
const PAUSE = 0.35;

/** `draws` is whether the light leaves one behind the next time it's on, or is doing that now (`begun`). `who` follows it, and `next` is the point they're going to. Without one in the game it's null. */
export const newGlow = () => ({ draws: false, begun: false, off: 0, path: [], who: null, next: 0, lost: true, many: 0 });

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const isOut = (boat) => boat.rower && !boat.docked && !boat.sunk;

/** Gets ready to leave one, or doesn't after all. The one that's there stays until the light is on. */
export function readyGlow({ glow }) {
  Object.assign(glow, { draws: !glow.draws, begun: false, off: 0 });
  return glow.draws;
}

/** `at` is where the light is, or null when it's off. */
export function moveGlow({ glow, boats, clock }, dt, at) {
  if (!glow) return;
  glow.path = glow.path.filter((point) => clock - point.at < LASTS);
  if (!glow.draws) return;
  if (!at) {
    glow.off += dt;
    if (glow.begun && glow.off > PAUSE) Object.assign(glow, { draws: false, begun: false });
    return;
  }
  glow.off = 0;
  const leave = ({ x, y }) => glow.path.push({ x, y, at: clock, n: glow.many++ });
  if (!glow.begun) {
    // There's only ever one, and it's for whoever it starts at.
    const [first] = boats.filter(isOut).sort((a, b) => far(a, at) - far(b, at));
    Object.assign(glow, { begun: true, path: [], who: first?.who ?? null, next: 0, lost: true });
    return leave(at);
  }
  const last = glow.path.at(-1);
  if (!last) return leave(at);
  const long = far(last, at);
  for (let d = GAP; d <= long; d += GAP) leave({ x: last.x + ((at.x - last.x) * d) / long, y: last.y + ((at.y - last.y) * d) / long });
}

/** Where the path takes this one next, or null. `isLast` is at its end. It doesn't know about rocks. */
export function alongGlow({ glow, boats }, boat) {
  if (!glow?.path.length) return null;
  const { path } = glow;
  if (glow.who !== boat.who) {
    // Somebody else can have it when whoever it was for is in, or lost.
    if (boats.some((b) => isOut(b) && b.who === glow.who) || !path.some((point) => far(point, boat) < JOINS)) return null;
    Object.assign(glow, { who: boat.who, lost: true });
  }
  let on = path.find(({ n }) => n >= glow.next);
  if (glow.lost || (on && far(on, boat) > JOINS)) {
    // The first part of it that's close enough, or one that goes there and back would be left out.
    let best = null;
    for (const point of path) {
      if (point.n < glow.next) continue;
      if (far(point, boat) < JOINS) best = best && far(best, boat) <= far(point, boat) ? best : point;
      else if (best) break;
    }
    if (!best) return null;
    on = best;
    glow.lost = false;
  }
  const last = path.at(-1);
  while (on && on !== last && far(on, boat) < THERE) on = path.find(({ n }) => n > on.n);
  if (!on) return null;
  glow.next = on.n;
  return { x: on.x, y: on.y, isLast: on === last };
}
/** The light is on them, so they go wherever that does. They find the path again afterward. */
export function offGlow({ glow }, boat) {
  if (glow?.who === boat.who) glow.lost = true;
}
