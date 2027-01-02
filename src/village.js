// The village (docs/village.md), which is only on the test page so far: five nights where the keeper sends the people who live there out to somebody who can't get in by themselves. Whoever goes takes a
// rowboat and a lantern, and follows the light like every other boat. Some of them don't come back. This is who lives there, who's out, who's missing and when they turn up again. Like sea.js,
// which calls it, it never draws or touches the page.
import { newGlow } from "./glow.js";
import { comeOut } from "./island.js";
import { PEOPLE } from "./people.js";

export const NIGHTS = 5;
/** How many can go out on one night. There's one light. */
export const CREWS = 2;
/** What's fetched on the fourth night, which isn't a person. */
export const POT = "pot";
export const isPerson = (who) => who !== POT;

/**
 * What each of them is like in a boat. Nothing on the page says so, because it's for the player to find out (the owner's choice, 31 December 2026, over cards that say how somebody works). `speed` is how
 * fast they row, next to a boat that passes by. `sinks` is after how many seconds the carpenter's own boat is full of water. `feeds` is how much longer whoever was with the cook can hold on, in seconds.
 */
export const ROWS = {
  cook: { speed: 0.8, feeds: 20 },
  carpenter: { speed: 1.4, sinks: 75 },
  pirate: { speed: 1, pardoned: true, shy: true },
  balloonist: { speed: 1 },
  singer: { speed: 1 },
};
/** How long the ones who are fetched hold on to what they're on, and the ones who were sent and ended up in the water, in seconds. It goes by how wide the sea is, too. */
const HOLDS = { stranger: 62, own: 30, far: 0.16 };

/** What each of them lost, and is glad to have back. It washes up once they've said so. */
export const WANTS = { cook: "ladle", carpenter: "level", pirate: "spyglass" };
/** What washes up of somebody who didn't come back, whether they will or not. */
export const SIGNS = { cook: "hat", carpenter: "oar", pirate: "boot", balloonist: "oar", singer: "oar" };

export const newVillage = () => ({
  washed: false, // whether the cook lost his boat on the first night, and came in by the beach
  missing: [], // who was sent and didn't come back: `who`, on which night (`since`), and the morning that they turn up (`back`), which is null when they don't in these five nights
  targets: [], // who or what is out there tonight
  sent: [], // who was sent tonight
  trips: [], // everybody who was ever sent: `who`, `night` and for `whom`
  fetched: [], // who was brought in by somebody who was sent
  pot: false, // whether the cook has his big pot back
  has: {}, // what each of them got back (`WANTS`)
  asked: [], // who has said what they lost
  held: [], // what the keeper has in his pocket
  left: [], // whose thing from the beach lies on their seat at the fire
  day: null, // what there is today: `talked`, `finds` and who came `back`
});

/** Starts it: the keeper is alone, and it's the evening of the first night. */
export function startVillage(game) {
  Object.assign(game, { night: 1, mode: "ashore", saved: 0, lost: 0, dawn: 0, has: {}, offer: [], forecasts: [], people: [], newcomers: [], specials: [], broken: [], homes: 0, coat: null, keepsakes: null, supplies: null, endless: true, oily: false, glow: null, met: null, eve: null, village: newVillage() });
  plan(game);
}

const isHere = (game, who) => game.people.includes(who);
export const isMissing = (game, who) => game.village.missing.some((one) => one.who === who);
/** Somebody the keeper hasn't had on the island yet. */
const notYet = (game) => ["carpenter", "pirate", "balloonist", "singer"].filter((who) => !isHere(game, who) && !isMissing(game, who));

/** Who can't get in by themselves tonight. It's known in the evening, because that's when they talk about it. */
function plan(game) {
  const { village, night } = game, others = notYet(game);
  village.sent = [];
  village.targets = night === 1 ? ["cook"] : night === 2 || night === 3 ? others.slice(0, 1) : night === 4 ? [POT] : others.slice(0, CREWS);
}

/** Whether there's anybody to send, and something to send them to. */
export const canSend = ({ village, people, night }) => night > 1 && night <= NIGHTS && village.targets.length > 0 && people.length > 0;
/** Sends these, for tonight. Nobody has to go. Answers who goes. */
export function send(game, who) {
  const { village } = game;
  village.sent = canSend(game) ? [...new Set(who)].filter((one) => isHere(game, one)).slice(0, Math.min(CREWS, village.targets.length)) : [];
  return village.sent;
}

/** What's out there tonight, the way the test page says it (trying.js). There's more of it on a wide sea, where a boat has a lot more room to get away. */
export function dangersOf({ night, place }) {
  const much = place.wide ? 2 : 1;
  return { pirates: night === 3 || night === 5 ? much : 0, monsters: night > 3 ? much : 0, sirens: 0, wind: 0, fog: 0, veils: night > 1 ? 1 : 0, fish: 0, load: 0, food: 0, ship: 0, squid: 0, whale: 0, kaiju: 0, guests: [] };
}

