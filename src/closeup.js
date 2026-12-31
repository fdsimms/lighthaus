// Before the fight, once: he and the kaiju look at each other, closer at every cut, out of the game's own big pixels. Then it cuts to his face, in far too many small ones (the owner's idea,
// 31 December 2026: "like one of those spongebob images", and "extremely detailed pixel art"). The way there is what makes it funny: everything gets quiet, the cuts get faster, and he's
// at his simplest and it's at its quietest right before it. The night waits for as long as it takes, and a press skips it.
import { eyesOf } from "./kaijuart.js";
import { calm } from "./settings.js";
import { sounds } from "./sound.js";

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
/** Who, how many of the game's pixels fit in the shorter side of the picture, and for how many seconds. */
const LOOKS = [["both", 0, 0.9], ["kaiju", 72, 1.2], ["keeper", 48, 1.1], ["kaiju", 33, 0.85], ["keeper", 26, 0.8], ["kaiju", 15, 0.6], ["keeper", 11, 1.25]];
/** The pictures in face/, and for how long each: his head, in his hat, then his face, and then his eyes, with what he sees in them. One of them twitches, and then he has seen enough. */
const FACES = [["head", 1.3], ["face1", 0.95], ["face2", 0.85], ["eyes1", 1], ["eyes2", 0.08], ["eyes1", 0.1], ["eyes2", 0.09], ["eyes1", 0.3], ["eyes3", 0.8]];
const NAMES = [...new Set(FACES.map(([name]) => name))], kindOf = (name) => name.replace(/\d/, "");
/** Where the middle of it is in each picture, and how many of its pixels should fit, down on a wide screen and across on a phone that's upright. There's room for one eye on that. */
const SHOTS = { head: { x: 352, y: 172, tall: 284, across: 228 }, face: { x: 238, y: 214, tall: 228, across: 161 }, eyes: { x: 220, y: 174, tall: 209, across: 264 }, eye: { x: 140, y: 174, tall: 280, across: 128 } };
/** How a drop of sweat goes down his face, in seconds and in the picture's pixels: from between his brows to the end of his nose. It hangs there, and falls. */
const DROP = [[0.2, 235, 135], [0.45, 233, 173], [0.6, 234, 184], [0.85, 231, 232], [1.05, 229, 254], [1.45, 229, 257], [1.8, 229, 345]];
/** It can't be skipped right away. Whoever was just pressing somewhere else would miss it. */
const SKIPS = 1;

const load = (name) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => image.decode().then(() => ok(image), () => ok(image));
  image.onerror = no;
  image.src = new URL(`../face/${name}.webp`, import.meta.url).href;
});

/** Everything that's shown, in order. With less motion there are fewer cuts, and nothing twitches. */
function planOf(still) {
  const plan = [];
  let at = 0;
  const add = (one) => (plan.push({ ...one, at }), (at += one.long));
  for (const [i, [who, across, long]] of LOOKS.entries()) if (!still || i < 3 || i === 6) add({ who, across, long, nth: i });
  for (const [name, long] of FACES) if (!still || long > 0.5) {
    const last = plan.at(-1), same = last.name && kindOf(last.name) === kindOf(name);
    add({ name, long, since: same ? last.since : at });
  }
  return { plan, end: at };
}

