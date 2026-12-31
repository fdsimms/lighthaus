// The forecast: from night 4, two dangers to choose between each evening. The one that's picked comes in force, and the other one stays away.
// What each of them changes is in sea.js, where `much` asks how much of it there is tonight.
// The cards are short enough for a phone 320 wide, where a longer one covers the keeper.

/**
 * `from` is the night each one first comes on. It's only in a forecast after that, because the player has to have met it to choose.
 * `does` is what more of it means, and `none` what it's like without any. `too` is for a night that brings something (prizes.js), when it comes along with the other one.
 * There are always some sea monsters: a night with none was so much easier that they were never the ones to pick.
 */
export const DANGERS = {
  monsters: { name: "Sea monsters", from: 2, does: "Big ones come up tonight.", none: "Fewer sea monsters.", too: "Some sea monsters too." },
  pirates: { name: "Pirates", from: 3, does: "More of their ships come.", none: "No pirates.", too: "Some pirates too." },
  wind: { name: "Strong wind", from: 5, does: "It blows the boats in fast.", none: "No wind.", too: "Some wind too." },
  sirens: { name: "Sirens", from: 6, does: "They come early and return.", none: "No sirens.", too: "Sirens too." },
  fog: { name: "Thick fog", from: 7, does: "It closes again sooner.", none: "Fog only on the rocks.", too: "Some fog drifts in too." },
};
const IDS = Object.keys(DANGERS);

/** One more pirate ship a night for every so many rocks that a big blast took out of this run's sea. */
const ROCKS_EACH = 4;
export const morePirates = ({ cleared }) => Math.floor(cleared / ROCKS_EACH);

/** Two of the dangers there have been, in any order. None before night 4, when there haven't been two yet. */
export function offerForecasts(game) {
  // Sea monsters aren't a danger anymore once one is on the keeper's side (day.js). In a sea that has hardly any rocks left, fog and sirens aren't either, and
  // pirates are the only one that matters, so they're there every night.
  const past = [...(game.tamed ? ["monsters"] : []), ...(morePirates(game) ? ["fog", "sirens", "pirates"] : [])];
  const met = IDS.filter((id) => DANGERS[id].from < game.night && !past.includes(id)), out = [];
  if (met.length < 2) return [];
  while (out.length < 2) out.push(...met.splice(Math.floor(game.random() * met.length), 1));
  return out;
}

/** Takes one of the two, for tonight. The other one stays away, unless this one brings something. Answers whether it was one of them. */
export function pickForecast(game, id) {
  if (!game.forecasts.includes(id)) return false;
  game.tonight = { more: id, none: game.brings?.[id] ? null : game.forecasts.find((other) => other !== id) };
  game.forecasts = [];
  return true;
}

/** Whether a night is late enough for a danger. On the test page (trying.js) it can be any night, and what's in none of them yet only comes there. */
export const isOn = ({ night, tonight }, id) => (tonight?.set ? tonight.set[id] > 0 : night >= (DANGERS[id]?.from ?? Infinity));

/** The night of the first ship home (home.js). */
export const LAST_NIGHT = 8;
/**
 * Whether the kaiju (kaiju.js) comes tonight: once in every run, on the night of the first ship home. It's in the game by the owner's choice (31 December 2026: "put the kaiju fight in the game"), after trying
 * it on the test page (trying.js), where it can be any night, and `fights` is false to compare the game with one without it (test/odds.js).
 */
export const hasKaiju = ({ fights, night, tonight, icy }) => !icy && (tonight?.set ? tonight.set.kaiju > 0 : fights && night === LAST_NIGHT);

/**
 * How much of a danger there is tonight: 0 is none, 1 is as much as on any night like it, and 2 is more. There are fewer sea monsters once one was fed (day.js).
 * A clean lens takes no fog away, and asking somebody for help (`HELPS`) only changes what the others do, because it takes no time.
 */
export const much = ({ tonight, eased }, id) => Math.max(0, (tonight?.set ? tonight.set[id] : tonight?.more === id ? 2 : tonight?.none === id ? 0 : 1) - (id === "monsters" && eased?.monsters ? 1 : 0));

/** Only the ones there are, and only as a pair, for what was kept by another version of the game. */
export const knownForecasts = (ids) => (Array.isArray(ids) && ids.length === 2 && ids[0] !== ids[1] && ids.every((id) => IDS.includes(id)) ? ids : []);
