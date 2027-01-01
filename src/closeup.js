// Shows what isn't the game for a moment, over all of it: the keeper and the kaiju looking at each other (stare.js), and somebody who has just turned up (shipintro.js, meet.js). The night
// waits for as long as it takes. A press skips to the end, which is a card with a name and what it does if there is one, so nobody misses that. Everything in it cuts. The opening and the
// goodbye (opening.js, goodbye.js) are longer. They have a tune and a button to skip them, so that a press somewhere else doesn't.
import { dyed } from "./dye.js";
import { onPath } from "./island.js";
import { eyesOf } from "./kaijuart.js";
import { makePoster } from "./poster.js";
import { calm } from "./settings.js";

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
/** It can't be skipped right away. Whoever was just pressing somewhere else would miss it. */
const SKIPS = 1, READS = 0.7;
/** How long the screen stays black for a long one whose pictures aren't there yet, in seconds. After that the game goes on without it. */
const WAITS = 5;
/** What a picture is called, for one that's `{ name, ... }` too. */
const called = (one) => one.name ?? one;

const load = (name) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => image.decode().then(() => ok(image), () => ok(image));
  image.onerror = no;
  image.src = new URL(`../${name}.webp`, import.meta.url).href;
});

/**
 * `sea` is what the game is drawn on, `main` is what it's put over, and `isPaused` whether there's a panel over that. What's shown is a scene: `names` of its pictures, `plan(still)` for
 * everything in it in order, each with how `long` it is, `paint(stage, one)` and `hear(one, plan)`, maybe `moves(dt, leaving)` for what goes on in it, and maybe a `card` of `{ name, says }` at the end that waits for a press. One with a `tune`
 * (tunes.js) is a long one.
 */
