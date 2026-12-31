// What the game says when supplies are oil and the cook makes dinners (supplies.js, dinners.js), which is only on the test page so far. Everything else that's said about supplies is put into words
// about oil in one place (`inOil`), on its way to the screen, so that the game's own words don't have to know about it.
import { canCook, isUseful, MEALS } from "./dinners.js";
import { isFighting } from "./kaiju.js";
import { GIANT_USES } from "./supplies.js";
import { UPGRADES } from "./upgrades.js";

const cans = (n) => `can${Number(n) === 1 ? "" : "s"} of oil`;
/** In this order: whole lines that would sound wrong first, and the bare word last. */
const SAID = [
  [UPGRADES.box.does, "The rope is back every morning."],
  ["It uses 3 times the oil.", `Each night uses ${GIANT_USES} more cans of oil.`],
  ["Its fish are worth extra oil.", "Its fish are enough for one of the cook's dinners."],
  ["You ran out of supplies.", "You ran out of oil, so the light went out."],
  ["When your supplies run out, it's over.", "When your oil runs out, the light goes out, and it's over."],
  [/The seeds are worth (\d+) suppl(y|ies)/g, (_, n) => `The seeds make ${n} ${cans(n)}`],
  [/That's (\d+) suppl(y|ies)/g, (_, n) => `Their seeds made ${n} ${cans(n)}`],
  [/(\d+) (more|fewer) suppl(y|ies)/g, (_, n, much) => `${n} ${much} ${cans(n)}`],
  [/(\d+) suppl(y|ies)/g, (_, n) => `${n} ${cans(n)}`],
  ["There aren't enough supplies", "There isn't enough oil"],
  ["There were no supplies", "There was no oil"],
  [/(drops|dropped) a crate/g, "$1 a can of oil"],
  [/\bsupplies\b/g, "oil"], [/\bSupplies\b/g, "Oil"],
];
export const inOil = (words) => SAID.reduce((now, [was, is]) => now.replaceAll(was, is), words);
/** The same for something that's only sometimes about oil. */
export const stockWords = (game, words) => (game.oily ? inOil(words) : words);

/** The three dinners: `does` is on the menu, `did` once it's made, and `useless` why there's no use for it today. */
export const DINNER_WORDS = {
  coffee: { name: "Strong coffee", does: "Boats turn faster tonight.", did: "Every crew gets some.\nBoats turn faster tonight." },
  pie: { name: "Bomb pie", does: "Throw it to a pirate ship. The pirates eat it, and then they blow up.", did: "Don't eat this one.\nTonight, press Pie and tap a pirate ship. Keep your boats away when it blows up.", useless: "There are no pirates tonight." },
  stew: { name: "Fish stew", does: "Throw the leftovers in the sea, and pick where the monster comes up.", did: "There are leftovers for the sea monster.\nTonight, press Stew and tap the water. It comes up there, away from your boats.", useless: "There are no sea monsters tonight." },
};
const dinners = (n) => `${n} dinner${n === 1 ? "" : "s"}`;
/** Under the cook's name at the camp, and over the menu. */
export const cookOffers = ({ food }) => (food ? `He has food for ${dinners(food)}. You pick what he makes.` : "He has no food. A boat with a green lamp or a fishing boat can bring some.");
/** At the start of a day, when he can make something. */
export const dinnerFor = ({ food }) => `The cook has food for ${dinners(food)}.\nAsk him at the camp.`;
export const menuWords = ({ food }) => `He has food for ${dinners(food)}. He makes one a day.`;
/** Each dinner on the menu, the ones that he can make first. `why` is only there when he can't. */
export const menuOf = (game) =>
  Object.entries(DINNER_WORDS).map(([id, { name, does, useless }]) => ({ id, name, does, can: canCook(game, id), why: isUseful(game, id) ? null : useless })).sort((a, b) => b.can - a.can);

/** The boat with food on it. */
const isThere = ({ people }) => people.includes("cook");
export const FOOD_BOAT = {
  out: "The boat with the green lamp has food for the cook.\nIt has no oil.",
  isIn: (game) => `You got food for ${dinners(MEALS.boat)}.\n${isThere(game) ? "The cook can make one tomorrow." : "It keeps until you have a cook."}`,
  waited: `You got food for ${dinners(MEALS.boat)}.`,
};
/**
 * At night, about what the keeper throws (`hold` in main.js, `toss` in sea.js): once he has it in his hands, when he puts it away, and where it can't go. `coming` is only said once a run, when
 * there are bubbles or pirates for the first time.
 */
export const STEW = {
  held: ({ tamed }) => `Tap the water where you want ${tamed ? "your" : "the"} sea monster.\nPress Stew again to keep the leftovers.`,
  kept: "You kept the leftovers.", couldnt: () => "The leftovers can't land there.\nTap open water, away from the dock.",
  coming: () => "A sea monster is coming up. Press Stew, then tap the water to send it there.",
  landed: ({ tamed }) => (tamed ? "Your sea monster is coming up there to eat. It goes after pirates." : "A sea monster is coming up there to eat. Keep your boats away from it."),
};
export const PIE = {
  held: (game) => `Tap ${isFighting(game) ? "the kaiju" : "a pirate ship"} to throw the pie there.\nPress Pie again to keep it.`,
  kept: "You kept the pie.", couldnt: (game) => (isFighting(game) ? "That isn't the kaiju.\nTap it while you can see it." : "There are no pirates there.\nTap a pirate ship."),
  coming: (game) => (isFighting(game) ? `${game.oily ? "You have" : "The cook made you"} a pie with a bomb in it.\nPress Pie, then tap the kaiju.` : "Pirates are here. Press Pie, then tap their ship."),
  kaiju: (game) => `The kaiju is eating your pie.\n${game.specials.length ? "Lead the ship into the ring while it's busy." : "It blows up in a few seconds."}`,
  fed: "The pirates are eating your pie. It blows up in a few seconds, so keep your boats away.",
};
/** What a pie took with it. */
export function boomWords({ pirates, monsters }) {
  const them = pirates > 1 ? `${pirates} pirate ships` : pirates ? "the pirates" : "", all = [them, monsters ? "a sea monster" : ""].filter(Boolean).join(" and ");
  return all ? `Your pie blew up ${all}.` : "Your pie blew up in the water.";
}
/** The two that he throws, by their button. */
export const THROWS = { stew: STEW, pie: PIE };
/** On the cook's card (meetwords.js), and the cook's first morning. */
export const COOKS_DINNER = "By day he makes one dinner, if there's food for it. You pick what it is, and each one helps you in another way that night.";
