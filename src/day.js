// A day on the island: what there is to do between two nights, and what each thing changes. There's time for three of them, so what isn't done
// is as much of a choice as what is. Like sea.js, this never draws or touches the page, and dayview.js and daypage.js show it.
//
// The first night of a run has no day before it, and neither does any night on the icy sea.
import { isOn, much } from "./forecasts.js";
import { counted, isShort } from "./supplies.js";
import { choose, UPGRADES } from "./upgrades.js";

/** How many things there's time for, and how many can be carried up from the beach. */
export const TIME = 3, CARRY = 3;
/** What things are made of in the shed. */
export const STUFF = ["plank", "rope", "iron", "glass"];
/** What the garden gives, one, two and three or more days after it was last picked. */
export const GROWN = [2, 4, 6];
/** After this many days in a row of being fed, the sea monster leaves boats alone for the rest of the run, and only goes after pirates. */
export const TAMED = 3;
/** How many letters from the keeper before there are to find, one at a time. What they say is in daywords.js. */
export const LETTERS = 6;

/** What there is less of tonight once these have been done. */
const EASES = { dock: "monsters", cottage: "doze", lighthouse: "fog" };
/** From left to right on the island. */
export const JOBS = ["dock", "lighthouse", "cottage", "camp", "garden", "shed", "beach"];

export const grown = (game) => GROWN[Math.min(GROWN.length, Math.max(1, game.ripe)) - 1];

/** Whether it's there at all today, done or not. Only what's any use is, so there's more to do as there are more dangers. */
export function isThere(game, id) {
  if (!game.day) return false;
  if (id === "dock") return isOn(game, "monsters") && (!game.tamed || !!game.day.done.dock);
  if (id === "cottage" || id === "lighthouse") return isOn(game, EASES[id]) && (much(game, EASES[id]) > 0 || !!game.day.done[id]);
  if (id === "camp") return game.day.guest;
  if (id === "garden") return counted(game);
  if (id === "shed") return game.offer.length > 0 || !!game.day.done.shed;
  return true;
}

/** Whether there's time for it, and it hasn't been done. Tonight's forecast comes first, because that's what a day gets ready for. */
export const canDo = (game, id) => isThere(game, id) && !game.forecasts.length && game.day.left > 0 && !game.day.done[id] && !(id !== "garden" && id !== "camp" && game.day.left === 1 && isShort(game));

/** Whether the garden has to be picked before tonight. Without that, a night could start that was lost already. */
export const mustPick = (game) => !!game.day && !game.day.done.garden && isShort(game);

/** What this one needs and there is: true for each of its parts that's in the shed. */
export function parts(game, id) {
  const left = { ...game.bag };
  return UPGRADES[id].needs.map((what) => left[what]-- > 0);
}
export const canMake = (game, id) => game.offer.includes(id) && parts(game, id).every(Boolean);

/** Whether there's nothing left to do before the night: no time, or nothing there's any use for. */
export const isOver = (game) => !!game.day && !game.forecasts.length && !JOBS.some((id) => canDo(game, id) && (id !== "shed" || game.offer.some((one) => canMake(game, one))));

/** The day after a night. `getReady` (home.js) has drawn what can be made and tonight's forecasts. */
export function newDay(game) {
  game.ripe++;
  if (!game.wasFed) game.fed = 0;
  game.wasFed = false;
  game.day = { time: TIME, left: TIME, done: {}, guest: game.rescued > 0, beach: washUp(game) };
}

const shuffled = (game, list) => list.map((one) => [game.random(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);

/** What washed up: everything for one of the things that can be made, what fits of another, and more after a night when something sank. */
function washUp(game) {
  const [first = [], second = []] = shuffled(game, game.offer).map((id) => UPGRADES[id].needs), count = Math.min(6, 4 + game.wrecks);
  const list = [...first, ...shuffled(game, second)].slice(0, count);
  while (list.length < count) list.push(STUFF[Math.floor(game.random() * STUFF.length)]);
  if (game.letters < LETTERS && game.random() < 0.4) list[count < 6 ? count : 5] = "bottle";
  return shuffled(game, list);
}

/** One thing less there's time for. */
function spend(game, id) {
  game.day.done[id] = true;
  game.day.left--;
}

/** At the dock, the lighthouse, the cottage, the camp or the garden. Answers with what came of it, or null if it can't be done. */
export function doJob(game, id) {
  if (id === "shed" || id === "beach" || !canDo(game, id)) return null;
  const did = { what: id };
  if (EASES[id]) game.eased[EASES[id]] = 1;
  if (id === "dock") {
    game.wasFed = true;
    game.tamed = ++game.fed >= TAMED;
    Object.assign(did, { fed: game.fed, tamed: game.tamed });
  }
  if (id === "garden") {
    did.supplies = grown(game);
    game.supplies += did.supplies;
    game.ripe = 0;
  }
  // A sailor who was picked up last night helps out today. When breakfast took time and supplies, and he stayed for days, it was never worth it: a
  // rescue comes after a bad night, with nothing to spare.
  if (id === "camp") {
    game.day.left += 2;
    game.day.time++;
  }
  spend(game, id);
  return did;
}

/** Takes up to three things home from the beach, by where they are in `day.beach`. A letter is read right away. */
export function comb(game, picks) {
  const taken = [...new Set(picks)].filter((i) => game.day?.beach[i]).slice(0, CARRY);
  if (!taken.length || !canDo(game, "beach")) return null;
  const did = { what: "beach", things: taken.map((i) => game.day.beach[i]), letter: null };
  for (const thing of did.things) if (thing === "bottle") did.letter = game.letters++;
  else game.bag[thing]++;
  spend(game, "beach");
  return did;
}

/** Makes one of the three in the shed, out of what's there. It lasts for the whole run. */
export function make(game, id) {
  if (!canDo(game, "shed") || !canMake(game, id)) return null;
  for (const thing of UPGRADES[id].needs) game.bag[thing]--;
  choose(game, id);
  spend(game, "shed");
  return { what: "shed", made: id };
}

/** What a day leaves behind that a page can keep, and only what it knows, for what was kept by another version of the game. */
export function knownDay(kept) {
  const all = NOTHING_YET();
  for (const what of Object.keys(all)) if (kept && what in kept && what !== "day") all[what] = structuredClone(kept[what]);
  if (kept?.day?.done && Array.isArray(kept.day.beach)) all.day = structuredClone(kept.day);
  return { ...all, letters: kept?.letters ?? 0 };
}

/** What a run starts with. */
export const NOTHING_YET = () => ({ day: null, bag: { plank: 0, rope: 0, iron: 0, glass: 0 }, ripe: 0, fed: 0, wasFed: false, tamed: false, rescued: 0, wrecks: 0, eased: {} });
