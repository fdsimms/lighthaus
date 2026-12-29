// What's said about the people who move in (people.js): when they show up at sea, on their first morning, and at the camp.
import { atCamp, canHelp, COOKED } from "./day.js";
import { PEOPLE } from "./people.js";
import { LANTERNS } from "./sea.js";
import { has } from "./upgrades.js";

/**
 * `seen` is for when they show up, and `again` for a pirate whose ship was just wrecked. `first` is what the card says on their first morning. `does` is
 * what comes of asking them today, `did` what came of it, `useless` why there's no use for that today, and `chat` what they say when the keeper talks to them.
 */
export const FOLK = {
  sailor: {
    name: "The sailor", does: "You can do one more thing today.",
  },
  cook: {
    seen: "A cook is out there, looking for a home.\nLead his houseboat in.",
    first: "He was up before the sun, and he has found all of your pans.",
    does: `You get ${COOKED} more supplies.`, did: `The soup is enough for days.\nThat's ${COOKED} more supplies.`, useless: "Nobody is counting supplies.",
    chat: ["\"Everything tastes better with smoke in it,\" the cook says.", "\"My boat was too small for the big pot,\" the cook says.", "\"Seaweed is a vegetable,\" the cook says."],
  },
  carpenter: {
    seen: "A carpenter is holding on to what's left of her boat.\nLead another one to her.",
    first: "She has looked at your shed for a long time. She has a few ideas.",
    does: "You need one part less today.", did: "She has a part put aside for you.\nWhatever you make in the shed today needs one less.", useless: "There's nothing to make today.",
    chat: ["\"I built that boat myself,\" the carpenter says. \"I'd rather not talk about it.\"", "\"Who hung this door?\" the carpenter asks.", "\"Measure twice,\" the carpenter says. \"Then do what the wood wants.\""],
  },
  pirate: {
    seen: "A pirate is out there on a barrel. She's done with it all.\nLead a boat to her.", again: "One of them is on a barrel, and done with being a pirate.\nLead a boat to her.",
    first: "She slept with her boots on, next to the door. She says that it's a habit.",
    does: "No pirates come tonight.", did: "She has sent them the wrong way.\nNo pirates come tonight.", useless: "There are no pirates tonight.",
    chat: ["\"I never got the hang of the parrot,\" the pirate says.", "\"They're not bad people,\" the pirate says. \"They're just very bad at their job.\"", "The pirate shows you how to tie a knot that you'll never get open again."],
  },
  balloonist: {
    seen: "Somebody's balloon came down in the sea.\nLead a boat to him.",
    first: "He has started to patch his balloon. It has a lot of holes in it.",
    does: `Boats avoid the ${LANTERNS} farthest rocks.`, did: `There's a lantern on each of the ${LANTERNS} rocks farthest out.\nBoats steer around those tonight.`,
    chat: ["\"I was aiming for the mountains,\" the balloonist says.", "\"From up there, your light looks like a star that fell in,\" the balloonist says.", "\"It only needs a few more patches,\" the balloonist says. He said that yesterday."],
  },
  singer: {
    seen: "A singer is out there, and she's louder than any siren.\nLead her boat in.",
    first: "She sang at breakfast. Even the gulls were quiet.",
    does: "No sirens come tonight.", did: "She sang out over the water, and somebody out there gave up.\nNo sirens come tonight.", useless: "There are no sirens tonight.",
    chat: ["\"They only know one song,\" the singer says about the sirens.", "The singer hums something. You'll have it in your head all night.", "\"The tower has a lovely echo,\" the singer says."],
  },
};
export const nameOf = (who) => PEOPLE[who]?.name ?? FOLK[who].name;

/** What asking them would do today, or why it wouldn't. */
export function offerOf(game, who) {
  if (canHelp(game, who)) return FOLK[who].does;
  if (game.day.resting === who) return `${PEOPLE[who].he} helped yesterday.`;
  if (who === "singer" && has(game, "wax")) return "Your boats can't hear sirens.";
  return FOLK[who].useless;
}
/** Everybody at the camp, the ones who can help today first. */
export const lineUp = (game) => atCamp(game).sort((a, b) => canHelp(game, b) - canHelp(game, a));

const listed = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]);
/** "The cook and the singer". */
export const namesOf = (list) => listed(list.map((who, i) => (i ? nameOf(who)[0].toLowerCase() + nameOf(who).slice(1) : nameOf(who))));

/** What's said before the next run about whoever moved in during the ones before it. */
export const stillHere = (people) => (people.length > 1 ? `${people.length} people still live here.` : `${namesOf(people)} still lives here.`);

/** What's said at sea about whoever was on a boat: once it's in, and once it sank. */
export const isIn = (guests, bringing) => `${namesOf(guests)} ${guests.length > 1 ? "are" : "is"} in${bringing ? `, with ${bringing}` : ""}.\n${guests.length > 1 ? "They live" : `${PEOPLE[guests[0]].he} lives`} on the island now.`;
export const isAfloat = (guests) => `\n${namesOf(guests)} ${guests.length > 1 ? "are still afloat. Lead a boat to them." : `is still afloat. Lead a boat to ${PEOPLE[guests[0]].he === "He" ? "him" : "her"}.`}`;
export const isAboard = (who) => `${nameOf(who)} is on the boat. Lead it in, and ${PEOPLE[who].he.toLowerCase()}'ll stay on the island.`;
export const isGone = (who) => `${nameOf(who)} drifted away. ${PEOPLE[who].he} may come by again.`;
