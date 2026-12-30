// The ruined lighthouse (ruin.js) on the page: the panel before a run with something broken, and its part of the test page.
import { wrecks } from "./dayart.js";
import { EXTRA, RUIN } from "./ruin.js";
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

/** On the test page: which things are broken that night. */
export const ruinPicks = () => `<h3>What's broken</h3><p class="why">With supplies, you start with ${EXTRA} more for each one. By day you can repair one thing.</p>
<div class="picks trials">${Object.entries(RUIN).map(([id, { name, does }]) => `<button class="pick" data-broken="${id}">${wrecks[id]}<span><b>${name}</b>${does}</span></button>`).join("")}</div>`;
