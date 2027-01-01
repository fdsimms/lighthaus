// What a day on the island says: each thing there is to do, what came of it, what's coming tonight, and the letters from the keeper before.
import { canDo, canMake, grown, TAMED } from "./day.js";
import { DINNERS } from "./dinners.js";
import { DANGERS, isOn, much } from "./forecasts.js";
import { drifts } from "./fog.js";
import { DINNER_WORDS } from "./oilwords.js";
import { FOLK } from "./peoplewords.js";
import { repairedNow } from "./ruinwords.js";
import { LANTERNS } from "./sea.js";
import { FOOD } from "./prizes.js";
import { isShort } from "./supplies.js";
import { UPGRADES } from "./upgrades.js";
import { hasVeils, isFoggy } from "./veil.js";

/** What a clean lens does (`clears` and `CLEAN`, veil.js). Only the test page has nights with fog that drifts in and none on the rocks. */
const CLEARS = "Shine your light on the fog tonight, and it's gone until morning.", cleaned = (game) => (hasVeils(game) ? CLEARS : "Tonight your light opens more of the fog, for twice as long.");
/** For each thing: the word under its button, and what the card says when the keeper gets there. `does` is one or two short lines. */
export const DO = {
  dock: {
    short: "Fish", name: "Feed the monster", go: "Go fishing",
    does: (game) => `${much(game, "monsters") > 1 ? "Feed a big one, and only small ones come tonight." : "When it's full, it leaves your boats alone tonight."} ${game.fed ? `Fed ${game.fed} of ${TAMED} days.` : `Feed it ${TAMED} days in a row, and it's on your side.`}`,
  },
  lighthouse: { short: "Lens", name: "Clean the lens", go: "Clean it", does: (game) => cleaned(game) + (hasVeils(game) && drifts(game) ? " More of it still drifts in." : "") },
  camp: { short: "Camp" },
  garden: { short: "Garden", name: "Pick the sunflowers", go: "Pick them", does: (game) => `The seeds are worth ${grown(game)} supplies today.${game.ripe < 3 && !isShort(game) ? " If you wait a day, there are 2 more." : ""}` },
  shed: { short: "Shed" },
  puffins: { short: "Puffins", name: "Feed the puffins", go: "Feed them", does: () => "Tonight they circle over the place where the next danger comes. Keep your boats away from there." },
  beach: { short: "Beach", name: "Comb the beach", go: "Look around", does: (game) => `${game.wrecks ? "More than usual washed up after last night." : "Some things washed up last night."} You can carry 3 of them to the shed.` },
};
/** What he says while he's at it. These come up on many days, so they can't say anything about how long it's been (the owner's point, 30 December 2026) or how much there is. */
export const DOING = { lighthouse: "Every night leaves it white with salt.", garden: "A gull is waiting for you to drop some.", shed: "It takes a few hours to get it right.", puffins: "One of them can't find its fish." };

export const THINGS = { plank: "a plank", rope: "a rope", iron: "scrap iron", glass: "red glass", bottle: "a bottle with a letter in it" };
export const SHORT = { plank: "Plank", rope: "Rope", iron: "Iron", glass: "Glass", bottle: "Bottle" };
const COUNTED = { plank: "planks", rope: "ropes", iron: "pieces of iron", glass: "pieces of red glass" };
/** "2 planks and a rope". */
const found = (things) => listed([...new Set(things)].filter((one) => one !== "bottle").map((one) => { const n = things.filter((other) => other === one).length; return n > 1 ? `${n} ${COUNTED[one]}` : THINGS[one]; }));
/** Said of what can't be made yet, from what's missing. */
export const stillNeeds = (missing) => `You still need ${found(missing)}.`;
/** What a forecast brings (prizes.js): on its card, and once he has it. */
export const PRIZES = {
  food: { on: () => `You get ${FOOD} supplies.`, got: () => `You got ${FOOD} supplies.` },
  parts: { on: ({ for: id }) => `Parts for: ${UPGRADES[id].name}`, got: (_, { for: id }) => `All the parts for this are in the shed now:\n${UPGRADES[id].name}` },
  time: { on: () => "Do 1 more thing today.", got: (game) => `You can do ${game.day.left} things before dark.` },
};
const listed = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]);