/** `sea` is what the game is drawn on, `main` is what it's put over, and `isPaused` whether there's a panel over that. */
export function makeCloseUp(sea, main, isPaused) {
  let canvas = null, g = null, pictures = null, t = -1, then = null, game = null, plan = [], end = 0, shown = null;
  const shotAt = (when) => plan.findLast(({ at }) => at <= when);
  function fit() {
    const dots = devicePixelRatio || 1;
    Object.assign(canvas, { width: Math.round(innerWidth * dots), height: Math.round(innerHeight * dots) });
    g.imageSmoothingEnabled = false;
  }
  /** A jolt right after a cut, in whole steps of `size`. */
  const jolt = (since, much, size) => (calm.matches ? [0, 0] : [Math.sin(since * 90), Math.cos(since * 77)].map((v) => Math.round(v * much * Math.max(0, 1 - since / 0.25)) * size));

  /** A part of the game, bigger, with a bar over and under it. */
  function paintLook({ who, across, nth, at }) {
    const { width: w, height: h } = canvas, { place } = game, bar = Math.round(h * (w > h ? 0.11 : 0.15)), tall = h - bar * 2, sharp = sea.width / place.W;
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    if (who === "both") {
      // The night as it was, and where it was unless he would be behind the bar at the top.
      const k = w / innerWidth, { width, height } = sea.getBoundingClientRect(), top = Math.max((h - height * k) / 2, bar - (place.lamp - 27) * place.size * k);
      g.save();
      g.beginPath(), g.rect(0, bar, w, tall), g.clip();
      g.drawImage(sea, (w - width * k) / 2, top, width * k, height * k);
      return g.restore();
    }
    const k = (Math.min(w, tall) / across) * (1 + (calm.matches ? 0 : 0.035 * (t - at))), [wide, high] = [w / k, tall / k], eyes = eyesOf(game);
    const [x, y] = who === "keeper" ? [place.tower - 9, place.lamp + (across > 40 ? 6 : across > 20 ? 2 : 0)] : nth === 1 ? [eyes.x, eyes.y + 17] : [eyes.x, eyes.y + (nth === 3 ? 4 : 0)];
    const left = clamp(x - wide / 2, 0, place.W - wide), top = clamp(y - high / 2, 0, place.H - high), [jx, jy] = jolt(t - at, 3, Math.ceil(w / 400));
    g.save();
    g.beginPath(), g.rect(0, bar, w, tall), g.clip();
    g.drawImage(sea, left * sharp, top * sharp, wide * sharp, high * sharp, jx, bar + jy, w, tall);
    g.restore();
  }

  /** One of the pictures, each of its pixels as big as a whole number of the screen's own, so they're all the same. */
  function paintFace({ name, since: from }) {
    const { width: w, height: h } = canvas, picture = pictures[name], since = t - from, kind = kindOf(name), shot = SHOTS[kind === "eyes" && w < h ? "eye" : kind];
    // His head has the night around it, so it's all right when that ends somewhere. The others go up to the edges.
    const covers = kind === "head" ? 1 : Math.max(Math.ceil(w / picture.width), Math.ceil(h / picture.height)), size = Math.max(1, Math.min(Math.floor(w / shot.across), Math.max(covers, Math.round(h / shot.tall))));
    const [jx, jy] = jolt(since, 4, 1), shakes = calm.matches || name !== "eyes3" ? 0 : Math.floor(t * 24) % 2;
    // Never past the edge of the picture. What's left on a very tall screen stays black.
    const put = (middle, long, room, by) => (room > long ? Math.round((room - long) / 2) : -Math.round(clamp(middle + by - room / 2, 0, long - room))) * size;
    const x = put(shot.x, picture.width, w / size, jx + shakes), y = put(shot.y, picture.height, h / size, jy);
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    g.drawImage(picture, x, y, picture.width * size, picture.height * size);
    if (kind !== "face" || calm.matches) return;
    const next = DROP.findIndex(([at]) => at > since), [was, to] = [DROP[next - 1], DROP[next]];
    if (!was || !to) return;
    const part = (since - was[0]) / (to[0] - was[0]), falls = to === DROP.at(-1), way = falls ? part ** 2 : part, dx = Math.round(was[1] + (to[1] - was[1]) * way), dy = Math.round(was[2] + (to[2] - was[2]) * way);
    const box = (color, a, b, long, high) => ((g.fillStyle = color), g.fillRect(x + (dx + a) * size, y + (dy + b) * size, long * size, high * size));
    for (const [color, a, b, long, high] of [["#4a1c34", -2, 0, 4, 3], ["#4a1c34", -1, -2, 2, 6], ["#8fb8d8", -1, 0, 2, 2], ["#d8f0ff", 0, 1, 1, 1], ["#ffffff", -1, -1, 1, 2]]) box(color, a, b, long, high);
  }
  const paint = () => ((shown = shotAt(t)), shown.name ? paintFace(shown) : paintLook(shown));

  function quit() {
    t = -1;
    canvas?.remove();
    removeEventListener("keydown", skip, true);
  }
  function close() {
    quit();
    then();
  }
  function skip(e) {
    if (e.repeat || t < SKIPS || isPaused()) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  }
  /** What a cut sounds like. */
  function hear(one) {
    if (!one.name) return sounds.look(one.who, one.nth, one.long);
    const nth = ["head", "face1", "eyes1"].indexOf(one.name), long = plan.filter(({ since }) => since === one.since).reduce((sum, { long }) => sum + long, 0);
    if (nth >= 0 && one.at === one.since) sounds.face(long, nth);
  }
  return {
    get isOpen() { return t >= 0; },
    /** How long it has been going, for as long as the game is still what's shown. Then the sea keeps moving. */
    get looks() { return t >= 0 && !shown?.name ? t : null; },
    quit,
    /** The pictures are only loaded for a fight. */
    async prepare() {
      if (pictures) return;
      pictures = {};
      try { pictures = Object.fromEntries(await Promise.all(NAMES.map(async (name) => [name, await load(name)]))); } catch { pictures = null; }
    },
    /** Answers whether it's there. It isn't when the pictures haven't come yet, and then the fight just goes on. */
    show(from, after) {
      if (!pictures?.[NAMES.at(-1)] || t >= 0) return false;
      if (!canvas) {
        canvas = Object.assign(document.createElement("canvas"), { id: "closeup" });
        canvas.addEventListener("pointerdown", skip);
        g = canvas.getContext("2d");
      }
      [t, then, game] = [0, after, from];
      ({ plan, end } = planOf(calm.matches));
      fit();
      paint();
      main.append(canvas);
      addEventListener("keydown", skip, true);
      hear(shown);
      return true;
    },
    /** Moves it on, once for every picture. */
    move(dt) {
      if (t < 0) return;
      t += dt;
      if (t >= end) return close();
      const was = shown;
      paint();
      if (shown !== was) hear(shown);
    },
    fit() {
      if (t < 0) return;
      fit();
      paint();
    },
  };
}
