// What's said when the keeper is out in the boat and somebody else has the light (rowing.js). Only on the test page. Nothing here says how any of them work the lamp.
import { nameOf } from "./peoplewords.js";

/** The names start with "the". */
const Named = (who) => nameOf(who).replace(/^./, (first) => first.toUpperCase());

export const ROW_SAYS = {
  start: (who) => `${Named(who)} has the light.\nRow out to the other lamp.`,
  rowKnock: "You hit a rock.\nThe boat is leaking.",
  rowFound: (lost) => `${Named(lost)} is in your boat.\nRow to the dock.`,
};
export const ROW_ENDS = {
  rowHome: (lost) => ({ title: "Home", line: `${Named(lost)} is back on the island.` }),
  rowSunk: () => ({ title: "The boat sank", line: "You swam home." }),
};
