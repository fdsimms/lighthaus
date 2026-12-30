// What a night or a run came to, for the panel that counts it out (tally.js). It only looks at the game.
import { RUIN } from "./ruin.js";
import { counted } from "./supplies.js";

const BROKEN = Object.keys(RUIN).length;

/**
 * After a night. `one` is what `step` answered in the morning, and `before` how many supplies there were when the night started. `extra` is what else
 * there is to say, one line for each.
 */
export function nightTally(game, { brought, of, waited, used }, before, extra) {
  const came = counted(game) ? game.supplies + used - before : 0;
  return {
    title: `Night ${game.night - 1} is over`, fleet: { in: brought + waited, of },
    rows: counted(game) ? [{ word: "Supplies you had", to: before }, { word: "Brought in", to: came, sign: "+" }, { word: "Used tonight", to: used, sign: "−" }, { word: "Left", to: game.supplies, from: before, sum: true }] : [{ word: "Boats in", to: brought + waited, of }],
    lines: extra, stamp: of > 1 && brought + waited >= of ? "All in" : null,
  };
}
/** After a run. `run` is what the log counted in it. What's repaired counts for the next one (ruin.js), so it's there until all of it is, and once more then. */
export function runTally(game, { title, lines, nights, word, longest, run }) {
  const rows = [...(nights ? [{ word, to: nights }] : []), { word: "Boats brought in", to: game.saved }];
  if (run?.pirates) rows.push({ word: "Pirate ships wrecked", to: run.pirates });
  if (run?.sailors) rows.push({ word: "People picked up", to: run.sailors });
  if (game.broken.length || run?.repaired) rows.push({ word: "Repaired so far", to: BROKEN - game.broken.length, of: BROKEN });
  return { title, before: lines, rows, lines: [], stamp: longest ? "Longest run" : null };
}