/** How many rocks there are. On a phone that's upright there's so little room that two more of them doubled how many didn't come back. */
export const rocksFor = ({ place, night }) => (place.wide ? 2 + Math.floor(night * 0.8) : 2 + Math.floor(night * 0.4));

/** When the night starts, the ones who go leave the island. Answers the boats they're in, for `startNight` to put in the water. */
export function rowOut(game) {
  const { village, place: { dock } } = game;
  game.people = game.people.filter((who) => !village.sent.includes(who));
  village.trips.push(...village.sent.map((who) => ({ who, night: game.night, whom: [...village.targets] })));
  return village.sent.map((who, i) => ({ who, guests: [who], rower: true, away: false, x: dock.x - 15 - i * 5, y: dock.y + 1 + i * 13, a: Math.PI, left: true, wet: 0, speed: 11.5 * ROWS[who].speed }));
}
export const holdsOf = ({ place }, kind, who = null) => (who === POT ? Infinity : HOLDS[kind] + place.W * HOLDS.far);

/**
 * Whether a boat can get them out of the water. Nobody on a boat that passes by sees somebody who's that low in it, so it has to be one that was sent. The ones who were sent have a lantern, and anybody can
 * see that. When nobody was there who could go, a boat that's led right to them does.
 */
export const canFetch = (boat, one) => !one.low || !!boat.rower;
/** Nobody can see them, as long as somebody could have been sent. */
export const isLow = (game) => game.village.sent.length > 0 || game.people.length > 0;

/** Water in the carpenter's boat, from 0 to 1. Answers whether it goes down now. */
export function leakIn(boat, dt) {
  const { sinks } = ROWS[boat.who];
  if (!sinks || !boat.away) return false;
  boat.wet = Math.min(1, boat.wet + dt / sinks);
  return boat.wet >= 1;
}

/** Whoever is on a boat that's in is home. Answers who lives there from now on, or again. */
export function comeHome(game, boat) {
  const { village } = game, { guests = [] } = boat, who = guests.filter(isPerson), fresh = who.filter((one) => !village.trips.some((trip) => trip.who === one));
  if (guests.includes(POT)) village.pot = true;
  game.people.push(...who);
  village.fetched.push(...fresh);
  boat.guests = [];
  return guests;
}

/** Who got to the island tonight for the first time, before it's counted in the morning. `before` is who was there when it got dark. The cook always makes it. */
export function whoCame(game, before) {
  const { night, village: { sent, trips } } = game, came = game.people.filter((who) => !before.includes(who) && !sent.includes(who) && !trips.some((trip) => trip.who === who));
  return night === 1 && !isHere(game, "cook") ? ["cook"] : came;
}

/** The fifth night by itself, with two who were sent and two to get, to try a glow on the water (glow.js). `glows` is whether there is one. */
export function startGlowNight(game, glows) {
  startVillage(game);
  Object.assign(game, { night: NIGHTS, people: ["cook", "carpenter", "pirate"], glow: glows ? newGlow() : null });
  plan(game);
  send(game, ["cook", "pirate"]);
}

/** Counts who was sent and isn't back, once the night is over. The cook always makes it on the first night, with or without his boat. */
export function countMissing(game) {
  const { village, night } = game;
  for (const who of village.sent) if (!isHere(game, who)) goMissing(village, night, who);
  if (night === 1 && !isHere(game, "cook")) {
    game.people.push("cook");
    village.washed = true;
  }
  return village.missing.filter(({ since }) => since === night).map(({ who }) => who);
}
/** The first one always comes back, so that everybody who plays these five nights sees it happen. */
const goMissing = (village, night, who) => void village.missing.push({ who, since: night, back: village.missing.length || village.returned || night >= NIGHTS ? null : Math.max(NIGHTS, night + 2) });

/** The morning after a night, in place of what `getReady` (home.js) gets ready. `night` is the one that's coming. */
export function newMorning(game) {
  const { village, night } = game;
  Object.assign(game, { offer: [], forecasts: [], brings: null, tonight: null, eased: {}, day: null, newcomers: [] });
  const back = village.missing.filter((one) => one.back !== null && one.back <= night).map(({ who }) => who);
  village.missing = village.missing.filter(({ who }) => !back.includes(who));
  if (back.length) village.returned = back[0];
  village.left = village.left.filter((who) => !back.includes(who));
  game.people.push(...back);
  const signs = village.missing.filter(({ since }) => since === night - 1).map(({ who }) => ({ what: SIGNS[who], who }));
  const lost = village.asked.filter((who) => isHere(game, who) && !village.has[who] && !village.held.includes(WANTS[who])).map((who) => ({ what: WANTS[who], for: who }));
  village.day = { talked: [], finds: [...signs, ...lost], back, up: [] };
  plan(game);
}