export function makeCloseUp(sea, main, isPaused, nameTag) {
  const pictures = {}, loading = {};
  let canvas = null, g = null, card = null, button = null, before = null, waits = -1, t = -1, then = null, game = null, scene = null, plan = [], end = 0, shown = null;

  function fit() {
    const dots = devicePixelRatio || 1;
    Object.assign(canvas, { width: Math.round(innerWidth * dots), height: Math.round(innerHeight * dots) });
    g.imageSmoothingEnabled = false;
  }
  /** How much room there is for the picture. A card is under it, or on a wide screen beside it. The last two are how much farther it goes, under the card's slanted edge. */
  function room() {
    const { width: w, height: h } = canvas;
    if (!shown.card || !card) return [w, h, 0, 0];
    const { left, top, under } = card.room(), dots = w / innerWidth, more = Math.round(under * dots);
    return left ? [Math.round(left * dots), h, more, 0] : [w, Math.round(top * dots), 0, more];
  }

  /** The keeper's face: up at the lamp, or wherever he is on the island. */
  function whereHeIs() {
    const { place, keeper } = game;
    if (keeper.inside) return { x: place.tower - 9, y: place.lamp };
    const { x, y } = onPath(place, keeper.far);
    return { x, y: y - 11 };
  }

  /** What a scene draws with. */
  const stage = {
    get g() { return g; },
    get t() { return t; },
    get since() { return t - shown.at; },
    get game() { return game; },
    get wide() {
      const [w, h] = room();
      return w > h;
    },
    clear() {
      g.fillStyle = "#000";
      g.fillRect(0, 0, canvas.width, canvas.height);
    },
    /** A jolt right after a cut, in whole steps of `size`. */
    jolt: (since, much, size = 1) => (calm.matches ? [0, 0] : [Math.sin(since * 90), Math.cos(since * 77)].map((v) => Math.round(v * much * Math.max(0, Math.min(1, 1 - since / 0.25))) * size)),
    /**
     * A part of the game, bigger, with a bar over and under it. `who` is the keeper, the kaiju, or anything with an `x` and a `y`. `across` is how many of its pixels fit in the shorter side,
     * 0 for all of it, `low` how far below their eyes the middle is, and `up` how far over it the ! is, `alert` seconds later, or their name. A `quiet` one doesn't come with a jolt, and gets no closer. The name goes when they're `gone`.
     */
    look({ who, across, low = 0, at, alert, up = 15, name, quiet, gone }) {
      const { width: w, height: h } = canvas, { place } = game, bar = Math.round(h * (w > h ? 0.11 : 0.15)), tall = h - bar * 2, sharp = sea.width / place.W;
      stage.clear();
      g.save();
      g.beginPath(), g.rect(0, bar, w, tall), g.clip();
      if (!across) {
        // The night as it was, and where it was unless he would be behind the bar at the top.
        const k = w / innerWidth, { width, height } = sea.getBoundingClientRect(), top = Math.max((h - height * k) / 2, bar - (place.lamp - 27) * place.size * k);
        g.drawImage(sea, (w - width * k) / 2, top, width * k, height * k);
        return g.restore();
      }
      const k = (Math.min(w, tall) / across) * (1 + (calm.matches || quiet ? 0 : 0.035 * (t - at))), [wide, high] = [w / k, tall / k], { x, y } = who === "keeper" ? whereHeIs() : who === "kaiju" ? eyesOf(game) : who;
      const left = clamp(x - wide / 2, 0, place.W - wide), top = clamp(y + low - high / 2, 0, place.H - high), [jx, jy] = quiet ? [0, 0] : stage.jolt(t - at, 3, Math.ceil(w / 400));
      g.drawImage(sea, left * sharp, top * sharp, wide * sharp, high * sharp, jx, bar + jy, w, tall);
      if (name && gone?.()) nameTag.hide();
      else if (name) nameTag.put(name, (jx + (x - left) * k) / (w / innerWidth), (bar + jy + (y - up - top) * k) / (w / innerWidth));
      // Like over a boat that's in trouble.
      if (alert && t - at > alert) {
        const hop = calm.matches ? 0 : Math.max(0, 1 - (t - at - alert) / 0.16) * 3;
        for (const [color, a, b, long, tall] of [["#2a1638", -2, -1, 4, 11], ["#ffd257", -1, 0, 2, 5], ["#ffd257", -1, 7, 2, 2]]) g.fillStyle = color, g.fillRect(jx + (Math.round(x) - 1 + a - left) * k, bar + jy + (Math.round(y) - up + b - hop - top) * k, long * k, tall * k);
      }
      g.restore();
    },
    /**
     * Pictures that lie over each other, each of their pixels as big as a whole number of the screen's own, so they're all the same. `x` and `y` are what's in the middle, `tall` and `across`
     * how many pixels should fit, down on a wide screen and across on a phone that's upright. What's left on a very tall screen stays black, unless it `floats`. Answers where the picture is.
     */
    put({ x, y, tall, across, floats }, [first, ...others], [jx, jy] = [0, 0]) {
      const [w, h, right, below] = room(), [, , width, height] = first.part ?? [0, 0, pictures[called(first)].width, pictures[called(first)].height], covers = floats ? 1 : Math.max(Math.ceil((w + right) / width), Math.ceil(h / height)), size = Math.max(1, Math.min(Math.floor(w / across), Math.max(covers, Math.round(h / tall))));
      const at = (middle, long, room, by, more) => (room > long ? Math.round((room - long) / 2) : -Math.round(clamp(middle + by - room / 2, 0, long - room - more))) * size, left = at(x, width, w / size, jx, right / size), top = at(y, height, h / size, jy, below / size), under = top + height * size;
      stage.clear();
      g.save();
      g.beginPath(), g.rect(Math.max(0, left), Math.max(0, top), Math.min(w + right, width * size), h + below), g.clip();
      for (const one of [first, ...others]) if (one) stage.over({ left, top, size }, one);
      // The water goes on under the card, and it's the same water upside down.
      if (below && under < h + below) g.translate(0, under * 2), g.scale(1, -1), stage.over({ left, top, size }, first);
      g.restore();
      return { left, top, size };
    },
    /** One more over them: a name, or `{ name, x, y, part, dim, dye }`. `part` is the `[x, y, wide, tall]` of it that's used, and `dye` the color of what can have another one in it (dye.js). */
    over({ left, top, size }, one) {
      const of = one.dye ? dyed(pictures[one.name], one.name, one.dye) : pictures[called(one)], { x = 0, y = 0, part, dim = 1 } = one, [px, py, wide, tall] = part ?? [0, 0, of.width, of.height];
      g.globalAlpha = dim;
      g.drawImage(of, px, py, wide, tall, left + Math.round(x) * size, top + Math.round(y) * size, wide * size, tall * size);
      g.globalAlpha = 1;
    },
    dot({ left, top, size }, color, x, y, wide = 1, tall = 1) {
      g.fillStyle = color;
      g.fillRect(left + Math.round(x) * size, top + Math.round(y) * size, wide * size, tall * size);
    },
  };
  /** A long one is black until all of its pictures are there. */
  function begin() {
    waits = -1;
    paint();
    scene.hear(shown, plan);
  }
  function paint() {
    if (waits >= 0) return stage.clear();
    shown = plan.findLast(({ at }) => at <= t);
    if (shown.card && !card) openCard();
    scene.paint(stage, shown);
  }

  /** Who it is, and what it does. It waits until somebody has read it. */
  function openCard() {
    const { name, says } = scene.card;
    card = makePoster(name, says);
    card.el.addEventListener("pointerdown", skip);
    main.append(card.el);
    card.fit();
    card.button.focus({ preventScroll: true });
  }

  /** The way out of a long one. */
  function openSkip() {
    before = document.activeElement;
    button = Object.assign(document.createElement("button"), { className: "skips", textContent: "Skip" });
    button.addEventListener("click", close);
    main.append(button);
    button.focus({ preventScroll: true });
  }

  function quit() {
    t = waits = -1;
    nameTag.hide();
    canvas?.remove();
    card?.el.remove();
    button?.remove();
    card = button = null;
    removeEventListener("keydown", skip, true);
  }
  function close() {
    quit();
    before?.focus({ preventScroll: true });
    before = null;
    then();
  }
  function skip(e) {
    if (scene.tune) {
      // Nothing that's pressed reaches the game, and only the button and Escape skip it.
      if (e.type === "pointerdown") return e.preventDefault();
      e.stopPropagation();
      if (e.target === button && !e.repeat && ["Enter", " "].includes(e.key)) return;
      e.preventDefault();
      return void (e.key === "Escape" && !e.repeat && close());
    }
    if (e.repeat || isPaused()) return;
    if (e.type === "pointerdown" || !["Tab", "Escape"].includes(e.key)) e.preventDefault(), e.stopPropagation();
    else return;
    const last = plan.at(-1);
    if (shown.name) return void (stage.since > 0.2 && (e.type === "pointerdown" && swallow(), close()));
    if (shown.card ? stage.since < READS : t < SKIPS) return;
    if (!shown.card && last.card) return void ((t = last.at), paint(), scene.hear(shown, plan));
    if (e.type === "pointerdown") swallow();
    if (!shown.card || !scene.back || !game) return close();
    // Back to the one in the game that it was about, with the name over it.
    card.el.remove();
    card = null;
    plan.push({ ...scene.back, name: scene.card.name, at: t });
    end = t + scene.back.long;
    paint();
    scene.hear(shown, plan);
  }
  /** The rest of the same tap would press what was under it. */
  function swallow() {
    const stop = (e) => (e.preventDefault(), e.stopPropagation());
    addEventListener("click", stop, { capture: true, once: true });
    addEventListener("pointerup", () => setTimeout(() => removeEventListener("click", stop, true), 60), { capture: true, once: true });
  }

  const has = (one) => one.names.every((name) => pictures[called(name)]), comes = (one) => one.names.every((name) => called(name) in pictures);
  return {
    get isOpen() { return t >= 0; },
    /** How long it has been going, for as long as the game is still what's shown. Then the sea keeps moving. */
    get looks() { return t >= 0 && shown?.who ? t : null; },
    /** The game that's looked at. On the test page that isn't the one behind it. */
    get game() { return game; },
    /** Moves on what's looked at, when that isn't the night itself (eve.js), before it's drawn. */
    moves: (dt) => scene.moves?.(dt, !!shown.name),
    /** What should be playing with it, for a long one that has begun. */
    get tune() { return t >= 0 && waits < 0 ? scene.tune ?? null : null; },
    quit,
    /** Whether all the pictures of it are here. */
    isReady: has,
    /** Pictures are only loaded when somebody may see them soon. One that doesn't come is asked for again the next time. */
    prepare: (...scenes) => Promise.all(scenes.flatMap(({ names }) => names).map(async (one) => {
      const name = called(one);
      if (!(name in pictures)) {
        pictures[name] = null;
        loading[name] = load(name).then((picture) => (pictures[name] = picture), () => delete pictures[name]);
      }
      await loading[name]; // It may have been on its way already.
      // Before it's shown, because that takes a moment.
      if (one.dye && pictures[name]) dyed(pictures[name], name, one.dye);
    })),
    /**
     * Answers whether it's there. It isn't when the pictures haven't come yet, and then the night just goes on. A long one waits for them a while, as long as they're on their way. When it's
     * shown `from` nothing, there's no game to look at first.
     */
    show(one, from, after) {
      if (t >= 0 || !(has(one) || (one.tune && comes(one)))) return false;
      nameTag.hide(); // The last one's name can still be up when the next one comes.
      if (!canvas) {
        canvas = Object.assign(document.createElement("canvas"), { id: "closeup" });
        canvas.addEventListener("pointerdown", skip);
        g = canvas.getContext("2d");
      }
      [t, waits, then, game, scene, end] = [0, has(one) ? -1 : 0, after, from, one, 0];
      plan = [...one.plan(calm.matches).filter(({ who }) => from || !who), ...(one.card ? [{ card: true, long: Infinity }] : [])].map((each) => ({ ...each, at: (end += each.long) - each.long }));
      if (one.card) plan.at(-1).at = plan.reduce((sum, { long }) => sum + (long === Infinity ? 0 : long), 0);
      // Pictures of the same thing, one after the other, are one shot.
      for (const [i, each] of plan.entries()) each.from = each.shot && each.shot === plan[i - 1]?.shot ? plan[i - 1].from : each.at;
      fit();
      main.append(canvas);
      addEventListener("keydown", skip, true);
      if (one.tune) openSkip();
      if (waits < 0) begin(); else paint();
      return true;
    },
    /** Moves it on, once for every picture. */
    move(dt) {
      if (t < 0) return;
      if (waits >= 0) {
        if (has(scene)) return begin();
        return (waits += dt) > WAITS || !comes(scene) ? close() : undefined;
      }
      t += dt;
      if (t >= end) return close();
      const was = shown;
      paint();
      if (shown !== was) scene.hear(shown, plan);
    },
    fit() {
      if (t < 0) return;
      fit();
      card?.fit();
      paint();
    },
  };
}
