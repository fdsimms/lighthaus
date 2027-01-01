// What the fight with the kaiju (kaiju.js) says, shows and sounds like. main.js puts it with the rest of `tell`.
import { HITS, inRange, isStraight } from "./kaiju.js";
import { eyesOf } from "./kaijuart.js";
import { shipIntro } from "./shipintro.js";
import { stareIn } from "./stare.js";

/** What the evening says. Once somebody has `met` it, there's nothing left to be coy about. */
export const kaijuNight = ({ shipAt }, met) => `${met ? "A kaiju is out there tonight." : "Something huge is out there tonight."}${shipAt ? `\nYour ship home comes once it's gone.` : ""}`;
/** For somebody who wants to send out a boat of their own (`useTool`, sea.js). */
export const AFTER_IT = "Your own boats can't do anything about the kaiju.\nYou can send them out once it's beaten.";
const TIMES = ["You didn't hit it.", "You hit it once.", "You hit it twice."];
/** What each hit did to it. */
const HURTS = ["The shells hit it, but they hardly hurt it.\nKeep the ship in the ring.", "That's two hits.\nIt's still coming.", "That hurt it.\nThe mast on its back broke off.", "Another hit.\nTwo more should beat it.", "It's badly hurt.\nOne more hit should beat it.", "That did it.\nThe kaiju is going down."];

/** What's shown during the fight that isn't the game: two scenes, by who is in them (`FOES`, meetwords.js). In the first one the keeper has on the hat that was picked. */
export const scenesIn = (game) => ({ kaiju: stareIn(game), ship: shipIntro });
/**
 * Goes over `tell` in main.js. `first` is true the first time that it's asked about something. `closeUp` is what's shown before it (closeup.js), for whoever isn't in `met()` yet, and `meet` puts
 * them there.
 */
