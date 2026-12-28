// What the game says on the frozen sea (ice.js), where it's different from the rest of it. main.js uses it on ice.html.
import { ICE_NIGHTS } from "./ice.js";
import { mostLost } from "./sea.js";

export const ICE_TITLE = "The ice lighthouse";
export const ICE_TONIGHT = [
  "Hold the light on the ice to melt a way from the boat to the dock.",
  "The white ice is old, and takes longer to melt.",
  "Icebergs are drifting past tonight. Keep the boats out of their way.",
  "It's very cold tonight, and the water freezes over faster.",
  "Five boats are coming tonight. One way in can be enough for several.",
];
export const iceStart = (touch) => [
  `Keep the light for ${ICE_NIGHTS.length} nights on a frozen sea.`,
  "Walk to the lighthouse to start the night.",
  touch ? "Tap where you want to go." : "Click where you want to go, or use the arrow keys.",
];

/** Goes over `tell` in main.js. */
export function iceTell({ game, say, sounds, view, keep, tellAshore }) {
  const all = ICE_NIGHTS.reduce((sum, { boats }) => sum + boats, 0);
  let opened = 0;
  return {
    dry: () => say("The oil ran out, so the light hardly melts any ice. A boat will bring more."),
    second: () => {},
    wayOpen() {
      sounds.ding();
      // The dots on the water say it from then on.
      if (opened++ < 3) say("It's open all the way to the dock, so the boat sails in by itself.\nLet go of the light to save oil.");
    },
    frozen() {
      sounds.crack();
      say("A boat is frozen in. Melt the ice around it before it's crushed.");
    },
    berg: () => say("An iceberg is coming over the horizon."),
    wrecked({ by, x, y }) {
      sounds.crash();
      view.burst("wreck", x, y);
      const how = { rocks: "A boat hit the rocks.", ice: "The ice crushed a boat.", berg: "A boat hit an iceberg." }[by], left = mostLost(game) - game.lost;
      say(left > 0 ? `${how} The crew is walking ashore.\n${left} more and it's over.` : how);
    },
    kept({ brought }) {
      keep(game);
      sounds.home();
      tellAshore("You kept the light", [`You brought in ${brought} of ${all} boats.`, "That was the last night on the ice for now."]);
    },
  };
}
