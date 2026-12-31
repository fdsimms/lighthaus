// What keepers leave behind (keepsakes.js) on the page: the panel where one of three is picked before he sails home, and their part of the test page.
import { keepsakePicture } from "./keepsakeart.js";
import { KEEPSAKES, PATTERNS, wordsFor } from "./keepsakes.js";
import { keeperOf, paper } from "./pictures.js";

export const pictureOf = (id) => `<canvas data-picture="${id}" aria-hidden="true"></canvas>`;
/** Draws the ones in there. `island` is what's behind a thing (daylight.js), and `paint` the lighthouse's color. */
function drawIn(root, island, paint) {
  for (const to of root.querySelectorAll("canvas[data-picture]")) {
    const id = to.dataset.picture, from = id === "hat" ? inHat() : keepsakePicture(id, island, paint);
    Object.assign(to, { width: from.width, height: from.height });
    to.getContext("2d").drawImage(from, 0, 0);
  }
}
/** The keeper with the knit hat on, down to his shoulders. */
function inHat() {
  const p = paper(28, 22);
  p.fillStyle = "#2b2566";
  p.fillRect(0, 0, 28, 22);
  p.drawImage(keeperOf({ homes: 0, keepsakes: { hat: true } }).still, 8, 4);
  return p.canvas;
}

/** `ids` are the three, and `pick` is given which one. A second press on what opened this doesn't pick one. */
export function showKeepsakes(sheets, ids, island, paint, pick) {
  const since = performance.now(), close = () => sheet.close(), sheet = sheets.open({
    name: "keepsakes", title: "Leave one here", buttons: [["Not now", close, "ghost"]], back: close,
    html: `<p>Pick something for the keepers after you. It stays here for good.</p><div class="cards">${ids.map((id) => `<button class="card" data-keepsake="${id}">${pictureOf(id)}<span><b>${wordsFor(id).name}</b>${wordsFor(id).says}</span></button>`).join("")}</div>`,
  });
  drawIn(sheet.el, island, paint);
  sheet.el.querySelector(".cards").onclick = (e) => {
    const id = e.target.closest("button")?.dataset.keepsake;
    if (!id || performance.now() - since < 350) return;
    close();
    pick(id);
  };
  sheet.el.querySelector(".card").focus({ preventScroll: true });
}

const picks = (all, kind) => `<div class="picks pictured">${Object.entries(all).map(([id, { name, says }]) => `<button class="pick" data-${kind}="${id}" title="${says}">${pictureOf(id)}${name}</button>`).join("")}</div>`;
/** On the test page: sailing home, and what's there on every night and day that's started from it. */
export const keepsakePicks = () => `<h3>What keepers leave behind</h3><p class="why">When you sail home, you pick one of three things to leave on the island. The keepers after you have it too. None of them makes a night easier.</p>
<button class="big" id="trysail">Sail home and pick one</button>
<p class="why">Or choose here what's on the island. You'll have it on every night and day you start from this page.</p>
${picks(KEEPSAKES, "thing")}
<p class="why">How the lighthouse is painted:</p>
${picks(PATTERNS, "pattern")}
<div class="picks all"><button class="pick" data-sight="day">See it by day</button><button class="pick" data-sight="night">See it at night</button></div>
<h3>The knit hat</h3><p class="why">The keeper wears it day and night, and in the close-ups of his face.</p>
<div class="picks pictured"><button class="pick" data-hat="1">${pictureOf("hat")}Sea monster hat</button><button class="pick" data-meet="kaiju" data-knit="1">Play the close-up</button><button class="pick" data-meet="goodbye" data-knit="1">Play the goodbye</button></div>`;
/** Its pictures, and which ones are pressed. */
export const drawKeepsakePicks = drawIn;
export function pressKeepsakes(root, { things, pattern, hat }) {
  for (const el of root.querySelectorAll("[data-thing], [data-pattern], [data-hat]")) {
    const { thing, pattern: painted } = el.dataset;
    el.setAttribute("aria-pressed", thing ? things.includes(thing) : painted ? painted === pattern : hat);
  }
}
/** What's there after a press on one of those, or null when it's another button. */
export function pressedKeepsake({ thing, pattern, hat }, kept) {
  if (thing) return { ...kept, things: kept.things.includes(thing) ? kept.things.filter((id) => id !== thing) : [...kept.things, thing] };
  // Only that one was left there, so that sailing home offers the others.
  if (pattern) return { ...kept, pattern, painted: [pattern] };
  return hat ? { ...kept, hat: !kept.hat } : null;
}
