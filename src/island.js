// The keeper, who walks about between nights, and is up by the lamp during one. Like sea.js, it never draws or touches the page.
//
// There's one way through the island (`path`, place.js), so where the keeper is takes one number: how far along it, from the end
// of the dock. That's why a tap anywhere means something: they go to the part of it closest to the tap.

export const SPEED = 38;
const apart = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export const pathLength = ({ path }) => path.slice(1).reduce((sum, point, i) => sum + apart(path[i], point), 0);

/** The place this far along the path. */
export function onPath({ path }, far) {
  let left = Math.max(0, far);
  for (let i = 1; i < path.length; i++) {
    const long = apart(path[i - 1], path[i]);
    if (left <= long) {
      const part = long ? left / long : 0;
      return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * part, y: path[i - 1].y + (path[i].y - path[i - 1].y) * part };
    }
    left -= long;
  }
  return { ...path.at(-1) };
}

/** How far along the path the part closest to x, y is. */
export function closestOnPath({ path }, x, y) {
  let best = 0, least = Infinity, before = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]], long = apart(a, b) || 1;
    const part = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / (long * long)));
    const away = Math.hypot(a.x + (b.x - a.x) * part - x, a.y + (b.y - a.y) * part - y);
    if (away < least) [least, best] = [away, before + long * part];
    before += long;
  }
  return best;
}

/** How far along the shore end of the dock is. */
const atDock = ({ path }) => apart(path[0], path[1]);

/** Whether a night is over: he's on his way to bed (bedtime.js), or it's getting light. Nothing new comes then. */
export const nightIsOver = ({ keeper, ending }) => keeper.bed > 0 || ending > 0;
/** A keeper in front of the cottage, where a game starts. */
export function newKeeper(place) {
  const far = closestOnPath(place, place.doors.cottage, place.top);
  return { far, to: far, left: true, walked: 0, inside: 0, bed: 0, awake: false };
}

/** How many seconds it takes to climb up to the lamp. */
export const CLIMB = 1.6;
export const atDoor = (place, door) => closestOnPath(place, place.doors[door], place.top);

/** Into the lighthouse, and up to the lamp. `inside` is how long ago that was, and 0 outside. */
export function goIn({ keeper, place }) {
  keeper.far = keeper.to = atDoor(place, "lighthouse");
  Object.assign(keeper, { inside: 0.01, walked: 0, bed: 0, awake: false });
}

/** Out of a door, looking at the sea: the cottage's in the morning, because he went to bed there (bedtime.js), and the lighthouse's when a run is lost, or when somebody else has the light. */
export function comeOut({ keeper, place }, door) {
  keeper.far = keeper.to = atDoor(place, door);
  Object.assign(keeper, { inside: 0, walked: 0, left: true, bed: 0, awake: false });
}

/** Keeps the keeper where they were on the island when the window changes size: on the dock, at the same door, or as far along. */
export function moveKeeper({ keeper, place: was }, place) {
  const at = isAt({ keeper, place: was }), grew = pathLength(place) / pathLength(was);
  const same = (far) => (at === "dock" ? (far * atDock(place)) / atDock(was) : at ? atDoor(place, at) : far * grew);
  const still = keeper.to === keeper.far;
  keeper.far = same(keeper.far);
  keeper.to = still ? keeper.far : keeper.to * grew;
}

export function walkTo(game, x, y) {
  game.keeper.to = closestOnPath(game.place, x, y);
}
/**
 * How fast he goes to a finger or a mouse that's held down `by` away from him, from 0 to 1. Slower close to it, so that he walks along with one that hardly
 * moves instead of starting and stopping (the owner's point, 31 December 2026). Once he stands still, it has to be a few steps away.
 */
export const paceOf = (by, walking) => (Math.abs(by) < (walking ? 0.4 : 3) ? 0 : Math.max(0.12, Math.min(1, Math.abs(by) / 14)));

/**
 * Walks on by `dt` seconds. `way` is from the keys: 1 is to the right, also up the ladder, -1 is to the left, and 0 is where they were told to go. Up and
 * down turn him around instead (the owner's idea, 29 December 2026): `away` is whether he looks at the sea, with his back to us, until he walks on. `held` is whether
 * where he goes is a finger that's still down.
 */
export function walk(game, dt, way = 0, held = false) {
  const { keeper, place } = game, was = keeper.far;
  // He's on his way to bed (bedtime.js).
  if (keeper.bed) return;
  if (keeper.inside) return void (keeper.inside += dt);
  if (way) keeper.to = Math.max(0, Math.min(pathLength(place), was + way * SPEED * dt));
  const by = keeper.to - was, pace = held && !way ? paceOf(by, keeper.walked > 0) : 1;
  keeper.far = was + Math.sign(by) * Math.min(Math.abs(by), SPEED * pace * dt);
  if (Math.abs(by) < 0.01 || !pace) return void (keeper.walked = 0);
  keeper.walked += Math.abs(keeper.far - was);
  keeper.away = false;
  // It stays that way when he stops, and on a part that goes straight up or down.
  const right = onPath(place, keeper.far).x - onPath(place, was).x;
  if (right) keeper.left = right < 0;
}

/** What the keeper is next to: dock, lighthouse, cottage or null. */
export function isAt({ keeper, place }) {
  if (keeper.far <= atDock(place) + 6) return "dock";
  const { x, y } = onPath(place, keeper.far);
  if (y > place.top) return null;
  return Object.keys(place.doors).find((door) => Math.abs(place.doors[door] - x) < 6) ?? null;
}
