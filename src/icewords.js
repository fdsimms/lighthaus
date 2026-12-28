// What the game says on the icy sea (ice.js), where it's different from the rest of it. main.js uses it on ice.html.
import { ICE_NIGHTS } from "./ice.js";

export const ICE_TITLE = "The ice lighthouse";
export const ICE_TONIGHT = [
  "Boats sink on ice too.\nThe light melts it.",
  "Icebergs are drifting past tonight. The light doesn't melt those.",
  "Two killer whales are out tonight. One light can lead them both.",
  "The white ice is old, and takes longer to melt.",
  "Five boats are coming tonight, and three killer whales.",
];
export const iceStart = (touch) => [
  `Keep the light for ${ICE_NIGHTS.length} nights on an icy sea.`,
  "Walk to the lighthouse to start the night.",
  touch ? "Tap where you want to go." : "Click where you want to go, or use the arrow keys.",
];

/** Goes over `tell` in main.js. */
export function iceTell({ game, say, sounds, view, keep, finish }) {
  const all = ICE_NIGHTS.reduce((sum, { boats }) => sum + boats, 0);
  let rammed = 0;
  return {
    // Only the first one of a night, or there'd be time for nothing else.
    berg: () => game.clock < 8 && say("An iceberg is coming over the horizon."),
    whale() {
      sounds.whale();
      if (game.night < 3) say("A killer whale is hunting your boats.\nLead it to the jumping fish, and it gives up.");
      else say(game.whales.length > 1 ? "Another killer whale is coming." : "A killer whale is coming.");
    },
    rammed({ x, y }) {
      sounds.ram();
      view.burst("splash", x, y);
      say(rammed++ < 3 ? "A killer whale rammed a boat. If it's rammed again, it sinks." : "A killer whale rammed a boat.");
    },
    whaleFed({ x, y }) {
      sounds.cheer();
      view.burst("splash", x, y);
      say("The killer whale found the fish, and gave up the hunt.");
    },
    kept({ brought }) {
      keep(game);
      sounds.home();
      finish("You kept the light", [`You brought in ${brought} of ${all} boats.`, "That was the last night on the ice for now."], []);
    },
  };
}
