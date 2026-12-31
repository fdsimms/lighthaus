// What the squid (squid.js) say, show and sound like. main.js puts it with the rest of `tell`, and only on the test page so far.
import { isWarning } from "./lens.js";

/** `first` is true the first time that it's asked about something. */
export function squidTell({ game, say, sounds, view, feel, first }) {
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
  };
}
