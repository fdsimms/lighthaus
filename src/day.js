// A day on the island: what there is to do between two nights, and what each thing changes. There's time for three of them, so what isn't done
// is as much of a choice as what is. Like sea.js, this never draws or touches the page, and dayview.js and daypage.js show it.
//
// The first night of a run has no day before it, and neither does any night on the icy sea.
import { isOn, much } from "./forecasts.js";
import { canCook, DINNERS, serve } from "./dinners.js";
import { knownPeople, whoComes } from "./people.js";
import { SEEN } from "./puffins.js";
import { price, RUIN } from "./ruin.js";
import { counted, isShort, missing } from "./supplies.js";
import { choose, has, UPGRADES } from "./upgrades.js";
import { isFoggy } from "./veil.js";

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

/** How many supplies the cook makes last longer. With 2 he brought almost twice as many runs home as nobody, and more than anybody else at the camp. When supplies are oil he makes dinner instead (dinners.js). */
export const COOKED = 1;

/** What there is less of tonight once these have been done. */
const EASES = { dock: "monsters", lighthouse: "fog" };
/**
 * What each of these does something about tonight. It takes no time to ask them, so none of them takes a danger away (the owner's point, 30 December 2026:
 * no pirates for a whole night was far too much). Pirates let one boat go (`letGo`, sea.js), and only boats close to the sirens hear them (`isCalled`).
 */
export const HELPS = { pirate: "pirates", singer: "sirens", balloonist: "rocks" };
/** From left to right on the island. */
export const JOBS = ["dock", "lighthouse", "camp", "garden", "shed", "puffins", "beach"];

export const grown = (game) => Math.max(GROWN[Math.min(GROWN.length, Math.max(1, game.ripe)) - 1], missing(game));

/** Whether it's there at all today, done or not. Only what's any use is, so there's more to do as there are more dangers. */
export function isThere(game, id) {
  if (!game.day) return false;
  if (EASES[id]) return hasJob(game, id) || brokenAt(game, id).length > 0 || RUIN[game.day.done.repair]?.at === id;
  if (id === "camp") return atCamp(game).length > 0;
  if (id === "garden") return counted(game);
  // Only when something comes tonight that they can see (puffins.js).
  if (id === "puffins") return game.puffins && SEEN.some((one) => isOn(game, one));
  if (id === "shed") return game.offer.length > 0 || !!game.day.done.shed;
  return true;
}

/**
 * Whether there's a sea monster to feed at the dock, or a lens to clean at the lighthouse. Something can be broken at both, too. The lens can be cleaned on every day
 * before a night with fog, so from the first one on (the owner's choice, 30 December 2026, over only from night 7, when more fog drifts in).
 */
const hasJob = (game, id) => !!game.day.done[id] || (id === "dock" ? isOn(game, "monsters") && !game.tamed : isFoggy(game));
/** What there is to repair there (ruin.js). */
export const brokenAt = (game, id) => game.broken.filter((one) => RUIN[one].at === id);

/** Whether there's time for it, and it hasn't been done. Tonight's forecast comes first, because that's what a day gets ready for. The camp takes no time. */
export function canDo(game, id) {
  // A day in the village has its own (villageday.js).
  if (game.village) return false;
  if (EASES[id]) return canEase(game, id) || (hasTime(game) && !game.day.done.repair && brokenAt(game, id).length > 0);
  if (!isThere(game, id) || game.day.done[id]) return false;
  if (id === "camp") return !game.forecasts.length && atCamp(game).some((who) => canHelp(game, who));
  return hasTime(game, id);
}
/** The last bit of time is for the garden, when there wouldn't be enough for tonight without it. */
const hasTime = (game, id) => !!game.day && !game.forecasts.length && game.day.left > 0 && !(id !== "garden" && game.day.left === 1 && isShort(game));
/** The same for feeding the sea monster and cleaning the lens, without what's broken there. */
export const canEase = (game, id) => hasTime(game, id) && hasJob(game, id) && !game.day.done[id];
/** Whether he can repair this today. One thing a day, and never so that tonight couldn't be won anymore: then there still has to be time for the garden. */
export function canRepair(game, what) {
  if (!game.broken.includes(what) || !canDo(game, RUIN[what].at) || game.day.done.repair || game.supplies < price(game)) return false;
  return !missing({ ...game, supplies: game.supplies - price(game) }) || (!game.day.done.garden && game.day.left > 1);
}

/** Who's at the camp: a sailor who was picked up last night, and everybody who lives here (people.js). One of them can help each day. */
export const atCamp = (game) => [...(game.day?.guest ? ["sailor"] : []), ...game.people];

/** Whether that one is any help today. Nobody helps two days in a row, so each one who moves in is worth something. */
export function canHelp(game, who) {
  // How much food there is says how often he can cook.
  if (who === "cook" && game.oily) return DINNERS.some((id) => canCook(game, id));
  if (game.day.resting === who) return false;
  if (who === "cook") return counted(game);
  if (who === "carpenter") return game.day.left > 0 && isThere(game, "shed") && !game.day.done.shed;
  if (who === "pirate" || who === "singer") return isOn(game, HELPS[who]) && much(game, HELPS[who]) > 0 && !(who === "singer" && has(game, "wax"));
  return true;
}

