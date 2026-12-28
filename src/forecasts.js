// The forecast: from night 4, two dangers to choose between each evening. The one that's picked comes in force, and the other one stays away.
// What each of them changes is in sea.js, where `much` asks how much of it there is tonight.
// The cards are short enough for a phone 320 wide, where a longer one covers the keeper.

/**
 * `from` is the night each one first comes on. It's only in a forecast after that, because the player has to have met it to choose.
 * `does` is what more of it means, and `none` what it's like without any.
 * There are always some sea monsters: a night with none was so much easier that they were never the ones to pick.
 */
export const DANGERS = {
  monsters: { name: "Sea monsters", from: 2, does: "More of them come up.", none: "Fewer sea monsters." },
  pirates: { name: "Pirates", from: 3, does: "More of their ships come.", none: "No pirates." },
  doze: { name: "Tired keeper", from: 4, does: "He keeps nodding off.", none: "The keeper stays awake." },
  wind: { name: "Strong wind", from: 5, does: "It blows the boats in fast.", none: "No wind." },
  sirens: { name: "Sirens", from: 6, does: "They come early and return.", none: "No sirens." },
  fog: { name: "Thick fog", from: 7, does: "Boats see less of the light.", none: "No fog." },
};
const IDS = Object.keys(DANGERS);

/** Two of the dangers there have been, in any order. None before night 4, when there haven't been two yet. */
export function offerForecasts(game) {
  // Sea monsters aren't a danger anymore once one is on the keeper's side (day.js).
  const met = IDS.filter((id) => DANGERS[id].from < game.night && !(id === "monsters" && game.tamed)), out = [];
  if (met.length < 2) return [];
  while (out.length < 2) out.push(...met.splice(Math.floor(game.random() * met.length), 1));
  return out;
}

/** Takes one of the two, for tonight. Answers whether it was one of them. */
export function pickForecast(game, id) {
  if (!game.forecasts.includes(id)) return false;
  game.tonight = { more: id, none: game.forecasts.find((other) => other !== id) };
  game.forecasts = [];
  return true;
}

/** Whether a night is late enough for a danger. On the test page (trying.js) it can be any night. */
export const isOn = ({ night, tonight }, id) => (tonight?.set ? tonight.set[id] > 0 : night >= DANGERS[id].from);

/** How much of a danger there is tonight: 0 is none, 1 is as much as on any night like it, and 2 is more. What was done about it by day (day.js) takes one off. */
export const much = ({ tonight, eased }, id) => Math.max(0, (tonight?.set ? tonight.set[id] : tonight?.more === id ? 2 : tonight?.none === id ? 0 : 1) - (eased?.[id] ?? 0));

/** Only the ones there are, and only as a pair, for what was kept by another version of the game. */
export const knownForecasts = (ids) => (Array.isArray(ids) && ids.length === 2 && ids[0] !== ids[1] && ids.every((id) => IDS.includes(id)) ? ids : []);
