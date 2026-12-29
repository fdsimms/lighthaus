// What makes things that happen at night land: the picture shakes, time stops for a moment, and what a boat brought flies to where it's counted.
// None of it is part of the rules, and most of it stays away for anyone who has asked for less that moves.
import { calm } from "./settings.js";

export function makeFeel(sea, main) {
  const edge = Object.assign(document.createElement("div"), { id: "edge" }), night = Object.assign(document.createElement("div"), { id: "nightcard", hidden: true });
  night.setAttribute("aria-hidden", "true"); // the same words are at the top
  main.append(edge, night);
  let power = 0, since = 1, still = 0, hidden = null;
  return {
    /** Something was hit: `much` is how many of the game's pixels the picture shakes by. A lost boat makes the edges red, too. */
    hit(much, lost = false) {
      if (lost) edge.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 900, easing: "ease-out" });
      if (calm.matches) return;
      power = Math.max(since < 0.2 ? power : 0, much);
      since = 0;
      still = Math.max(still, much > 2 ? 0.085 : 0.045);
    },
    /** Answers with how much time goes by in the game. */
    move(dt, size) {
      since += dt;
      const left = Math.max(0, 1 - since / 0.38), by = power * left * left;
      const to = by > 0.3 ? `${Math.round(Math.sin(since * 71) * by) * size}px ${Math.round(Math.sin(since * 53 + 1) * by * 0.7) * size}px` : "";
      if (sea.style.translate !== to) sea.style.translate = to;
      if (still <= 0) return dt;
      still -= dt;
      return 0;
    },
    /** `html` comes up where something was brought in, and flies to `to`. `then` is once it's there. */
    fly({ x, y, html, to, then }) {
      if (calm.matches || !to.offsetParent || !sea.animate) return then();
      const el = Object.assign(document.createElement("div"), { className: "flying", innerHTML: html });
      main.append(el);
      const half = el.offsetWidth / 2, end = to.getBoundingClientRect(), from = `translate(${x - half}px, ${y}px)`, up = `translate(${x - half}px, ${y - 34}px)`;
      const anim = el.animate([
        { transform: `${from} scale(.4)`, opacity: 0, easing: "cubic-bezier(.2,1.6,.4,1)" }, { transform: `${up} scale(1)`, opacity: 1, offset: 0.28 }, { transform: `${up} scale(1)`, opacity: 1, offset: 0.5, easing: "cubic-bezier(.6,0,.8,.6)" },
        { transform: `translate(${end.left}px, ${end.top - 6}px) scale(.7)`, opacity: 1 },
      ], { duration: 1250 });
      anim.onfinish = anim.oncancel = () => {
        el.remove();
        then();
      };
    },
    /** The night's number over the water, while it gets dark. */
    nightCard(words, icons, { place }) {
      clearTimeout(hidden);
      night.innerHTML = `<b>${words}</b><span>${icons.join("")}</span>`;
      night.style.left = `${(place.edge * place.size) / 2}px`;
      night.style.top = `${(place.horizon + (place.top - place.horizon) * (place.wide ? 1.1 : 0.5)) * place.size}px`;
      night.hidden = true;
      void night.offsetWidth;
      night.hidden = false;
      hidden = setTimeout(() => (night.hidden = true), 3900);
    },
    /** Holding on makes the evening go faster, so it can be dark before the card is done. */
    noCard() {
      clearTimeout(hidden);
      if (night.hidden) return;
      const gone = () => (night.hidden = true);
      if (calm.matches || !night.animate) return gone();
      night.animate([{ opacity: getComputedStyle(night).opacity }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = function () { gone(); this.cancel(); };
    },
  };
}
