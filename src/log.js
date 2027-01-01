// The keeper's log: what has been done in every run together, the feats, and what the player picked to look at. It counts, and logpage.js shows it.
// Like sea.js, this never draws or touches the page.
import { FEATS, giverOf } from "./feats.js";
import { drifts } from "./fog.js";
import { DANGERS, isOn } from "./forecasts.js";
import { FOES, MEETS } from "./meetwords.js";
import { FIRST_PAINT, PAINTS } from "./paint.js";
import { HATS, hasPattern, isPattern } from "./keepsakes.js";
import { COAT_NAMES, FEAT_COATS } from "./coats.js";

const NONE = () => ({ nights: 0, boats: 0, sent: 0, pirates: 0, sailors: 0, made: 0, repaired: 0 });
/** `run` is this run's part of it, and `tonight` what the feats of one night ask for. `welcomed` is whether the first letter has been read, and `introduced` is who has had an intro (meet.js). */
export const newLog = () => ({ runs: 0, ...NONE(), feats: [], met: [], introduced: [], coat: null, hat: null, paint: FIRST_PAINT, pattern: "bands", welcomed: false, run: NONE(), tonight: { used: 0, pirates: 0, fog: false } });

/** Only what there is, for a log that was kept by another version of the game. */
export function cleanLog(was) {
  const log = newLog(), count = (value) => (Number.isInteger(value) && value > 0 ? value : 0), ids = (list, all) => [...new Set(Array.isArray(list) ? list : [])].filter((id) => Object.hasOwn(all, id));
  if (!was || typeof was !== "object") return log;
  log.runs = count(was.runs);
  for (const what of Object.keys(NONE())) log[what] = count(was[what]), log.run[what] = count(was.run?.[what]);
  Object.assign(log, { feats: ids(was.feats, FEATS), met: ids(was.met, DANGERS), introduced: [...new Set(Array.isArray(was.introduced) ? was.introduced : [])].filter((who) => [...MEETS, ...FOES].includes(who)), welcomed: !!was.welcomed });
  Object.assign(log.tonight, { used: count(was.tonight?.used), pirates: count(was.tonight?.pirates), fog: !!was.tonight?.fog });
  if (Object.hasOwn(PAINTS, was.paint)) log.paint = was.paint;
  if (COAT_NAMES.includes(was.coat)) log.coat = was.coat;
  if (Object.hasOwn(HATS, was.hat)) log.hat = was.hat;
  if (isPattern(was.pattern)) log.pattern = was.pattern;
  return log;
}

/** Once for every thing that happens, in the order it does. Answers with the feats that were done by it. */
export function note(log, game, one) {
  const add = (what, much = 1) => { log[what] += much, log.run[what] += much; };
  if (one.what === "began") log.runs++, (log.run = NONE());
  if (one.what === "night") {
    log.tonight = { used: 0, pirates: 0, fog: drifts(game) };
    for (const id of Object.keys(DANGERS)) if (isOn(game, id) && !log.met.includes(id)) log.met.push(id);
  }
  if (one.what === "used") log.tonight.used++;
  if (one.what === "docked" && !one.ferry && !one.who) add("boats");
  if (one.what === "docked" || one.what === "rescued") add("sailors", one.crews + one.guests.length);
  if (one.what === "piratesWrecked") add("pirates"), log.tonight.pirates++;
  if (one.what === "shed") add("made");
  if (one.what === "repair") add("repaired");
  if (one.what === "morning") add("nights"), add("boats", one.waited), add("sent", one.of);
  const done = Object.keys(FEATS).filter((id) => !log.feats.includes(id) && FEATS[id].on.includes(one.what) && FEATS[id].is(one, game, log));
  log.feats.push(...done);
  return done;
}

/** Whether the player can wear this coat: one for every keeper who sailed home, in turn, and the ones feats give. */
export const hasCoat = (log, homes, id) => (id in FEAT_COATS ? log.feats.includes(giverOf("coat", id)) : COAT_NAMES.indexOf(id) <= homes);
export const hasPaint = (log, id) => id === FIRST_PAINT || log.feats.includes(giverOf("paint", id));
export const hasHat = (log, id) => log.feats.includes(giverOf("hat", id));
/** What keepers have `left` (keepsakes.js), with the hat on and the lighthouse painted the way the player picked. */
export const keepsakesIn = (log, left) => ({ things: [...left.things], painted: [...left.painted], pattern: hasPattern(left, log.pattern) ? log.pattern : "bands", hat: log.hat === "knit" && hasHat(log, "knit") });
