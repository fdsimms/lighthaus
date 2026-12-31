// What the fight with the kaiju (kaiju.js) says, shows and sounds like. main.js puts it with the rest of `tell`.
import { HITS, inRange } from "./kaiju.js";

export const KAIJU_NIGHT = "Something huge is out there tonight.";
const TIMES = ["You didn't hit it.", "You hit it once.", "You hit it twice."];

/** Goes over `tell` in main.js. `first` is true the first time that it's asked about something, and `closeUp` is the keeper's face (closeup.js). */
export function kaijuTell({ game, say, sounds, view, feel, finish, first, closeUp, tell }) {
  const boom = (kind, x, y, much) => (feel.hit(much), view.burst(kind, x, y));
  /** What to do with the light now. */
  const next = () => (inRange(game) ? "Hold the light on the kaiju." : "Lead the battleship to the kaiju.");
  const churning = ({ blow }) => !!blow && blow.t < blow.rise;
  /** It stands there, and roars. */
  function roars({ x, y, hits }) {
    sounds.kaiju();
    boom("bigsplash", x, y, 4);
    say(hits ? "The kaiju is closer now, and faster." : "A kaiju is coming for your lighthouse.\nDon't let it get there.");
  }
  return {
    swells() {
      sounds.rumble();
      say(first("swells") ? "Something is coming up out of the sea." : "The kaiju is coming up again.");
    },
    rises({ x, y }) {
      sounds.surge();
      boom("bigsplash", x, y, 3);
    },
    rose(one) {
      // The first time it cuts to his face, and back.
      if (!(first("face") && closeUp.show(() => roars(one)))) roars(one);
    },
    stomps({ much }) {
      sounds.stomp(much);
      if (much > 0.6) feel.hit(0.8 + much);
    },
    kaijuNear: () => say("The kaiju is almost at the lighthouse."),
    crushed({ rocks }) {
      sounds.crash();
      for (const { x, y } of rocks) view.burst("rubble", x, y);
    },
    shipComes: () => sounds.hoot(),
    shipHere: ({ again }) => say(`${again ? "Another battleship is here." : "A battleship came to help."}\nLead the ship to the kaiju.`),
    canShoot() {
      if (!churning(game.kaiju)) say(`The battleship can shoot from here.\n${next()}`);
    },
    aims: ({ much }) => sounds.aim(much),
    fires() {
      sounds.guns();
      feel.hit(1.6);
    },
    kaijuHit({ hits, x, y }) {
      sounds.blast(true);
      sounds.kaiju(true);
      boom("bigblast", x, y, 6);
      const left = HITS - hits;
      say(left ? `The battleship hit the kaiju.\n${left} more ${left > 1 ? "hits" : "hit"} and it's beaten.` : "The battleship hit the kaiju again.\nIt's going down.");
    },
    goesUnder({ x, y }) {
      sounds.surge();
      boom("bigsplash", x, y, 2.5);
    },
    kaijuGone({ x, y }) {
      boom("bigsplash", x, y, 3);
      sounds.home();
      say(`You beat the kaiju.${game.boats.some((b) => !b.docked && !b.sunk) || game.due.length ? "\nBring in the other boats." : ""}`);
    },
    churns() {
      sounds.churn();
      if (first("churns") || first("churns again")) say("Its tail is right under the battleship.\nLead the ship away.");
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
      sounds.over();
      finish("Game over", ["The kaiju got to the lighthouse.", `${TIMES[game.kaiju.hits]} It takes ${HITS} hits.`], []);
    },
  };
}
