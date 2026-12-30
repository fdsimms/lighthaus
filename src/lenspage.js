// The part of the test page that's about the lens (lens.js).
import { LENSES } from "./lens.js";
import { LENS_ICONS } from "./pictures.js";

/** A whole run with the lens that's picked, from the first night on, with nothing broken. */
export const lensRun = (lens) => ({ night: 1, ends: "supplies", lens });

export const lensPicks = () => `<h3>Lens</h3><p class="why">Each one is another way to lead boats, for a whole run.</p>
<div class="picks trials">${Object.entries(LENSES).map(([id, { name, does }]) => `<button class="pick" data-lens="${id}">${LENS_ICONS[id]}<span><b>${name}</b>${does}</span></button>`).join("")}</div>
<div class="picks all one"><button class="pick" id="trylens"></button></div><p class="why">It starts on night 1, with nothing broken and no upgrades.</p>`;
