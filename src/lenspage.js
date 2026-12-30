// The lenses (lens.js) on the page: the panel where one is picked before a run, and their part of the test page.
import { LENSES } from "./lens.js";
import { LENS_ICONS } from "./pictures.js";

const buttons = (kind) => Object.entries(LENSES).map(([id, { name, does }]) => `<button class="${kind}" data-lens="${id}">${LENS_ICONS[id]}<span><b>${name}</b>${does}</span></button>`).join("");

/** `pick` is given which one. A second press on what opened this doesn't pick one. */
export function showLenses(sheets, pick) {
  const since = performance.now(), sheet = sheets.open({ name: "lenses", title: "Pick a lens", html: `<p>It stays in the lamp for the whole run.</p><div class="cards">${buttons("card")}</div>` });
  sheet.el.querySelector(".cards").onclick = (e) => {
    const id = e.target.closest("button")?.dataset.lens;
    if (!id || performance.now() - since < 350) return;
    sheet.close();
    pick(id);
  };
}

/** On the test page: which one is in the lamp. */
export const lensPicks = () => `<h3>Lens</h3><p class="why">In the game you pick one before each run, once the lens is repaired.</p>
<div class="picks trials">${buttons("pick")}</div>`;
