// What's said at night: what each new thing is, and what the tools and the player's own boats do. main.js uses it, and the log (logpage.js) shows some of it again.

/** What each new thing is, on the first night there is any. One that he did something about by day is explained on a later one. */
export const NEW = {
  boats: "Hold on the water to shine the light. Boats follow it, and bring supplies.",
  monsters: "Bubbles mean a sea monster is coming up. Steer the boats away from the bubbles.",
  pirates: "Pirates are out tonight. They follow your light too, so lead them onto a rock.",
  fish: "A fishing boat is out tonight. Lead it to the jumping fish first, then to the dock.",
  wind: "It's windy tonight, and the wind pushes the boats.",
  sirens: "Sirens will lure boats away tonight. Shine the light on the sirens until they leave.",
  fog: "More fog will drift in tonight. Not all of it has rocks in it.",
};
/** The upgrades that are only on the test page so far (`TRIALS`, upgrades.js), on the first night with one. */
export const TRIED = {
  giant: "A flash is enough tonight. Boats that saw it steer around the rocks for a while.",
  heavy: "The boats are heavy tonight, and slow to turn. Turn them early.",
  blast: "Press on your dynamite and drag it. The dots show how far it reaches, so keep your boats out of them.",
  kegs: "Pirates who sink leave a powder keg tonight. Press on it and drag it into something.",
};
/** The boat with an upgrade on it (`sendLoad`, sea.js). */
export const LOADED = {
  out: ({ name }) => `The boat with the green lamp has an upgrade: ${name}.\nIt has no supplies.`,
  waited: ({ name }) => `You got an upgrade: ${name}.`,
  isIn: ({ name, does }) => `You got an upgrade: ${name}.\n${does}`,
};
/** What's different with a warning lens (lens.js). The first is said on the first night of a run, before anything else. */
export const PUSHED = {
  boats: "Boats flee from your light. Push them to the dock from behind.",
  monsters: "Bubbles mean a sea monster is coming up. Shine the light on them to scare it away.",
  pirates: "Pirates are out tonight. They flee from your light too, so push them onto a rock.",
  fish: "A fishing boat is out tonight. Push it to the jumping fish first, then to the dock.",
  veiled: "Fog is covering the rocks.\nIt flees from your light too, so shine it there to see them.",
};
/** The fog on the rocks (veil.js), when it comes in on the first night there is any. */
export const VEILED = "Fog is covering the rocks.\nShine your light on it to see them.";
/** They go where the light is, also with a warning lens, because they have to get to an exact spot. It's said when one goes out, and not on the panel with the
 * lenses: "your own boats" there was taken for every boat but the pirates (the owner, 30 December 2026). */
export const STILL_LED = {
  dynamite: "Your dynamite boat is out. This one follows your light. Lead it into a rock, a sea monster or pirates.",
  rescue: "Your rescue boat is out. This one follows your light. Lead it to sailors in the water, then to the dock.",
  decoy: "Your decoy is out. This one follows your light. Lead it away from the dock, and pirates will chase it.",
  lightship: "Your lightship is out. This one follows your light. Lead it to where two boats can wait until morning.",
};
/** The same dangers in the log, for somebody who has met them. */
export const ABOUT = {
  monsters: "Bubbles show where one is coming up. Steer the boats away from the bubbles.",
  pirates: "They go after your boats. They follow your light too, so lead them onto a rock.",
  wind: "It pushes the boats to one side.",
  sirens: "While they sing, boats won't follow your light. Shine it on the sirens until they leave.",
  fog: "It hides the rocks. Shine your light on it to see them.",
};
export const GIFTS = { oil: "a can of oil", rope: "a rope" };
export const TOOL_WORDS = {
  oil: { name: "Oil", does: "Pour in the spare oil", did: "You poured in the spare can of oil." },
  rope: { name: "Rope", does: "Throw a rope to the closest boat, and pull it in", did: "You're pulling the closest boat in.", couldnt: "There's no boat to throw the rope to." },
  bell: { name: "Bell", does: "Ring the bell, and every ship stops for 5 seconds", did: "Every ship stops for 5 seconds. Boats can still turn.", couldnt: "There's no boat to hear the bell." },
  boat: { name: "Boat", does: "Sends out your next boat." }, // which one that is, OWN_BOATS says
  stew: { name: "Stew", does: "Pour leftovers into the sea where your light is, and a sea monster comes up there", couldnt: "There's no room for a sea monster there. Shine your light on open water, then press Stew." }, // what it did, `pouredOut` says (oilwords.js)
};
/** The player's own boats. The button is for the one that goes out next. */
export const OWN_BOATS = {
  dynamite: "Your dynamite boat is out. Lead it into a rock, a sea monster or pirates.",
  rescue: "Your rescue boat is out. Lead it to sailors in the water, then to the dock.",
  decoy: "Your decoy is out. Lead it away from the dock, and pirates will chase it.",
  lightship: "Your lightship is out. Lead it to where two boats can wait until morning.",
};
/** On the first evening that it sails out by itself. */
export const LIGHTSHIP_OUT = "Two boats can wait at your lightship until morning.\nYour light can move it, too.";
/** The same for dynamite that has to be dragged (`isDragged`, sea.js), and what a powder keg is for, the first time there's one. */
export const DYNAMITE = {
  out: "Your dynamite boat is out. Press on it and drag it into a rock, a sea monster or pirates.",
  keg: "They left a powder keg. Press on it and drag it into something.",
  another: "They left a powder keg.",
};
/** What it says about sirens, to boats that hear them and to ones that don't. */
const SIRENS = {
  true: { tonight: NEW.sirens, singing: "Sirens are singing, and boats won't follow your light. Shine it on the sirens until they leave.", quiet: "Sirens are singing, and boats close to them won't follow your light. Shine it on the sirens until they leave.", gone: "The sirens swam away. The boats follow your light again." },
  false: { tonight: "There are sirens tonight, but only pirates hear them.", singing: "Sirens are singing, but only pirates hear them.", gone: "The sirens swam away." },
};
/** `hears` is whether boats do, and `pushes` whether it's a warning lens. */
export const sirenWords = (hears, pushes) => Object.fromEntries(Object.entries(SIRENS[hears]).map(([when, words]) => [when, pushes ? words.replace("follow your light", "flee from your light") : words]));
/** Before somebody's very first night. The one who wrote it also left the letters on the beach (daywords.js). */
export const WELCOME = [
  "To whoever comes next,",
  "I couldn't keep up with the repairs. I'm sorry.",
  "The boats don't know these rocks. Shine the light on the water, and they'll follow it to the dock.",
  "They bring everything you live on, so bring in as many as you can.",
  "On the eighth night, a ship will come for you.",
  "The keeper before you",
];
