// A sea where rocks can't be seen in the dark (the owner's idea, 30 December 2026, after the fog that hides them turned out to be "really fun"). So far it's only on
// the test page. The one light has two uses then, and they get in each other's way: a tap throws it wide for a moment, which shows the rocks there, and holding it
// leads boats, as always. There's no button to switch between the two.
//
// Boats don't go by the wide one. They see the light from about 2.5 times as far as it shines, so looking for rocks would have brought all of them there.
//
// Like sea.js, which calls this at every step, it never draws or touches the page.

/** How long the light is thrown wide, and how much oil that takes: about as much as holding it for a second. */
export const FLASH = { lasts: 0.55, oil: 4 };
/** How far from where it's tapped the rocks show. More on a wide sea, where one flash showed so little of the way that half as many runs got home as with rocks that can be seen. */
export const flashOn = ({ wide }) => (wide ? { x: 60, y: 34 } : { x: 46, y: 28 });
/** A press that's let go sooner than this is a tap, in seconds. A longer one leads boats. */
export const HOLD = 0.2;
/**
 * How long a rock can still be seen once the light has gone, and how much of that it takes to fade. The ones that came up at dusk start with that, too. With 3.5
 * seconds and a smaller flash, looking cost as much as it was worth: a simulated person who never did lost no more boats.
 */
export const SHOWN = 6, FADES = 2.5;

/** How much of the light is still on a rock that it was on, from 1 to 0. So it shows how much longer the rock can be seen. */
export const afterglow = (game, { shone = 0 }) => (game.darkRocks ? shone : 0);
/** How well a rock can be seen, from 0 to 1. */
export const shownPart = (game, rock) => (game.darkRocks ? Math.min(1, (rock.seen ?? 0) / FADES) : 1);

/** `part` is how much of the way to the edge still counts. */
export function inFlash(place, at, { x, y }, part = 1) {
  const size = flashOn(place);
  return ((x - at.x) / size.x) ** 2 + ((y - at.y) / size.y) ** 2 < part ** 2;
}

/** Looks at the water around here. Answers whether it did: it takes oil. Two flashes can be going on at once, in two places, so that a quick second tap isn't lost. */
export function look(game, { x, y }) {
  if (!game.darkRocks || game.mode !== "play" || game.dusk || game.oil <= 0 || game.looks.length > 1 || game.looks.some((at) => inFlash(game.place, at, { x, y }, 0.4))) return false;
  game.oil = Math.max(0, game.oil - FLASH.oil);
  game.looks.push({ x, y, t: 0 });
  return true;
}

/** Which rocks can be seen from now on. `isLit` says whether the light that's held is on one, and `fogged` whether the fog keeps the light out. */
export function moveDark(game, dt, happened, isLit, fogged) {
  if (!game.darkRocks) return;
  for (const rock of game.rocks) {
    // One with a lantern on it, or sirens, can always be found.
    const shines = (isLit(rock) || game.looks.some((at) => inFlash(game.place, at, rock))) && !fogged(rock), found = shines || rock.lantern || game.sirens?.rock === rock;
    rock.seen = found ? SHOWN : Math.max(0, rock.seen - dt);
    rock.shone = shines ? 1 : Math.max(0, (rock.shone ?? 0) - dt / SHOWN);
  }
  // Whoever hits one shows where it is.
  for (const { what, x, y } of happened) if (["wrecked", "piratesWrecked", "specialLost"].includes(what)) {
    const far = (rock) => Math.hypot(rock.x - x, rock.y - y), [rock] = [...game.rocks].sort((a, b) => far(a) - far(b));
    if (rock && far(rock) < 20) rock.seen = SHOWN;
  }
  for (const at of game.looks) at.t += dt;
  game.looks = game.looks.filter((at) => at.t < FLASH.lasts);
}
