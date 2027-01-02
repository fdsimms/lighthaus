// What's said in the village (village.js) by day, out at sea, and when the five nights are over. What's said at the fire is in eveningwords.js.
import { PEOPLE } from "./people.js";
import { nameOf, namesOf } from "./peoplewords.js";
import { isPerson, POT } from "./village.js";

const the = (who) => (who === POT ? "the big pot" : nameOf(who).replace("The", "the")), him = (who) => (PEOPLE[who].he === "He" ? "him" : "her"), his = (who) => (PEOPLE[who].he === "He" ? "his" : "her");
const big = (words) => words[0].toUpperCase() + words.slice(1), listed = (list) => list.map(the).join(" and ");

/** `first` has what they lost in it, `gives` is for when they get it back, `back` for when they were missing, and `misses` for when somebody else is. `chat` is for the other days. */
const TALK = {
  cook: {
    first: "\"I found all of your pans,\" the cook says. \"I didn't find a ladle. Mine's in the sea.\"",
    gives: "You give the cook his ladle. He looks at it, and then he puts it under his hat.\n\"Nobody touch this one,\" he says.",
    back: "\"Is there any soup?\" the cook asks.\nThere isn't. He gets up to make some.",
    misses: (who) => `The cook is washing a bowl. It's ${his(who)} bowl, and it's clean.`,
    chat: ["\"Seaweed is a vegetable,\" the cook says. He sounds like somebody asked.", "\"How many are we tonight?\" the cook asks, and counts on his fingers.", "The cook is humming. He stops when he sees you, and then he goes on."],
  },
  carpenter: {
    first: "The carpenter is looking at your shed with one eye closed.\n\"I had a level,\" she says. \"I can't work like this.\"",
    gives: "You give the carpenter her level. She puts it on the ground right away.\n\"Your whole island leans,\" she says. She looks very happy.",
    back: "\"It floated for two days,\" the carpenter says. \"That's two days longer than the last one.\"",
    misses: (who) => `The carpenter is making a chair. You ask who it's for.\n"${big(him(who))}," she says.`,
    chat: ["\"Who hung this door?\" the carpenter asks. You did.", "The carpenter has fixed the fence. Now you can see that the rest was crooked.", "\"Measure twice,\" the carpenter says. \"Then do what the wood wants.\""],
  },
  pirate: {
    first: "The pirate slept next to the door, with her boots on.\n\"I had a spyglass,\" she says. \"I don't like not knowing who's out there.\"",
    gives: "You give the pirate her spyglass. She looks at the sea for a long time.\nThen she looks at you with it, from very close.",
    back: "\"They had good bread,\" the pirate says. She doesn't say who.",
    misses: (who) => `The pirate hasn't slept. She's looking for ${him(who)} out there.`,
    chat: ["\"I never got the hang of the parrot,\" the pirate says.", "The pirate shows you how to tie a knot that you'll never get open again.", "\"It's loud here at night,\" the pirate says. \"The snoring. I like it.\""],
  },
  balloonist: { chat: ["\"I was aiming for the mountains,\" the balloonist says."] },
  singer: { chat: ["\"The tower has a lovely echo,\" the singer says."] },
};
/** `told` is what `talk` (village.js) answered. */
export function talkWords(game, { who, first, gives, asks, back }) {
  const { first: hello, gives: thanks, back: again, misses, chat } = TALK[who], lost = game.village.missing.find(({ since }) => since === game.night - 1)?.who;
  if (back && first && again) return again;
  if (gives) return thanks;
  if (asks) return hello;
  if (first && lost && misses) return misses(lost);
  return chat[(game.night + (first ? 0 : 1)) % chat.length];
}

const THINGS = { ladle: "a ladle", level: "a carpenter's level", spyglass: "a spyglass", hat: "a cook's hat", oar: "an oar", boot: "a boot" }, NAMES = { level: "level", hat: "hat" };
/** What's in the sand there: what it looks like from where he is, and what the button says. */
export const findWords = (find) => (find.lies ? { says: "Somebody is lying by the water.", does: "Run over there" } : { says: `There's ${THINGS[find.what]} in the sand.`, does: `Pick up the ${NAMES[find.what] ?? find.what}` });
export function foundWords({ what, who, for: whose, lies }) {
  if (lies) return `It's ${the(lies)}.\n${PEOPLE[lies].he}'s cold, and ${PEOPLE[lies].he.toLowerCase()}'s awake.`;
  if (whose) return `You have ${the(whose)}'s ${what}.`;
  const from = { hat: "It's the cook's hat. You put it on his seat at the fire.", boot: "It's a left boot. You know whose it is.\nYou put it on her seat at the fire." };
  return from[what] ?? `It's from ${the(who)}'s boat.\nYou put it on ${his(who)} seat at the fire.`;
}

