// What the game says about what's broken in the ruined lighthouse (ruin.js): at night, by day, and on the panels.
import { RUIN } from "./ruin.js";

/** At the start of a night, the first time. What's wrong with the light itself is said on the first one, because it can be seen right away. */
const TONIGHT = {
  lens: "Boats follow the closer light.",
  gears: "The light swings past where you point.",
  tank: "The oil tank leaks, so each night uses 2 more supplies.",
};
/** When a boat has to turn around at the dock, the first time. */
export const TAKEN = "The broken dock has room for one boat.\nThis one dropped a crate and turned around.";
/** `told` is what has been explained in this run. */
export function brokenTonight({ broken }, told) {
  const all = broken.filter((id) => TONIGHT[id] && !told.includes(id)), now = all.some((id) => id !== "tank") ? all.filter((id) => id !== "tank") : all;
  told.push(...now);
  return now.length ? now.map((id) => TONIGHT[id]).join("\n") : null;
}

/** What came of it. */
const DONE = {
  lens: "The lens is whole again. Now there's only one light.",
  gears: "The gears turn again. Now the light stops where you point.",
  tank: "The tank doesn't leak anymore. Each night uses 2 fewer supplies.",
  dock: "The dock is whole again. Now no boat has to wait.",
};
export const repairedNow = (id, { broken }) => `${DONE[id]}\n${broken.length ? "It stays repaired in your next runs." : "That was the last thing. Your next runs start with nothing broken."}`;

/** Why something can't be repaired right now. `cost` is how many supplies it takes. */
export const cantRepair = ({ supplies, day }, cost) =>
  day.done.repair ? "You can repair one thing a day." : supplies < cost ? `It costs ${cost} supplies, and you have ${supplies}.` : "Then there can't be enough supplies left for tonight.";

/** On the panel before a run there. */
export const ARRIVING = {
  title: (broken) => (broken.length === Object.keys(RUIN).length ? "This lighthouse is falling apart" : "Still broken"),
  words: "Repair one thing a day. It stays repaired in your next runs.",
};
