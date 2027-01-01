// Who has an intro (meet.js), and when. They used to come up in the middle of a night, whenever somebody new did, and stopped whatever the player was doing (the owner's point, 31 December
// 2026: "they're kind of jarring, especially when more than one happens in a night"). So nothing cuts into a night anymore, and there's one new thing a night at most (the owner's choices, the
// same day). A danger is seen the night before it comes, when the keeper has gone to bed (bedtime.js), and somebody friendly right as it gets dark, before anybody else is out there.
//
// It only goes by who hasn't been `met` yet. Once everybody has, and in a game where that's null, every night is what it always was. Like sea.js, this never draws or touches the page.
import { hasKaiju, isOn, LAST_NIGHT, much } from "./forecasts.js";
import { PEOPLE } from "./people.js";
import { areFed } from "./puffins.js";
import { has } from "./upgrades.js";

/** The dangers that somebody has an intro as, and what each is called in the forecast. Wind and fog have none, and only a line in the evening. */
const FOES = { monster: "monsters", pirates: "pirates", sirens: "sirens", squid: "squid" };
/** The ones who can be seen the night before. Squid are only on the test page, and can't. */
export const SEEN = ["monster", "pirates", "sirens"];
const OWN = ["lightship", "dynamite", "rescue", "decoy"];
/** The first night that a fishing boat comes, and one with an upgrade, for somebody who hasn't met them. After that they come when they always did (`startNight`, sea.js). */
const FROM = { fishing: 4, load: 3 };

/** The animals that help, which are only on the test page so far: a whale when there are squid for her, and the puffins when he fed them. */
const HELPERS = { whale: (game) => comes(game, "squid") && isOn(game, "whale"), puffins: (game) => areFed(game) };

const isNew = ({ met }, who) => !!met && !met.includes(who);
const comes = (game, who) => isOn(game, FOES[who]) && much(game, FOES[who]) > 0 && !(who === "monster" && game.tamed);

/**
 * Who gets one right as tonight starts, or null. `could` says who there may be: `guest` is who could move in, `fish` whether there may be a fishing boat, and `load` a boat with an upgrade.
 * A danger only does when nobody saw it the night before, such as in a run that was under way when this was new. Nobody does on the night of the kaiju. That's enough for one night.
 */
export function debutOf(game, { guest = null, fish = true, load = true } = {}) {
  if (!game.met || game.icy || hasKaiju(game)) return null;
  const sure = Object.keys(FOES).find((who) => isNew(game, who) && comes(game, who)) ?? Object.keys(HELPERS).find((who) => isNew(game, who) && HELPERS[who](game)) ?? OWN.find((who) => isNew(game, who) && has(game, who));
  if (sure) return sure;
  // Somebody with nets always has a fishing boat.
  if (isNew(game, "fishing") && fish && has(game, "nets")) return "fishing";
  // What was seen last night is what's new tonight.
  if (game.eve in FOES) return null;
  if (isNew(game, "boat")) return "boat";
  if (guest && isNew(game, guest)) return guest;
  if (isNew(game, "load") && load && game.night >= FROM.load) return "load";
  return isNew(game, "fishing") && fish && game.night >= FROM.fishing ? "fishing" : null;
}
/** Whether this one stays away tonight: nobody has met it, and something else is new. Whoever was picked for a night on the test page comes. */
export const waits = (game, who, debut) => isNew(game, who) && !game.tonight?.set && debut !== who && !(who === "fishing" && has(game, "nets"));

/** What's out there tonight once he's in bed, or null: what comes tomorrow for the first time. The ship home is seen two nights before it's here, because the last night before that has the kaiju. */
export function eveOf(game) {
  if (!game.met || game.icy) return null;
  const next = { ...game, night: game.night + 1, tonight: null };
  if (isNew(game, "kaiju") && hasKaiju(next)) return "kaiju";
  return SEEN.find((who) => isNew(game, who) && comes(next, who)) ?? (isNew(game, "ferry") && [LAST_NIGHT - 1, LAST_NIGHT].includes(next.night) ? "ferry" : null);
}
/** Whether they're in the water, holding on to something, and don't have a boat. */
export const isAdrift = (who) => !!PEOPLE[who] && !PEOPLE[who].boat;
/** The ones who are on the water themselves when it gets dark. Of the others only the cards are shown, but for the lightship. They come later in the night. */
export const sailsIn = (who) => ["boat", "fishing", "load"].includes(who) || who in PEOPLE;
/** Only what there can have been, for a run that was kept by another version of the game. */
export const knownEve = (who) => ([...SEEN, "ferry", "kaiju"].includes(who) ? who : null);
