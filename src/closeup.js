// The keeper's face, very close and far too detailed, for a moment before a fight (the owner's idea, 31 December 2026: "like one of those spongebob images"). It's painted, and
// face.js lights it. The game stops while it's there, and it cuts to it and back. A press skips it.
import { makeFace } from "./face.js";
import { calm } from "./settings.js";
import { sounds } from "./sound.js";

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a, b, t) => a + (b - a) * t, bell = (v) => Math.max(0, 1 - v * v);
/** His whole face, and then only his eyes. When each starts, when it's over, and when his own light goes past him: in the middle of it, and how long either side of that. */
const EYES = 2.25, END = 3.4, SWEEPS = [[1.15, 0.62], [2.77, 0.52]];
/** The pictures have more pixels than a phone can light in time, so there's a limit. */
const MOST = 2.4e6;

/** How it looks at `t`, in a window `wide` times as wide as it's tall. With `still` nothing moves, and the light stays on him. */
function faceAt(t, wide, still) {
  const eyes = t >= EYES, since = t - (eyes ? EYES : 0), one = wide < 1;
  let [at, much] = [0, 0];
  for (const [mid, half] of SWEEPS) { const d = (t - mid) / half; if (Math.abs(d) < 1) [at, much] = [d, bell(d)]; }
  if (still) [at, much] = [-0.42, 0.85];
  const late = still ? 0.8 : ease(much * 1.5 - 0.15), narrow = 0.15 * late, twitch = still || !eyes ? 0 : 0.22 * Math.abs(Math.sin(t * 34)) * bell((since - 0.8) / 0.16) + 0.12 * Math.abs(Math.sin(t * 41)) * bell((since - 0.25) / 0.08);
  const push = still ? 1 : 1 + (eyes ? 0.055 : 0.03) * since, tall = clamp(1.42 + (1 / wide - 1) * 1.2, 1.42, 2.5), hit = still ? 0 : Math.exp(-since * 17) * 0.02;
  const drop = mix(-0.86, -0.4, ease((t - 0.15) / 0.7)) + 0.4 * ease((t - 1.15) / 0.55) + 0.3 * ease((t - 1.85) / 0.5);
  return {
    x: (eyes && one ? -0.335 : eyes ? 0 : 0.005) + hit * Math.sin(since * 90), y: (eyes ? -0.185 : one ? -0.02 : 0.1) + hit * Math.cos(since * 77) + (still ? 0 : 0.0035 * Math.sin(t * 1.9)),
    height: Math.min(eyes ? (one ? 0.72 / wide : 0.82) : tall, 3.12 / wide, 2.52) / push, beam: [at * 2.1, -0.5, 0.78 + 0.3 * bell(at)], glow: 1.15 * much ** 0.7, moon: 1.6 - 0.8 * much,
    shut: [0.16, 0.23].map((s) => s + narrow * 0.35), low: [0.2 + twitch, 0.22 + twitch * 0.3].map((s) => s + narrow * 1.5), pupil: mix(0.5, 0.15, late), brow: 1 + 0.22 * late,
    look: still ? [0, 0.12] : [[0, 0.12], [0.05, 0.13], [-0.03, 0.1], [0.02, 0.14], [0, 0.11]][Math.floor(t / 0.47) % 5], drop: [0.022, drop, still ? 0 : 1],
  };
}

const load = (name) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => image.decode().then(() => ok(image), () => ok(image));
  image.onerror = no;
  image.src = new URL(`../face/${name}.webp`, import.meta.url).href;
});

/** `main` is what it's put over, and `isPaused` whether there's a panel over that. */
export function makeCloseUp(main, isPaused) {
  let canvas = null, draw = null, ready = false, t = -1, then = null, sharp = 1, slow = 0;
  function fit() {
    const dots = Math.min(2, devicePixelRatio || 1), [w, h] = [innerWidth * dots, innerHeight * dots], much = Math.min(1, Math.sqrt(MOST / (w * h))) * sharp;
    Object.assign(canvas, { width: Math.round(w * much), height: Math.round(h * much) });
  }
  function paint() {
    const s = faceAt(t, canvas.width / canvas.height, calm.matches);
    draw({ ...s, zoom: canvas.height / s.height, time: calm.matches ? 0 : Math.floor(t * 20) / 20, dots: 0 });
  }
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
    if (e.repeat || t < 0.35 || isPaused()) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  }
  function newCanvas() {
    canvas = document.createElement("canvas");
    canvas.id = "closeup";
    canvas.addEventListener("pointerdown", skip);
    // A phone takes back what it's drawn with when the page has been away for a while. Then it's made again before the next fight.
    canvas.addEventListener("webglcontextlost", () => {
      const open = t >= 0;
      quit();
      [canvas, ready] = [null, false];
      if (open) then();
    });
    fit();
  }
  /** Without what lights him, there's one picture of him in the light. */
  function plain(image) {
    const g = canvas.getContext("2d");
    return ({ x, y, height }) => {
      const k = canvas.height / height;
      g.drawImage(image, canvas.width / 2 - (x + 1.6) * k, canvas.height / 2 - (y + 1.3) * k, 3.2 * k, (image.height / image.width) * 3.2 * k);
    };
  }
  return {
    get isOpen() { return t >= 0; },
    quit,
    /** Two megabytes that only a fight needs, so they're only loaded for one. The first picture takes longest, so it's drawn before anybody sees it. */
    async prepare() {
      if (canvas) return;
      newCanvas();
      try {
        const [color, slopes, deep] = await Promise.all(["color", "slopes", "deep"].map(load));
        try { draw = makeFace(canvas, { color, slopes, deep }); } catch (error) { console.warn(error); newCanvas(); draw = null; }
        draw ??= plain(await load("still"));
        t = 0;
        paint();
        t = -1;
        ready = true;
      } catch { canvas = null; }
    },
    /** Answers whether it's there. It isn't when the pictures haven't come yet, and then the fight just goes on. */
    show(after) {
      if (!ready || t >= 0) return false;
      [t, then] = [0, after];
      fit();
      paint();
      main.append(canvas);
      addEventListener("keydown", skip, true);
      sounds.face();
      return true;
    },
    /** Moves it on, once for every picture. */
    move(dt) {
      if (t < 0) return;
      const was = t;
      t += dt;
      if (t >= END) return close();
      if (was < EYES && t >= EYES) sounds.face(true);
      // A slow phone gets fewer pixels of him, so he keeps moving.
      slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 6 && sharp > 0.45) [sharp, slow] = [sharp * 0.75, 0], fit();
      if (!calm.matches || (was < EYES && t >= EYES)) paint();
    },
    fit() {
      if (t < 0) return;
      fit();
      paint();
    },
  };
}
