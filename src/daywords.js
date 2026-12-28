// What a day on the island says: each thing there is to do, what came of it, what's coming tonight, and the letters from the keeper before.
import { canDo, canMake, grown, TAMED } from "./day.js";
import { DANGERS, isOn, much } from "./forecasts.js";
import { FOLK } from "./peoplewords.js";
import { LANTERNS } from "./sea.js";
import { isShort } from "./supplies.js";
import { UPGRADES } from "./upgrades.js";

/** For each thing: the word under its button, and what the card says when the keeper gets there. `does` is one or two short lines. */
export const DO = {
  dock: {
    short: "Fish", name: "Feed the monster", go: "Go fishing",
    does: (game) => `${much(game, "monsters") > 1 ? "One that's full leaves your boats alone tonight." : "When it's full, it leaves your boats alone tonight."} ${game.fed ? `Fed ${game.fed} of ${TAMED} days.` : `Feed it ${TAMED} days in a row, and it's on your side.`}`,
  },
  lighthouse: { short: "Lens", name: "Clean the lens", go: "Clean it", does: (game) => (much(game, "fog") > 1 ? "Boats will see more of your light in tonight's thick fog." : "Tonight your light gets through the fog.") },
  cottage: { short: "Nap", name: "Take a nap", go: "Lie down", does: (game) => (much(game, "doze") > 1 ? "The keeper is very tired today. He'll nod off less tonight." : "The keeper won't nod off tonight.") },
  camp: { short: "Camp" },
  garden: { short: "Garden", name: "Pick the sunflowers", go: "Pick them", does: (game) => `The seeds are worth ${grown(game)} supplies today.${game.ripe < 3 && !isShort(game) ? " If you wait a day, there are 2 more." : ""}` },
  shed: { short: "Shed" },
  beach: { short: "Beach", name: "Comb the beach", go: "Look around", does: (game) => `${game.wrecks ? "More than usual washed up after last night." : "Some things washed up last night."} You can carry 3 of them to the shed.` },
};
/** What he says while he's at it. */
export const DOING = { lighthouse: "There's a week of salt on it.", cottage: "The boats can wait until tonight.", garden: "The heads are full of seeds.", shed: "A few hours of sawing." };

export const THINGS = { plank: "a plank", rope: "a rope", iron: "scrap iron", glass: "red glass", bottle: "a bottle with a letter in it" };
export const SHORT = { plank: "Plank", rope: "Rope", iron: "Iron", glass: "Glass", bottle: "Bottle" };
const COUNTED = { plank: "planks", rope: "ropes", iron: "pieces of iron", glass: "pieces of red glass" };
/** "2 planks and a rope". */
const found = (things) => listed([...new Set(things)].filter((one) => one !== "bottle").map((one) => { const n = things.filter((other) => other === one).length; return n > 1 ? `${n} ${COUNTED[one]}` : THINGS[one]; }));
const listed = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]);

/** From the keeper before this one, in the order they're found. As many as LETTERS (day.js). */
export const FOUND_LETTERS = [
  "The big one likes mackerel. Feed it for three days, and it's yours for life.",
  "Don't pick the sunflowers too soon. They get better for three days.",
  "Pirates can't read a chart. Show them a rock, and they'll sail right onto it.",
  "I never slept on the job. I slept before it.",
  "Iron is worth picking up. I built half of this place out of ships.",
  "A ship came for me on the eighth night. I let it go. I still think about that.",
];
const TALKS = [
  ["You pulled him out of the water last night. He eats four eggs and asks for more.", "\"There's a lighthouse up north, where the sea freezes,\" he says. \"It's been dark for years.\""],
  ["He has your spare sweater on. It's too small for him.", "\"We thought we were gone,\" he says. \"Then somebody turned the light around.\""],
  ["He salts his coffee. He says that everybody does.", "\"I've seen that monster of yours up close,\" he says. \"It looked more hungry than mean.\""],
];
export const talkOn = (night) => TALKS[night % TALKS.length];

/** What came of it, from what `doJob`, `comb` or `make` answered. */
export function cameOf(game, did) {
  if (did.what === "dock") return did.tamed ? "It's on your side now. It leaves your boats alone and goes after pirates." : `It ate all three. ${much(game, "monsters") ? "There are others out there tonight." : "It won't touch a boat tonight."}\nFed ${did.fed} of ${TAMED} days.`;
  if (did.what === "lighthouse") return `You can see your face in it. ${much(game, "fog") ? "More of the light gets through the thick fog." : "Tonight it shines through the fog."}`;
  if (did.what === "cottage") return much(game, "doze") ? "That helped. He'll nod off less tonight." : "He slept like a stone. He won't nod off tonight.";
  if (did.what === "camp") return did.who === "sailor" ? "He's helping you today. You have time for one more thing." : FOLK[did.who].did;
  if (did.what === "garden") return `You picked ${did.supplies} sunflowers. That's ${did.supplies} supplies.`;
  if (did.what === "shed") return `${UPGRADES[did.made].name} finished. ${UPGRADES[did.made].does}`;
  return `You brought back ${found(did.things)}.${game.offer.some((id) => canMake(game, id)) && canDo(game, "shed") ? "\nYou can make something in the shed now." : ""}`;
}

/** What each danger is called on the board: as on any night, when there's more of it, and once he has done something about the one or the other. */
const TONIGHT = {
  monsters: ["Sea monster", "More monsters", "It's been fed", "One is fed"], pirates: ["Pirates", "More pirates", "No pirates"], doze: ["Tired keeper", "Very tired", "Rested", "Less tired"],
  wind: ["Wind", "Strong wind"], sirens: ["Sirens", "More sirens", "No sirens"], fog: ["Fog", "Thick fog", "Clean lens", "Clean lens"],
};
/** What's coming tonight, one line for each danger. */
export function boardOf(game) {
  const rocks = game.eased.rocks ? [{ id: "rocks", sorted: true, words: `${LANTERNS} rocks lit` }] : [];
  return Object.keys(DANGERS).filter((id) => isOn(game, id)).flatMap((id) => {
    const left = much(game, id), [some, more, none, less] = TONIGHT[id];
    if (id === "monsters" && game.tamed) return [{ id, sorted: true, words: "On your side" }];
    if (game.eased[id]) return [{ id, sorted: true, words: left ? less : none }];
    return left ? [{ id, sorted: false, words: left > 1 ? more : some }] : [];
  }).concat(rocks);
}
