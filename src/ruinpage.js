// The ruined lighthouse (ruin.js) on the page: the panel before a run there, and its part of the test page.
import { wrecks } from "./dayart.js";
import { RUIN } from "./ruin.js";
import { ARRIVING } from "./ruinwords.js";

/** What's broken when he gets there, and what to do about it. `start` begins the first night. */
export function showRuin(sheets, broken, start) {
  const go = () => {
    sheet.close();
    start();
  };
  const sheet = sheets.open({
    name: "ruin", title: ARRIVING.title(broken), back: go, buttons: [["Start night 1", go]],
    html: `<ul>${broken.map((id) => `<li>${wrecks[id]}<span><b>${RUIN[id].name}</b>${RUIN[id].does}</span></li>`).join("")}</ul><p>${ARRIVING.words}</p>`,
  });
}

/** On the test page: which things are broken, and the button that starts a run with them. */
export const ruinPicks = () => `<h3>The ruined lighthouse</h3><p class="why">It's falling apart when you get there. By day you can use supplies to repair one thing, and it stays repaired in your next runs. Pick what's broken.</p>
<div class="picks trials">${Object.entries(RUIN).map(([id, { name, does }]) => `<button class="pick" data-broken="${id}">${wrecks[id]}<span><b>${name}</b>${does}</span></button>`).join("")}</div>
<div class="picks all"><button class="pick" id="tryruin">Start a run in the ruin</button><button class="pick" data-ruined="1">Use it for the night above, too</button></div>`;
