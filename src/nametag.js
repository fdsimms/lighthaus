// Somebody's name on a plate over their head, right after their intro (meet.js), so it's clear which one out there it was about (the owner's question, 31 December 2026: "how are we going
// to connect the intros to the characters on the map?"). It's there when the picture cuts back to them, and it stays over them for a moment in the night.

import { makeLabel } from "./poster.js";

/** How many seconds it stays. */
const STAYS = 4;

export function makeNameTag(main) {
  const tag = Object.assign(document.createElement("div"), { className: "nametag", hidden: true });
  tag.setAttribute("aria-hidden", "true"); // The card has just said it.
  main.append(tag);
  let where = null, left = 0, says = null;
  const write = (name) => name !== says && (tag.replaceChildren(makeLabel(name)), (says = name));
  const hide = () => ((tag.hidden = true), (where = null));
  /** Where the plate goes so that the words at the top can still be read: beside them, for as long as its point reaches. Undefined when they aren't in the way. */
  function beside(at, x, y, half) {
    const words = document.getElementById("say"), range = document.createRange();
    if (!words) return;
    range.selectNodeContents(words);
    const { left: from, right, top, bottom } = range.getBoundingClientRect();
    if (right === from || y - tag.offsetHeight - 12 > bottom || y < top || at - half > right + 6 || at + half < from) return;
    const moved = right + 8 + half;
    if (x - moved + half >= 12 && moved + half + 6 <= innerWidth) return moved;
  }
  /** With its point at `x` and `y`, from the corner of the window. At the edge of the window the plate moves over, and the point stays where they are. */
  function put(name, x, y) {
    write(name);
    tag.hidden = false;
    const half = tag.offsetWidth / 2, near = Math.max(half + 6, Math.min(innerWidth - half - 6, x)), at = beside(near, x, y, half) ?? near;
    tag.style.setProperty("--point", `${Math.round(Math.max(12, Math.min(half * 2 - 12, x - at + half)))}px`);
    Object.assign(tag.style, { left: `${Math.round(at)}px`, top: `${Math.round(Math.max(tag.offsetHeight + 12, y))}px` });
  }
  return {
    put, hide,
    /** Keeps it over somebody. `at` says where they are in the game right now, or null once they're gone. */
    follow(name, at, long = STAYS) {
      write(name);
      [where, left] = [at, long];
    },
    move({ place, mode }, dt, cam) {
      if (!where) return;
      left -= dt;
      const at = left > 0 && mode === "play" && where();
      at ? put(says, (at.x - cam) * place.size, at.y * place.size) : hide();
    },
  };
}
