// What the squid (squid.js) and the whale that eats them (cachalot.js) say, show and sound like. main.js puts it with the rest of `tell`, and only on the test page so far.
import { nightIsOver } from "./island.js";
import { isWarning } from "./lens.js";

/** `first` is true the first time that it's asked about something. */
export function squidTell({ game, say, sounds, view, feel, first }) {
  let gulps = 0;
  /** She goes on eating while the night ends, but there are no boats left to take the light back to by then. */
  return {
    squid() {
      sounds.squid();
      say(first("squid") ? "Red flashes mean that squid are coming up." : "Squid are coming up again.");
    },
    squidUp: () => sounds.squid(true),
    squidGrab({ x, y, pirates }) {
      sounds.grab();
      feel.hit(1);
      view.burst("overboard", x, y);
      if (pirates) return say("Squid have the pirates.");
      say(isWarning(game) ? "Squid have a boat. Shine the light right on it, and they let go." : "Squid have a boat. Take the light away from the boat, and they let go.");
    },
    squidFar: () => say(`The squid are far enough from your boats.${first("squidFar") ? " Take the light off them, and they go back down." : ""}`),
    // What happened to a boat they've just had is still up there, so they go without a word then.
    squidGone: ({ led }) => led && say(`The squid lost track of your boats.${first("squidGone") ? " They'll come up again somewhere else." : ""}`),
    blows() {
      sounds.breath();
      if (!first("blows")) return say("The whale is back.");
      say(isWarning(game) ? "A whale is coming up. Push the squid to her, and she eats them." : "A whale is coming up. Lead the squid to her, and she eats them.");
    },
    clicks() {
      sounds.clicks();
      if (!nightIsOver(game) && first("clicks")) say("The whale has found the squid. You can take your light back to the boats.");
    },
    gulp({ x, y }) {
      sounds.gulp(gulps++);
      view.burst("splash", x, y);
    },
    squidEaten({ last }) {
      gulps = 0;
      sounds.burp();
      if (!nightIsOver(game)) say(`The whale ate ${last ? "all the squid. They won't come back tonight." : "a whole pack of squid."}`);
    },
    whaleDives: () => sounds.tail(),
  };
}
