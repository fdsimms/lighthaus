// The people who move in (the owner's idea, 28 December 2026): five of them, each with their own way of getting here. Ordinary sailors go home after
// breakfast. Two of the five come on a boat of their own, and three are in the water, holding on to something that floats. Once a boat has brought one to
// the dock, they live on the island for good, in every run after it too (the owner's choice, 29 December 2026, over leaving when the run ends), and each day one
// of them helps. Like sea.js, this never draws or touches the page.
//
// Their boats bring no supplies, and going to get somebody takes the light away from the boats that do. That's the choice. Nobody drowns: whoever is
// still out there in the morning can come by again on another night.
import { isOn } from "./forecasts.js";
import { comeHome } from "./village.js";

/** `from` is the first night they can come on: the one before they're any use, at the earliest. `boat` ones have their own, and the others hold on to something. */
export const PEOPLE = {
  cook: { name: "The cook", he: "He", from: 2, boat: true },
  carpenter: { name: "The carpenter", he: "She", from: 2 },
  pirate: { name: "The pirate", he: "She", from: 3 },
  balloonist: { name: "The balloonist", he: "He", from: 4 },
  singer: { name: "The singer", he: "She", from: 5, boat: true },
};
/** How likely it is that somebody comes on a night. After two in a row with nobody, somebody always does. */
const COMES = 0.4;

/** Only the ones there are, for a list that was kept by another version of the game. */
export const knownPeople = (ids) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => Object.hasOwn(PEOPLE, id));

/**
 * Who comes on the next night, or null. It's known by day, so that a page that's loaded again has the same night. Once somebody has moved in, nobody else comes
 * until the next run (the owner's choice, 29 December 2026): they stay for good, and it took about 2 runs to have all five, with nobody left to meet after that.
 */
export function whoComes(game) {
  const could = Object.keys(PEOPLE).filter((id) => PEOPLE[id].from <= game.night && !game.people.includes(id));
  if (game.joined || !could.length || (game.quiet < 2 && game.random() >= COMES)) return null;
  return could[Math.floor(game.random() * could.length)];
}

/** Everybody who comes tonight, and when. The pirate waits for her ship to be wrecked, if there's one. */
export function comingTonight(game, last) {
  const who = game.tonight?.set ? game.tonight.set.guests ?? [] : game.visitor ? [game.visitor] : [];
  // Early on, so that there are still boats out there that can go and get them.
  return who.filter((id) => !game.people.includes(id)).map((id, i) => ({ who: id, at: id === "pirate" && isOn(game, "pirates") && game.duePirates.length ? Infinity : 2.5 + i * 4 + game.random() * Math.min(12, last * 0.5) }));
}

/** Whoever is on a boat that's in lives here from now on. Answers with who that was. */
export function moveIn(game, boat) {
  if (game.village) return comeHome(game, boat);
  const { guests = [] } = boat;
  game.people.push(...guests);
  game.newcomers.push(...guests);
  if (guests.length) game.joined = true;
  boat.guests = [];
  return guests;
}
