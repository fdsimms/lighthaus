// `npm run odds`: how many boats the simulated player loses, night by night. Look at it before and after changing how hard the game is.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { leads, shareLost, WINDOWS } from "./player.js";

const [name] = process.argv.slice(2);
if (!name) for (const window of Object.keys(WINDOWS)) spawn(process.execPath, [fileURLToPath(import.meta.url), window], { stdio: "inherit" });
else {
  const percent = (night, how) => `${Math.round(shareLost({ night, size: WINDOWS[name], play: (game) => leads(game, how) }, 60) * 100)}%`;
  const table = Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 10].map((night) => [`Night ${night}`, {
    careful: percent(night, {}),
    "ignores bubbles": percent(night, { dodges: false }),
    "ignores pirates": percent(night, { fights: false }),
    "ignores sirens": percent(night, { chases: false }),
    "leaves sailors": percent(night, { rescues: false }),
    "doesn't fish": percent(night, { fishes: false }),
  }]));
  console.log(`\nBoats lost, ${name}`);
  console.table(table);
}