// ===== At sea =====
/** What the button with the glow on the water does (glow.js), only on the test page so far. */
export const GLOW = { name: "Glow", does: "The light leaves a glow on the water the next time it's on", ready: "The light leaves a glow on the water now, until it goes off.", not: "" };
/** What there is to do tonight. */
export function nightWords({ night, village: { sent, targets } }) {
  if (night === 1) return "The house on the boat is headed for a rock.";
  const pot = targets[0] === POT, there = pot ? "The wreck is still out there." : targets.length > 1 ? "The small lights are still out there." : "The small light is still out there.";
  if (!sent.length) return pot ? "Everybody is at home.\nA few boats are coming by." : `Nobody went. ${there}\nA few boats are coming by.`;
  return `${big(listed(sent))} ${sent.length > 1 ? "are" : "is"} on the water, waiting for your light.\n${there}`;
}
/** Somebody has somebody, or something, in their boat. */
export const aboardWords = (who, boat) => {
  if (boat?.rower) return `${big(the(boat.who))} has ${the(who)}, and is waiting for your light.`;
  return `A boat picked up ${listed(boat?.guests ?? [who])}.`;
};
export function inWords(guests, rower, who, crews = 0) {
  const others = guests.filter((one) => one !== who);
  if (!rower) return guests.length ? `${big(listed(guests))} ${guests.length > 1 ? "are" : "is"} on the island.` : crews ? "A boat is in, with the sailors it picked up." : "A boat is in.";
  return others.length ? `${nameOf(who)} is back, with ${listed(others)}.` : `${nameOf(who)} is back.`;
}
export const goneWords = (who, sent) => (who === POT ? "The wreck went down, with the big pot." : sent ? `You can't see ${the(who)} anymore.` : `The light in the water is gone.\n${nameOf(who)} drifted away.`);
/** What happened to the boat of somebody who was sent. Whoever was in it is in the water now. */
/** Whoever is in the water, and that it can't wait. */
export function wetWords(guests) {
  const wet = guests.filter(isPerson);
  return `${big(listed(wet))} ${wet.length > 1 ? "are" : "is"} in the water, and it's cold.${guests.includes(POT) ? " The pot is in there too." : ""}`;
}
export function sankWords(by, who, guests) {
  const how = { rocks: `${nameOf(who)}'s boat hit the rocks.`, monster: `A sea monster sank ${the(who)}'s boat.`, pirates: `Pirates sank ${the(who)}'s boat.`, leak: `${nameOf(who)}'s boat was full of water, and went under.` }[by] ?? `${nameOf(who)}'s boat sank.`;
  return `${how}\n${wetWords(guests)}`;
}

/** On the first night the cook gets here without his boat, too. */
export const cookSank = "The boat hit the rock, and sank, with the house on it.\nSomebody is holding on to a piece of it. The sea is taking him to the beach.";
/** What the rest of the game says with what to do about it (main.js, nightwords.js). Here it's only what there is to see. */
export const AT_NIGHT = {
  sailors: "\nThe sailors are in the water.",
  aboard: "The sailors are on the boat.",
  veiled: "Fog is coming in over the rocks.\nIt gets thinner where your light is.",
  dry: (spare) => `The light goes out, and comes back. There's no oil left.${spare ? "\nThere's one more can." : ""}`,
};
export const washedWords = (who) => `${nameOf(who)} washed up on the beach.`;

/** The morning after, before the day. */
export function morningWords({ missing, fetched, pot }) {
  const lines = [];
  if (fetched.length) lines.push(`${namesOf(fetched)} ${fetched.length > 1 ? "live" : "lives"} on the island now.`);
  if (pot) lines.push("The cook's big pot is here.");
  for (const who of missing) lines.push(`${nameOf(who)} didn't come back.`);
  return lines;
}

// ===== When it's over =====
export const WHY = "The first one who goes missing always comes back in this test, so that you see it happen. In a longer game it would only be some of them.";
export const SAYS = "Five nights with the cook, the carpenter and the pirate. Each evening you sit at the fire with them, and then you can send somebody out in a rowboat to get whoever is out there. Some of them don't come back. It takes about half an hour, and nothing is kept: closing the page ends it. Most of the bodies at the fire are stand-ins.";