/** The keeper picks something up off the beach. Answers it, or null. */
export function pickFind(game, i) {
  const { day, held } = game.village, [find = null] = day?.finds.splice(i, 1) ?? [];
  if (find?.for) held.push(find.what);
  else if (find) game.village.left.push(find.who);
  return find;
}
/** He talks to somebody. They get back what they lost, when he has it. Answers what there is to say: `gives`, or whether it's the first time today. */
export function talk(game, who) {
  const { village } = game, { day, held } = village, what = WANTS[who];
  if (!day || !isHere(game, who)) return null;
  const first = !day.talked.includes(who), gives = !!what && held.includes(what) ? what : null;
  if (gives) {
    village.held = held.filter((one) => one !== gives);
    village.has[who] = gives;
  }
  const asks = !isDone(game) && !gives && first && !!what && !village.has[who] && !village.asked.includes(who);
  if (asks) village.asked.push(who);
  if (first) day.talked.push(who);
  return { who, first, gives, asks, back: day.back.includes(who) };
}

/** Everybody who was ever here, and whether they still are, for the last morning. */
export const everybody = (game) => Object.keys(PEOPLE).flatMap((who) => (isHere(game, who) ? { who, here: true } : isMissing(game, who) ? { who, here: false } : []));
export const isDone = ({ village, night }) => !!village && night > NIGHTS;

// ===== What's kept of it =====
/** Where somebody can come back to: an evening at the fire, a night with the ones who were sent, and a day. */
const PARTS = ["evening", "night", "day"];
/** Everything it takes to go on from here. A night is kept right before it starts, so one that's left starts over, with the same people out there. */
export const villageOf = ({ night, saved, people, village }, part) => structuredClone({ part, night, saved, people, village });
/** Somebody who was sent is lost for good as soon as it happens: closing the page doesn't bring them back (docs/village.md). `kept` is what's kept of this night, and it's changed. */
export function loseFrom(kept, who) {
  const { night, village } = kept;
  if (!village.sent.includes(who)) return;
  village.trips.push({ who, night, whom: [...village.targets] });
  goMissing(village, night, who);
  village.sent = village.sent.filter((one) => one !== who);
  kept.people = kept.people.filter((one) => one !== who);
}
/** The same, but only what there is and what can be, or null if that's no village. */
export function cleanVillage(was) {
  if (!PARTS.includes(was?.part) || !Number.isInteger(was.night) || was.night < 1 || was.night > NIGHTS + 1 || !was.village || typeof was.village !== "object") return null;
  const { village } = was, list = (value) => (Array.isArray(value) ? value : []), someone = (who) => Object.hasOwn(PEOPLE, who), folk = (value) => [...new Set(list(value).filter(someone))], own = (value, all) => [...new Set(list(value).filter((one) => all.includes(one)))];
  const people = folk(was.people), things = Object.values(WANTS), missing = list(village.missing).filter((one) => someone(one?.who) && !people.includes(one.who) && Number.isInteger(one.since)).map(({ who, since, back }) => ({ who, since, back: Number.isInteger(back) ? back : null }));
  const targets = [...new Set(list(village.targets).filter((one) => one === POT || (someone(one) && !people.includes(one))))], day = village.day;
  if (was.part === "day" && !day) return null;
  return {
    part: was.part, night: was.night, saved: Number.isInteger(was.saved) && was.saved > 0 ? was.saved : 0, people,
    village: {
      ...newVillage(), washed: !!village.washed, pot: !!village.pot, missing, targets, sent: own(village.sent, people), fetched: folk(village.fetched), left: folk(village.left), asked: folk(village.asked), held: own(village.held, things),
      trips: list(village.trips).filter((one) => someone(one?.who) && Number.isInteger(one.night)).map(({ who, night, whom }) => ({ who, night, whom: list(whom) })),
      has: Object.fromEntries(Object.entries(WANTS).filter(([who]) => village.has?.[who] === WANTS[who])), ...(someone(village.returned) ? { returned: village.returned } : {}),
      day: day && { talked: folk(day.talked), back: own(day.back, people), up: own(day.up, people), finds: list(day.finds).filter((one) => (someone(one?.who) && one.what === SIGNS[one.who]) || (someone(one?.for) && one.what === WANTS[one.for])).map(({ what, who, for: whose }) => (who ? { what, who } : { what, for: whose })) },
    },
  };
}
/** Goes on with one that was kept. Answers which part of the day it is. */
export function takeUpVillage(game, { part, ...kept }) {
  startVillage(game);
  Object.assign(game, structuredClone(kept));
  comeOut(game, "cottage");
  return part;
}
