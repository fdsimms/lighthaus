// `npm run odds`: how many boats the simulated player loses, night by night. Look at it before and after changing how hard the game is.
// `npm run odds -- upgrades` says what each upgrade is worth, and `npm run odds -- runs` how far whole runs get with them.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { UPGRADES } from "../src/upgrades.js";
import { leads, person, playRun, shareLost, WINDOWS } from "./player.js";

const [what = "nights", name] = process.argv.slice(2);
if (!name) for (const window of Object.keys(WINDOWS)) spawn(process.execPath, [fileURLToPath(import.meta.url), what, window], { stdio: "inherit" });
else if (what === "upgrades") {
  const ids = Object.keys(UPGRADES);
  const worth = (has) => `${Math.round((100 * [6, 8].reduce((sum, night) => sum + shareLost({ night, size: WINDOWS[name], has, play: person() }, 70), 0)) / 2)}%`;
  console.log(`\nBoats lost on nights 6 and 8 with one upgrade, by a player more like a person, ${name}\nNone ${worth({})}, ${ids.map((id) => `${UPGRADES[id].name} ${worth({ [id]: 1 })}`).join(", ")}`);
} else if (what === "runs") {
  const middle = (options) => {
    const list = Array.from({ length: 50 }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, ...options }).night).sort((a, b) => a - b);
    return `night ${list[25]} (8 in 10 between ${list[5]} and ${list[44]})`;
  };
  const hidden = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden);
  // One that isn't an upgrade is never on offer, so nothing is taken.
  console.log(`\nWhere a run ends, for a player more like a person, ${name}\nNo upgrades: ${middle({ pick: () => "" })}\nThe first eight: ${middle({})}\nAll of them: ${middle({ found: hidden })}`);
} else {
  const percent = (night, how) => `${Math.round(shareLost({ night, size: WINDOWS[name], play: (game) => leads(game, how) }, 60) * 100)}%`;
  const table = Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 10].map((night) => [`Night ${night}`, {
    careful: percent(night, {}),
    "ignores bubbles": percent(night, { dodges: false }),
    "ignores pirates": percent(night, { fights: false }),
    "ignores sirens": percent(night, { chases: false }),
    "leaves sailors": percent(night, { rescues: false }),
    "doesn't fish": percent(night, { fishes: false }),
    "bunches boats": percent(night, { gathers: true }),
    "lets them sleep": percent(night, { wakes: false }),
  }]));
  console.log(`\nBoats lost, ${name}`);
  console.table(table);
}