/**
 * From the keeper before this one, in the order they're found. As many as LETTERS (day.js).
 * They're what that keeper remembers, and never something to do: one that said to feed the monster was found after it had been fed for three days (the owner's
 * point, 30 December 2026). A memory is still a hint before that, and still true after it.
 */
export const FOUND_LETTERS = [
  "The big one ate my mackerel three days in a row. After that it swam next to my boats like a dog.",
  "I always picked the sunflowers too soon. I should have left them for three days.",
  "I never met a pirate who could read a chart. I sent them onto the rocks with nothing but the light.",
  "I brought in two boats together once, and they sank each other. After that it was one at a time.",
  "I built half of this place out of iron from the beach. It was all ships once.",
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
  if (did.what === "repair") return repairedNow(did.repaired, game);
  if (did.what === "dock") return did.tamed ? "It's on your side now. It leaves your boats alone and goes after pirates." : `It ate all three. ${much(game, "monsters") ? "Only small ones come tonight." : "It won't touch a boat tonight."}\nFed ${did.fed} of ${TAMED} days.`;
  if (did.what === "lighthouse") return `You can see your face in it.\n${cleaned(game)}`;
  if (did.dinner) return DINNER_WORDS[did.dinner].did;
  if (did.what === "camp") return did.who === "sailor" ? "He's helping you today. You have time for one more thing." : FOLK[did.who].did;
  if (did.what === "puffins") return "Almost every beak is full of fish.\nTonight they circle where danger comes.";
  if (did.what === "garden") return `You picked ${did.supplies} sunflowers. That's ${did.supplies} supplies.`;
  if (did.what === "shed") return `${UPGRADES[did.made].name} finished. ${UPGRADES[did.made].does}`;
  return `You brought back ${found(did.things)}.${game.offer.some((id) => canMake(game, id)) && canDo(game, "shed") ? "\nYou can make something in the shed now." : ""}`;
}

/** What each danger is called on the board: as on any night, when there's more of it, and once he has done something about the one or the other. */
const TONIGHT = {
  monsters: ["Sea monster", "Big monsters", "It's been fed", "Small monsters"], pirates: ["Pirates", "More pirates", "They let one go", "They let one go"],
  wind: ["Wind", "Strong wind"], sirens: ["Sirens", "More sirens", "Quieter sirens", "Quieter sirens"], fog: ["More fog", "Thick fog", "Clean lens", "Clean lens"],
};
/** What's coming tonight, one line for each danger. */
export function boardOf(game) {
  const rocks = game.eased.rocks ? [{ id: "rocks", sorted: true, words: `${LANTERNS} rocks lit` }] : [], dinner = DINNERS.filter((id) => game.eased[id]).map((id) => ({ id, sorted: true, words: DINNER_WORDS[id].name }));
  return Object.keys(DANGERS).filter((id) => isOn(game, id) || (id === "fog" && isFoggy(game))).flatMap((id) => {
    const left = much(game, id), [some, more, none, less] = TONIGHT[id];
    // There's fog on the rocks also when none drifts in.
    if (id === "fog" && !game.eased.fog && isFoggy(game) && !drifts(game)) return [{ id, sorted: false, words: "Fog" }];
    if (id === "monsters" && game.tamed) return [{ id, sorted: true, words: "On your side" }];
    if (game.eased[id]) return [{ id, sorted: true, words: left ? less : none }];
    return left ? [{ id, sorted: false, words: left > 1 ? more : some }] : [];
  }).concat(rocks, dinner, game.eased.puffins ? [{ id: "puffins", sorted: true, words: "Puffins out tonight" }] : []);
}
