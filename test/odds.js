// `npm run odds`: how many boats the simulated player loses, night by night. Look at it before and after changing how hard the game is.
// `npm run odds -- upgrades` says what each upgrade is worth, `npm run odds -- runs` how far whole runs get with them,
// and `npm run odds -- forecasts` what more or none of each danger does to a night. `npm run odds -- ice` is about the icy sea.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DANGERS } from "../src/forecasts.js";
import { PEOPLE } from "../src/people.js";
import { UPGRADES } from "../src/upgrades.js";
import { shareLostOnIce } from "./onice.js";
import { leads, person, playRun, shareLost, WINDOWS } from "./player.js";

const [what = "nights", name] = process.argv.slice(2);
if (!name) for (const window of Object.keys(WINDOWS)) spawn(process.execPath, [fileURLToPath(import.meta.url), what, window], { stdio: "inherit" });
else if (what === "upgrades") {
  const ids = Object.keys(UPGRADES);
  const worth = (has) => `${Math.round((100 * [6, 8].reduce((sum, night) => sum + shareLost({ night, size: WINDOWS[name], has, play: person() }, 70), 0)) / 2)}%`;
  console.log(`\nBoats lost on nights 6 and 8 with one upgrade, by a player more like a person, ${name}\nNone ${worth({})}, ${ids.map((id) => `${UPGRADES[id].name} ${worth({ [id]: 1 })}`).join(", ")}`);
} else if (what === "forecasts") {
  const share = (night, tonight) => `${Math.round(100 * shareLost({ night, size: WINDOWS[name], tonight, play: person() }, 90))}%`;
  const table = Object.fromEntries([["usual", {}], ...Object.keys(DANGERS).map((id) => [DANGERS[id].name, { id }])].map(([label, { id }]) => [label, Object.fromEntries([5, 6, 8].filter((night) => !id || DANGERS[id].from < night).flatMap((night) =>
    id ? [[`${night}, more`, share(night, { more: id })], [`${night}, none`, share(night, { none: id })]] : [[`${night}, more`, share(night, null)]]))]));
  console.log(`\nBoats lost with more or none of a danger, on nights 5, 6 and 8, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "ice") {
  const row = (play, nights = 20) => Object.fromEntries([1, 2, 3, 4, 5].map((night) => {
    const { share, oil } = shareLostOnIce({ night, size: WINDOWS[name], play }, nights);
    return [`Night ${night}`, `${Math.round(share * 100)}%${oil ? `, dry ${oil.toFixed(1)}` : ""}`];
  }));
  const like = (how) => row(() => person(how));
  const table = { careful: row(() => (game) => leads(game)), "more like a person": like(), "ignores whales": like({ feeds: false }), "ignores ice and icebergs": like({ looks: false }), "bunches boats": like({ gathers: true }), "does nothing": row(undefined, 6) };
  console.log(`\nBoats lost on the icy sea, and how many times a night the oil ran out, ${name}`);
  console.table(table);
} else if (what === "runs") {
  const hidden = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden), people = Object.keys(PEOPLE);
  const gets = (options, count = 100) => `${Math.round((100 * Array.from({ length: count }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, found: hidden, sails: true, ...options }).homes).filter(Boolean).length) / count)}%`;
  const middle = (options) => {
    const list = Array.from({ length: 50 }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, ...options }).night).sort((a, b) => a - b);
    return `night ${list[25]} (8 in 10 between ${list[5]} and ${list[44]})`;
  };
  console.log(`\nWhere a run ends, for a player more like a person, ${name}\nDoes nothing by day: ${middle({ day: () => {} })}\nMakes nothing: ${middle({ day: ["camp", "need", "dock", "cottage", "lighthouse", "garden"] })}\nThe first eight: ${middle({})}\nThe first eight, and leaves whoever could move in: ${middle({ play: person({ meets: false }) })}\nAll of them: ${middle({ found: hidden })}\nSails home with all of them: ${gets({})}, and ${gets({ play: (game) => leads(game, { tools: true }) }, 40)} with perfect aim\nThe same, and leaves whoever could move in: ${gets({ play: person({ meets: false }) })}, and ${gets({ play: (game) => leads(game, { tools: true, meets: false }) }, 40)}\nThe same, with everybody living there since an earlier run: ${gets({ people })}, and ${gets({ people, play: (game) => leads(game, { tools: true }) }, 40)}`);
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
