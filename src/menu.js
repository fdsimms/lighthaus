// The title: the game's name over the evening, and what there is to press under it. main.js says what that is.
import { drawLogo, LOGO } from "./logo.js";

export function makeMenu(main) {
  const root = Object.assign(document.createElement("section"), { id: "menu", hidden: true });
  root.innerHTML = `<div class="name"><h1></h1><p></p></div><nav aria-label="Lighthaus"></nav>`;
  main.append(root);
  const [name, line, nav] = ["h1", "p", "nav"].map((what) => root.querySelector(what));
  let logo = null, paint, clock = 0, byKey = false;
  // Without a key pressed yet, the first button would have a ring around it that nobody asked for.
  addEventListener("keydown", () => (byKey = true), true);
  addEventListener("pointerdown", () => (byKey = false), true);
  return {
    get isOpen() { return !root.hidden; },
    /**
     * `words` go under the name, and the first of the `buttons` ([words, what it does]) is the big one. Without a `paint` for the lighthouse in it, the
     * name is written instead of drawn, as on the icy sea.
     */
    show({ title, words, buttons, paint: color = null }) {
      paint = color;
      logo = paint && Object.assign(document.createElement("canvas"), { role: "img", ariaLabel: title });
      name.replaceChildren(logo ?? title);
      line.textContent = words;
      nav.innerHTML = buttons.map(([words], i) => `${i === 1 ? "<div>" : ""}<button class="big ${i ? "ghost" : ""}">${words}</button>`).join("") + (buttons.length > 1 ? "</div>" : "");
      nav.querySelectorAll("button").forEach((button, i) => { button.onclick = () => buttons[i][1](); });
      root.hidden = false;
      this.fit();
      if (byKey) nav.querySelector("button").focus({ preventScroll: true });
    },
    hide: () => void (root.hidden = true),
    /** Another color for the lighthouse in it. */
    paint: (color) => void (paint = color),
    /** The name is as big as there's room for, in whole steps, so that every pixel in it is the same size. */
    fit() {
      if (!logo) return;
      const wide = innerWidth > innerHeight, up = Math.max(2, Math.floor(Math.min((wide ? 420 : innerWidth - 24) / LOGO.wide, (innerHeight * (wide ? 0.3 : 0.2)) / LOGO.high)));
      Object.assign(logo.style, { width: `${LOGO.wide * up}px`, height: `${LOGO.high * up}px` });
    },
    /** The light in it comes and goes. */
    move(dt, calm) {
      if (root.hidden || !logo) return;
      clock += dt;
      drawLogo(logo, paint, calm ? 0.8 : 0.55 + 0.45 * Math.sin(clock * 1.1));
    },
  };
}