export function kaijuTell({ game, say, sounds, view, feel, finish, first, closeUp, met, meet, nameTag, tell }) {
  /** Shows one of the two scenes, once. Answers whether it does. Without its pictures it's for another time. */
  const introduce = (who, scene, after) => !met().includes(who) && closeUp.show(scene, game, after) && (meet(who), true);
  const boom = (kind, x, y, much) => (feel.hit(much), view.burst(kind, x, y));
  /** What to do with the ship now. */
  const next = () => (inRange(game) ? "Keep the ship in the ring." : "Lead the ship back into the ring.");
  const churning = ({ blow }) => !!blow && blow.t < blow.rise;
  /** It stands there, and roars. */
  function roars({ x, y, hits }) {
    sounds.kaiju();
    boom("bigsplash", x, y, 4);
    say(hits ? "The kaiju is closer now, and faster." : "A kaiju is coming for your lighthouse.\nDon't let it get there.");
  }
  return {
    thuds({ much }) {
      sounds.thuds(much);
      feel.hit(0.7 + much * 1.3);
    },
    swells() {
      sounds.rumble();
      say(first("swells") ? "Something is coming up out of the sea." : "The kaiju is coming up again.");
    },
    rises({ x, y }) {
      sounds.surge();
      boom("bigsplash", x, y, 3);
    },
    rose(one) {
      // The first time they look at each other before that.
      const named = () => (roars(one), nameTag.follow("Kaiju", () => { const { x, y } = game.kaiju ? eyesOf(game) : {}; return game.kaiju && { x, y: y - 12 }; }));
      if (!introduce("kaiju", stareIn(game), named)) roars(one);
    },
    stomps({ much }) {
      sounds.stomp(much);
      if (much > 0.6) feel.hit(0.8 + much);
      if (isStraight(game)) sounds.alarm();
    },
    shrugs() {
      sounds.kaiju(true);
      say("It doesn't mind the light at all.");
    },
    kaijuNear: () => say("The kaiju is almost at the lighthouse."),
    /** It doesn't go around anymore. There are about ten seconds left from here (kaiju.js). */
    goesStraight({ x, y }) {
      sounds.kaiju();
      sounds.alarm();
      boom("bigsplash", x, y, 4);
      say(`The kaiju is coming straight for the lighthouse!\n${game.specials.some((s) => s.kind === "battleship" && !s.sunk) ? "Hit it now, or it's over." : "It's almost over."}`);
    },
    crushed({ rocks }) {
      sounds.crash();
      for (const { x, y } of rocks) view.burst("rubble", x, y);
    },
    shipComes() {
      // It isn't in sight yet, so its name comes in with it.
      const ship = game.specials.at(-1), named = () => (sounds.hoot(), nameTag.follow(shipIntro.card.name, () => !ship.sunk && game.specials.includes(ship) && { x: ship.x, y: ship.y - 20 }, 5.5));
      if (!introduce("ship", shipIntro, named)) sounds.hoot();
    },
    shipHere: ({ again }) => say(`${again ? "Another battleship is here." : "A battleship came to help."}\nLead it into the ring around the kaiju.`),
    canShoot() {
      sounds.aim(0);
      if (!churning(game.kaiju) && (first("canShoot") || first("canShoot again"))) say("The guns are locking on.\nKeep the ship in the ring until they fire.");
    },
    tooFar({ much }) {
      if (much > 0.12 && !churning(game.kaiju)) say("The ship is too far away to shoot.\nLead it back into the ring.");
    },
    aims: ({ much }) => sounds.aim(much),
    locked() {
      sounds.locked();
      say("The guns are locked on!");
    },
    fires({ nth }) {
      sounds.gun(nth);
      feel.hit(1.5 + nth * 0.7);
    },
    shellHit({ x, y }) {
      sounds.shell();
      boom("shell", x, y, 2);
    },
    kaijuHit({ hits, dives, falls, pie, under, x, y }) {
      const much = dives || falls;
      much ? sounds.blast(true) : sounds.shell();
      sounds.kaiju(true);
      boom(much ? "bigblast" : "blast", x, y, much ? 6 : 3);
      if (pie) sounds.blast(false), view.burst(under ? "bigsplash" : "crumbs", x, y - 6);
      say(pie ? `Your pie blew up in its mouth.\n${hits > 1 ? HURTS[hits - 1].split("\n")[1] : "It hardly noticed."}` : HURTS[hits - 1]);
    },
    goesUnder({ x, y }) {
      sounds.surge();
      boom("bigsplash", x, y, 2.5);
    },
    kaijuGone({ x, y }) {
      boom("bigsplash", x, y, 3);
      sounds.home();
      say(`You beat the kaiju.${game.due.length ? `\nNow bring in the boats.${game.shipAt ? "\nYour ship home comes last." : ""}` : ""}`);
    },
    churns() {
      sounds.churn();
      if (first("churns") || first("churns again")) say("Its tail is coming up in front of the battleship.\nTurn the ship away.");
    },
    slams({ x, y, gets }) {
      sounds.slam();
      boom("bigsplash", x, y, 4);
      if (!gets) say(`The tail missed.\n${next()}`);
    },
    shipSunk({ x, y }) {
      sounds.crash();
      feel.hit(4, true);
      view.burst("wreck", x, y);
      say("The kaiju sank the battleship.\nAnother one is coming.");
    },
    kaijuThere() {
      sounds.kaiju();
      say("The kaiju got to the lighthouse.");
    },
    kaijuSmash({ x, y }) {
      sounds.blast(true);
      sounds.crash();
      boom("rubble", x, y - 24, 8);
      view.burst("rubble", x, y - 8);
      view.burst("wreck", x, y - 30);
    },
    over(one) {
      if (game.kaiju?.part !== "there") return tell.over(one);
      const why = ["The kaiju got to the lighthouse.", `${TIMES[game.kaiju.hits] ?? `You hit it ${game.kaiju.hits} times.`} It takes ${HITS} hits.`];
      if (!game.endless) return tell.over(one, why);
      sounds.over();
      finish("Game over", why, []);
    },
  };
}