/** Whether the garden has to be picked before tonight. Without that, a night could start that was lost already. */
export const mustPick = (game) => !!game.day && !game.day.done.garden && isShort(game);

/** What this one needs and there is: true for each of its parts that's in the shed. The carpenter has one that's missing. */
export function parts({ bag, day }, id) {
  const left = { ...bag }, there = UPGRADES[id].needs.map((what) => left[what]-- > 0), missing = there.indexOf(false);
  if (day?.spare && missing >= 0) there[missing] = true;
  return there;
}
export const canMake = (game, id) => game.offer.includes(id) && parts(game, id).every(Boolean);

/** Whether there's nothing left to do before the night: no time, or nothing there's any use for. Somebody at the camp can still help then. */
export const isOver = (game) => !!game.day && !game.forecasts.length && !JOBS.some((id) => id !== "camp" && canDo(game, id) && (id !== "shed" || game.offer.some((one) => canMake(game, one))) && (!EASES[id] || canEase(game, id) || brokenAt(game, id).some((one) => canRepair(game, one))));

/** The day after a night. `getReady` (home.js) has drawn what can be made and tonight's forecasts. */
export function newDay(game) {
  game.ripe++;
  if (!game.wasFed) game.fed = 0;
  game.wasFed = false;
  game.day = { time: TIME, left: TIME, done: {}, guest: game.rescued > 0, spare: false, resting: game.helped, beach: washUp(game) };
  game.helped = null;
  game.visitor = whoComes(game);
  game.quiet = game.visitor ? 0 : game.quiet + 1;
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

/** At the dock, the lighthouse, the garden or the puffins' burrows. Answers with what came of it, or null if it can't be done. */
export function doJob(game, id) {
  if (id === "shed" || id === "beach" || id === "camp" || !(EASES[id] ? canEase(game, id) : canDo(game, id))) return null;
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
  if (id === "puffins") game.eased.puffins = 1;
  spend(game, id);
  return did;
}

/** Repairs one of the things that were broken when he got here. It stays repaired in the runs after this one, too. */
export function repair(game, what) {
  if (!canRepair(game, what)) return null;
  const paid = price(game);
  game.supplies -= paid;
  game.broken = game.broken.filter((one) => one !== what);
  game.day.left--;
  game.day.done.repair = what;
  return { what: "repair", repaired: what, paid };
}

/**
 * Asks one of them at the camp to help. It takes no time, but only one of them can each day, so having more of them there is more to choose from. When
 * breakfast with the sailor took time and supplies, and he stayed for days, it was never worth it: a rescue comes after a bad night, with nothing to spare.
 * `dinner` is what the cook should make (dinners.js).
 */
export function askFor(game, who, dinner = null) {
  if (!canDo(game, "camp") || !atCamp(game).includes(who) || !canHelp(game, who)) return null;
  const did = { what: "camp", who }, cooks = who === "cook" && game.oily;
  if (cooks) {
    if (!canCook(game, dinner)) return null;
    game.food--;
    serve(game, dinner);
    did.dinner = dinner;
  }
  if (who === "sailor") game.day.left++, game.day.time++;
  if (who === "cook" && !cooks) game.supplies += did.supplies = COOKED;
  if (who === "carpenter") game.day.spare = true;
  if (HELPS[who]) game.eased[HELPS[who]] = 1;
  game.day.done.camp = who;
  if (who !== "sailor") game.helped = who;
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
  for (const thing of UPGRADES[id].needs) game.bag[thing] = Math.max(0, game.bag[thing] - 1);
  choose(game, id);
  spend(game, "shed");
  return { what: "shed", made: id };
}

/** What a day leaves behind that a page can keep, and only what it knows, for what was kept by another version of the game. */
export function knownDay(kept) {
  const all = NOTHING_YET();
  for (const what of Object.keys(all)) if (kept && what in kept && what !== "day") all[what] = structuredClone(kept[what]);
  if (kept?.day?.done && Array.isArray(kept.day.beach)) all.day = structuredClone(kept.day);
  return { ...all, people: knownPeople(all.people), newcomers: knownPeople(all.newcomers), visitor: knownPeople([all.visitor])[0] ?? null, letters: kept?.letters ?? 0 };
}

/**
 * What a run starts with, but for the people: `people` live on the island, and stay from one run to the next. `newcomers` are the ones who haven't been met by day yet,
 * and `joined` is whether one of them moved in during this run.
 * `food` is how many dinners there's food for (dinners.js).
 * `visitor` could move in tonight, `helped` was asked today, and `quiet` is how many nights in a row nobody has come (people.js).
 */
export const NOTHING_YET = () => ({ day: null, bag: { plank: 0, rope: 0, iron: 0, glass: 0 }, ripe: 0, fed: 0, wasFed: false, tamed: false, rescued: 0, wrecks: 0, eased: {}, people: [], newcomers: [], joined: false, helped: null, visitor: null, quiet: 0, food: 0 });
