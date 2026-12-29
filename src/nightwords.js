// What's said at night: what each new thing is, and what the tools and the player's own boats do. main.js uses it, and the log (logpage.js) shows some of it again.

/** What each new thing is, on the first night there is any. One that he did something about by day is explained on a later one. */
export const NEW = {
  boats: "Hold on the water to shine the light. Boats follow it, and bring supplies.",
  monsters: "Bubbles mean a sea monster is coming up. Steer the boats away from them.",
  pirates: "Pirates are out tonight. Shine the light on a rock, and they'll sail onto it.",
  fish: "A fishing boat is out tonight. Lead it to the jumping fish first, then to the dock.",
  wind: "It's windy tonight, and the wind pushes the boats.",
  sirens: "There are sirens tonight. Boats won't follow the light while they sing, so hold it on them.",
  fog: "Fog will drift in tonight and hide the rocks. Remember where they are.",
};
/** The upgrades that are only on the test page so far (`TRIALS`, upgrades.js), on the first night with one. */
export const TRIED = {
  warning: "Boats flee from your light tonight. Push them to the dock from behind.",
  giant: "A flash is enough tonight. Boats that saw it steer around the rocks for a while.",
  heavy: "The boats are heavy tonight, and slow to turn. Turn them early.",
};
/** The same dangers in the log, for somebody who has met them. */
export const ABOUT = {
  monsters: "Bubbles show where one is coming up. Steer the boats away from them.",
  pirates: "They go after your boats. Shine the light on a rock, and they'll sail onto it.",
  wind: "It pushes the boats to one side.",
  sirens: "Boats won't follow the light while they sing. Hold it on them, and they swim away.",
  fog: "It hides the rocks. Remember where they are.",
};
export const GIFTS = { oil: "a can of oil", rope: "a rope", key: "a key" };
export const TOOL_WORDS = {
  oil: { name: "Oil", does: "Pour in the spare oil", did: "You poured in the spare can of oil." },
  rope: { name: "Rope", does: "Throw a rope to the closest boat, and pull it in", did: "You're pulling the closest boat in.", couldnt: "There's no boat to throw the rope to." },
  key: { name: "Key", does: "Wind the lamp, for a wider light for 10 seconds", did: "You wound the lamp. The light is wider for 10 seconds." },
  bell: { name: "Bell", does: "Ring the bell, and every ship stops for 5 seconds", did: "Every ship stops for 5 seconds. Boats still turn to the light.", couldnt: "There's no boat to hear the bell." },
  boat: { name: "Boat", does: "Sends out your next boat." }, // which one that is, OWN_BOATS says
};
/** The player's own boats. The button is for the one that goes out next. */
export const OWN_BOATS = {
  dynamite: "Your dynamite boat is out. Lead it into a rock, a sea monster or pirates.",
  rescue: "Your rescue boat is out. Lead it to sailors in the water, then to the dock.",
  decoy: "Your decoy is out. Press on it and drag it away from the dock. Pirates will chase it.",
  lightship: "Your lightship is out. Press on it and drag it to where two boats can wait until morning.",
};
/** What it says about sirens, to boats that hear them and to ones that don't. */
export const SIRENS = {
  true: { tonight: NEW.sirens, singing: "Sirens are singing, and the boats only listen to them. Hold the light on them.", gone: "The sirens swam away. The boats follow the light again." },
  false: { tonight: "There are sirens tonight, but only pirates hear them.", singing: "Sirens are singing, but only pirates hear them.", gone: "The sirens swam away." },
};
/** Before somebody's very first night. The one who wrote it also left the letters on the beach (daywords.js). */
export const WELCOME = [
  "To whoever comes next,",
  "The boats don't know these rocks. Shine the light on the water, and they'll follow it to the dock.",
  "They bring everything you live on, so bring in as many as you can.",
  "On the eighth night, a ship will come for you.",
  "The keeper before you",
];
