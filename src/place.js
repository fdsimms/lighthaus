// Where everything stands in a window of any size. Everything is measured in the game's own big pixels.

const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

/** How far the lighthouse is from the right of a tall window at night. */
const CLEAR = 24;

/** A tall window and a wide one are laid out differently. */
export function placeFor(width, height, dpr = 1) {
  const vw = Math.max(280, width), vh = Math.max(280, height), wide = vw > vh;
  // One of the game's pixels, in the page's. A whole number of the screen's own, so that they all come out the same size.
  const size = Math.max(1, Math.round(Math.sqrt((vw * vh) / 57600) * dpr)) / dpr;
  const W = Math.ceil(vw / size), H = Math.ceil(vh / size);
  // `seen` is how much of the picture fits in the window, and `shift` how much more of it there is to the right (below).
  const place = { size, wide, W, H, seen: W, shift: 0 };
  place.horizon = Math.round(H * (wide ? 0.37 : 0.33));
  place.top = Math.round(H * (wide ? 0.5 : 0.6));
  place.topX = Math.round(W * (wide ? 0.67 : 0.6));
  place.baseX = Math.round(W * (wide ? 0.56 : 0.5));
  place.tower = Math.round(place.topX + (wide ? W * 0.1 : 17));
  // On a tall window the island is farther right, for more sea at night: the cottage is past the edge then, and the view goes over to it (view.js, dayview.js).
  // The owner's choice, 1 January 2027, over the cottage always in the window. Everything in the rules sees one picture, `W` wide.
  if (!wide) {
    place.shift = Math.max(0, W - CLEAR - place.tower);
    for (const one of ["W", "topX", "baseX", "tower"]) place[one] += place.shift;
  }
  place.lamp = Math.max(24, place.top - 78);
  // How far the words at the top reach across a wide window (19em, style.css). The sun and the moon keep clear of them.
  place.words = wide ? Math.ceil(434 / size) : 0;
  place.cottage = place.W - (wide ? 38 : 27);
  // The buttons are at the bottom, and nothing sails under them. Nothing sails behind the tower either.
  place.low = H - (wide ? 78 : 112) / size;
  place.edge = place.tower - 20;
  const y = Math.round(Math.min(place.low - 14, place.top + (H - place.top) * 0.52)), at = Math.round(shore(place, y));
  place.dock = { x: at - 24, y, to: at + 3 };
  place.path = pathOn(place);
  // A night starts at the lighthouse's door. Nothing is behind the cottage's yet. `isAt` (island.js) says when the keeper is in front of one.
  place.doors = { lighthouse: place.tower, cottage: Math.min(place.W - 6, place.cottage + 15) };
  return place;
}

/** Where the land starts, this far down. */
export function shore(place, y) {
  const t = clamp((y - place.top) / (place.H - place.top), 0, 1);
  return place.topX + (place.baseX - place.topX) * Math.sqrt(t);
}

/** Where the keeper's feet can go: along the dock, up the steps, and over the grass. His boots are in the row above this, which is a row lower than the walls' foot. */
function pathOn(place) {
  const { dock, top, topX, W } = place, path = [{ x: dock.x + 5, y: dock.y }, { x: dock.to - 5, y: dock.y }];
  for (let y = dock.y - 5; y > top + 3; y -= 5) path.push({ x: shore(place, y) + 8, y });
  path.push({ x: topX + 9, y: top }, { x: W - 6, y: top });
  return path;
}
