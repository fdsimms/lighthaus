// `npm run odds`: how many boats the simulated player loses, night by night. Look at it before and after changing how hard the game is.
import { leads, shareLost, WINDOWS } from "./player.js";

const percent = (options) => `${Math.round(shareLost(options, 60) * 100)}%`;
for (const [name, size] of Object.entries(WINDOWS)) {
  console.log(`\nBoats lost, ${name}`);
  console.table(Object.fromEntries([1, 2, 3, 4, 6, 8, 10].map((night) => [`Night ${night}`, {
    "dodges the bubbles": percent({ night, size, play: (game) => leads(game, true) }),
    "ignores them": percent({ night, size, play: (game) => leads(game, false) }),
  }])));
}
