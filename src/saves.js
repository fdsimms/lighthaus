// What the browser keeps: what lasts from one run to the next, the keeper's log, and the run that's being played, so that a page can be closed any time.
// The game was called Tiny Lighthouse until 29 December 2026. What's kept still goes by that name, or everybody would lose it.
import { knownDay } from "./day.js";
import { knownEve } from "./debuts.js";
import { knownForecasts } from "./forecasts.js";
import { moor, shipIsIn } from "./home.js";
import { comeOut } from "./island.js";
import { knownKeepsakes } from "./keepsakes.js";
import { cleanLog } from "./log.js";
import { knownLens } from "./lens.js";
import { knownPeople } from "./people.js";
import { knownPrizes } from "./prizes.js";
import { ALL_BROKEN, knownBroken } from "./ruin.js";
import { TOOLS } from "./sea.js";
import { START } from "./supplies.js";
import { known } from "./upgrades.js";

/** Everything it takes to go on with this run from here, by day or right before a night. `told` is what has been explained in it. */
export const runOf = (game, told) => structuredClone({
  night: game.night, saved: game.saved, lost: game.lost, supplies: game.supplies, tools: game.tools, looted: game.looted, has: game.has, offer: game.offer,
  forecasts: game.forecasts, brings: game.brings, tonight: game.tonight, ship: shipIsIn(game), broken: game.broken, lens: game.lens, eve: game.eve, island: knownDay(game), told,
});
/** The same, but only what there is and what can be, or null if that's no run. */
export function cleanRun(was, icy = false) {
  if (!Number.isInteger(was?.night) || was.night < 1) return null;
  const count = (value) => (Number.isInteger(value) && value > 0 ? value : 0), offer = known(was.offer), forecasts = knownForecasts(was.forecasts);
  return {
    night: was.night, saved: count(was.saved), lost: count(was.lost), supplies: icy ? null : Number.isInteger(was.supplies) ? was.supplies : START, looted: count(was.looted), told: Array.isArray(was.told) ? was.told : [],
    tools: Object.fromEntries(TOOLS.filter((tool) => tool in (was.tools ?? {})).map((tool) => [tool, count(was.tools[tool])])),
    has: Object.fromEntries(known(Object.keys(was.has ?? {})).map((id) => [id, 1])), offer, forecasts, brings: knownPrizes(was.brings, forecasts, offer), tonight: was.tonight ?? null, ship: !!was.ship, broken: knownBroken(was.broken), lens: knownLens(was.lens), eve: knownEve(was.eve), island: knownDay(was.island),
  };
}
/** Goes on with one. Whoever lives on the island, and the letters, are the ones there are now. A run from before the lighthouse was a ruin has nothing broken in it. */
export function takeUp(game, run) {
  const { told, ship, island, ...rest } = run, { people, newcomers, letters } = game;
  Object.assign(game, rest, island, { mode: "ashore", people: people.length ? people : island.people, newcomers: people.length ? newcomers : island.newcomers, letters: Math.max(letters, island.letters) });
  comeOut(game, "cottage");
  if (ship) moor(game);
}

/** `kind` is "ice-" for the icy sea, which has its own. With `nothing`, nothing is kept or read at all. */
export function makeSaves({ kind = "", nothing = false }) {
  const key = (what) => `tiny-lighthouse-${kind}${what}`;
  const read = (what) => { try { return nothing ? null : JSON.parse(localStorage.getItem(key(what))); } catch { return null; } };
  const write = (what, value) => { try { nothing || localStorage.setItem(key(what), JSON.stringify(value)); } catch {} };
  const drop = (what) => { try { nothing || localStorage.removeItem(key(what)); } catch {} };
  return {
    /** What lasts: the longest night, how many keepers sailed home, the upgrades and letters that were found, the people who moved in, what's still broken, and what keepers left when they sailed home. */
    kept: () => ({ best: Number(read("best")) || 0, homes: Number(read("homes")) || 0, letters: Number(read("letters")) || 0, found: known(read("found")), people: knownPeople(read("people")), newcomers: knownPeople(read("newcomers")), broken: kind || nothing ? [] : knownBroken(read("broken") ?? ALL_BROKEN), keepsakes: kind || nothing ? null : knownKeepsakes(read("keepsakes")) }),
    keep({ best, homes, letters, found, people, newcomers, broken, keepsakes }) {
      for (const [what, value] of Object.entries({ best, homes, letters, found, people, newcomers, broken, keepsakes })) write(what, value);
    },
    run: () => cleanRun(read("run"), kind === "ice-"),
    /** What `runOf` made. */
    keepRun: (run) => write("run", run),
    dropRun: () => drop("run"),
    /** The village (village.js). It has nothing to do with a run. */
    village: { read: () => read("village"), keep: (village) => write("village", village), drop: () => drop("village") },
    log: () => cleanLog(read("log")),
    keepLog: (log) => write("log", log),
    /** Everything but how loud it is and how much moves. */
    erase() {
      for (const what of ["best", "homes", "letters", "found", "people", "newcomers", "broken", "keepsakes", "run", "log", "village"]) drop(what);
    },
  };
}
