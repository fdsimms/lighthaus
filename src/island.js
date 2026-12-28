// The keeper, who walks about between nights. Like sea.js, it never draws or touches the page.
//
// There's one way through the island (`path`, place.js), so where the keeper is takes one number: how far along it, from the end
// of the dock. That's why a tap anywhere means something: they go to the part of it closest to the tap.

const SPEED = 38;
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

/** Where the keeper stands at night: at the shore end of the dock. */
export const atDock = ({ path }) => apart(path[0], path[1]);

/** A keeper in front of the cottage, where a game starts. */
export function newKeeper(place) {
  const far = closestOnPath(place, place.doors.cottage, place.top);
  return { far, to: far, left: true, walked: 0 };
}

export function walkTo(game, x, y) {
  game.keeper.to = closestOnPath(game.place, x, y);
}

/** Walks on by `dt` seconds. `way` is from the keys: 1 is up and to the right, -1 is down and to the left, and 0 is where they were told to go. */
export function walk(game, dt, way = 0) {
  const { keeper, place } = game, was = keeper.far;
  if (way) keeper.to = Math.max(0, Math.min(pathLength(place), was + way * SPEED * dt));
  const by = keeper.to - was;
  keeper.far = was + Math.sign(by) * Math.min(Math.abs(by), SPEED * dt);
  if (Math.abs(by) < 0.01) return void (keeper.walked = 0);
  keeper.walked += Math.abs(keeper.far - was);
  keeper.left = onPath(place, keeper.far).x < onPath(place, was).x;
}

/** What the keeper is next to: dock, lighthouse, cottage or null. */
export function isAt({ keeper, place }) {
  if (keeper.far <= atDock(place) + 6) return "dock";
  const { x, y } = onPath(place, keeper.far);
  if (y > place.top) return null;
  return Object.keys(place.doors).find((door) => Math.abs(place.doors[door] - x) < 6) ?? null;
}
