// Draws the whale that eats squid (cachalot.js says what she does): a big square head with an eye that's far too small for it, old scars, her breath, and her tail when she leaves.
// In the dark her breath is what she's found by, since she has no lamp, and the moon on her back.
import { BITES, DIVES, HEAD, headOf, SURFACES } from "./cachalot.js";
import { fine } from "./fine.js";
import { sizeOf } from "./pictures.js";
import { calm } from "./settings.js";
import { edged, squidPicture } from "./squidart.js";

const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t, from, to) => { const u = clamp((t - from) / (to - from)); return u * u * (3 - 2 * u); };

/** Her edge that the light is on, her skin, the side in the shade, her scars, her eye, her lips, the inside of her mouth and her teeth. */
const LOOKS = {
  dark: { e: "#a9b8ec", k: "#454c80", d: "#2c3163", s: "#7c88c4", y: "#ffffff", b: "#0d0b22", w: "#c3c9ea", p: "#8f5a86", t: "#eef0ff" },
  lit: { e: "#fff3d6", k: "#8a8ea6", d: "#5c5f7d", s: "#c9cad6", y: "#ffffff", b: "#181428", w: "#f1e6d4", p: "#e8909a", t: "#fffaf0" },
};
/** To the right, close by and far out. `swims` is how she lies there too, and with `eats` her long thin jaw is open. */
const ROWS = {
  near: {
    swims: [
      "....................eeeeeeeeeeee..",
      "..................eekkkkkkkkkkkke.",
      ".................ekkkkkkskkkskkkke",
      ".........e.....eekkkkskkkskkkkkkkk",
      "......eeekee.eekkkkkkkskkkskkkkkkk",
      "....eekkkkkkekkkkkkkkkkkkkkkkkkkkk",
      "..eekkkkkkkkkkkkkkkkkkkkkkkkskkkkk",
      ".ekkkdkkdkkkkkkkkybkkkkkkkkkkskkk.",
      "ekkdkkdkkdkkkdkkkkkwwwwwwwwwwwk...",
      ".ddddddddddddddddddddddddddddd....",
    ],
    eats: [
      ".....................eeeeeeeeeee..",
      "...................eekkkkkkkkkkke.",
      "..................ekkkkkskkkskkkke",
      "...............eeekkkskkkskkkkkkkk",
      ".........e....ekkkkkkkskkkskkkkkkk",
      "......eeekee.ekkkkkkkkkkkkkkkkkkkk",
      "....eekkkkkkekkkkybkkkwwwwwwwwwwk.",
      "..eekkkkkkkkkkkkkkkkkpppppppppp...",
      ".ekkkdkkdkkkkkkkkkkkpptptptptp....",
      "ekkdkkdkkdkkkdkkkkkkwtwtwtwtw.....",
      ".dddddddddddddddddddddwwwwwww.....",
    ],
  },
  far: {
    swims: [
      "..............eeeeeee..",
      ".............ekkkkskke.",
      "......e....eekkskkkskke",
      "....eekeeeekkkkkskkkkkk",
      "..eekkkkkkkkbkkkkkkkkk.",
      ".ekkdkkdkkkkkkwwwwwwk..",
      "..dddddddddddddddddd...",
    ],
    eats: [
      "...............eeeeeee.",
      "..............ekkkkskke",
      "......e.....eekkskkkskk",
      "....eekeeeekkkkkkkkkkkk",
      "..eekkkkkkkkbkwwwwwwwk.",
      ".ekkdkkdkkkkkkpptptp...",
      "..ddddddddddddwtwtww...",
    ],
  },
};
/** Her back when her head has gone down already, and then her tail, straight up. */
const BACK = { near: [
  "........eeeeeeee........",
  ".....eeekkkkkkkkeee.....",
  "...eekkkkkekkkkkkkkee...",
  ".eekkkkkkkkkkekkkkkkkee.",
  "ekkkdkkkkdkkkkdkkkkkkkke",
  ".dddddddddddddddddddddd.",
], far: [
  "......eeeee.....",
  "...eeekkkkkeee..",
  ".eekkkkekkkkkke.",
  "ekkdkkkdkkkdkkke",
] };
const TAIL = { near: [
  "eee.............eee",
  "ekkeee.......eeekke",
  ".ekkkkee...eekkkke.",
  "..eekkkkeeekkkkee..",
  "....ekkkkkkkkke....",
  "......ekkkkke......",
  ".......ekkke.......",
  ".......ekkke.......",
  ".......ekkde.......",
  "......ekkkdde......",
  "......ekkkdde......",
  ".....ekkkkkdde.....",
], far: [
  "ee.......ee",
  "ekee...eeke",
  ".ekkeeekke.",
  "...ekkke...",
  "....ekd....",
  "....ekd....",
  "...ekkkd...",
] };
const FOAM = { lit: ["#ffffff", "#dff1ff"], dark: ["#dfe8ff", "#8fa6dc"] };

const kept = new Map();
function pictureOf(what, rows, isLit) {
  const key = `${what}${isLit}`;
  if (!kept.has(key)) kept.set(key, edged(LOOKS[isLit ? "lit" : "dark"], rows));
  return kept.get(key);
}

/** How often she breathes, and how long it can be seen, in seconds. She does it as soon as she's up. */
const BREATHES = 4.4, BREATH = 1.5;
/** A sperm whale's goes up at a slant, forward, and that's how somebody can tell that it's one. */
function drawBreath(p, x, y, side, age, isLit, big) {
  if (age > BREATH) return;
  const t = calm.matches ? 0.5 : age / BREATH;
  p.fillStyle = isLit ? "#ffffff" : "#d3deff";
  for (let i = 0; i < 44; i++) {
    // Each drop has its own way: together they're a jet that opens into a bush, and then drifts off.
    const own = ((i * 37) % 43) / 43, wide = ((i * 17) % 44) / 44 - 0.5, up = Math.min(1, t * 3.2) * own, late = Math.max(0, t - 0.35);
    p.globalAlpha = clamp(1.25 - t * 1.25) * (0.55 + own * 0.45);
    const size = i % 3 ? 1 : 2;
    p.fillRect(Math.round(x + side * (up * 7 * big + late * 5) + wide * (1.5 + up * up * 15) * big), Math.round(y - up * 15 * big + late * late * 9), size, size);
  }
  p.globalAlpha = 1;
}

export function drawCachalot(p, game, isLit) {
  const { cachalot: whale, clock, dawn, place } = game, { t, gone, under, speed, last, took } = whale, side = whale.left ? -1 : 1, size = sizeOf(place, whale.y) === "near" ? "near" : "far", x = fine(whale.x), y = fine(whale.y), foam = FOAM[isLit ? "lit" : "dark"];
  // The night is over for her too when it gets light.
  const there = 1 - ease(dawn, 0, 0.5), big = size === "near" ? 1 : 0.7;
  if (there <= 0) return;
  p.save();
  p.globalAlpha = there;
  // What's drawn to the right, or turned around. `foot` is where the water is on it, and only what's above that is drawn.
  const put = (picture, at, foot, shows) => {
    const rows = Math.max(0, Math.min(picture.height, Math.round(shows)));
    if (!rows) return;
    p.save();
    p.translate(x, y);
    p.scale(side, 1);
    p.drawImage(picture, 0, 0, picture.width, rows, Math.round(at - picture.width / 2), foot - rows, picture.width, rows);
    p.restore();
  };
  /** Foam along the water, in pieces that come and go. */
  const froth = (from, to, down, color, much = 0.62) => { for (let i = from; i < to; i++) if (Math.sin(i * 2.3 + down * 5) + Math.sin(i * 0.9 - (calm.matches ? 0 : clock * 2.2) + down) < (much - 0.5) * 4) line(i, i + 1, down, color); };
  const line = (from, to, down, color) => { p.fillStyle = color; p.fillRect(Math.round(x + Math.min(from * side, to * side)), Math.round(y + down), Math.abs(to - from), 1); };

  if (gone) {
    // Her head goes first, her back rolls over after it, and then her tail comes up, stands there for a moment and slides under.
    const part = gone / DIVES, back = pictureOf(`back${size}`, BACK[size], isLit), tail = pictureOf(`tail${size}`, TAIL[size], isLit), up = ease(part, 0.22, 0.45) * (1 - ease(part, 0.72, 1));
    put(back, (part * 8 - 1) * big, 3, back.height * (ease(part, 0, 0.12) - ease(part, 0.2, 0.5)));
    put(tail, -2 * big, 3, tail.height * up);
    if (up > 0) {
      froth(Math.round(-9 * big), Math.round(6 * big), 3, foam[0], 0.8), froth(Math.round(-7 * big), Math.round(4 * big), 5, foam[1], 0.5);
      // It drips.
      if (!calm.matches) for (let i = 0; i < 7; i++) {
        const fall = (clock * 1.7 + i * 0.29) % 1, from = tail.height * up - 3;
        p.fillStyle = foam[i % 2];
        if (fall * from < from - 2) p.fillRect(Math.round(x + (-2 * big + (i - 3) * 2.6 * big) * side), Math.round(y + 3 - from + fall * from), 1, 2);
      }
    }
    return void p.restore();
  }

  // Nothing but her breath and a dark place in the water, until she's all the way up. With a boat over her she's under it.
  const out = ease(t, 0.7, SURFACES) * (1 - under), ago = clock - last, bites = ago < BITES * 0.62;
  if (out < 0.6) {
    p.globalAlpha = there * 0.5 * ease(t, 0, 0.8) * (1 - out);
    for (const [down, half] of [[-3, 7], [-2, 12], [-1, 15], [0, 16], [1, 14], [2, 9]]) line(-half * big, half * big, down, isLit ? "#1b3c66" : "#070d2c");
    p.globalAlpha = there;
  }
  const which = bites ? "eats" : "swims", picture = pictureOf(`${which}${size}`, ROWS[size][which], isLit), h = picture.height, bob = calm.matches ? 0 : Math.sin(clock * 1.3 + 1) * 0.6 + (speed > 2 ? Math.sin(clock * 5) * 0.4 : 0);
  put(picture, 0, 4, h * out + (out > 0.95 ? bob - 0.4 : 0));
  if (out > 0.3) {
    // The water around her, and behind her when she swims.
    const long = picture.width / 2;
    froth(-long + 1, long - 3, 3, foam[1], 0.75), froth(-long + 4, long - 7, 4, foam[1], 0.45);
    if (speed > 3) {
      line(long - 5, long + 2, 2, foam[0]);
      for (let i = 0; i < 4; i++) {
        p.globalAlpha = there * (0.8 - i * 0.18) * Math.min(1, speed / 12);
        const from = -long - 2 - i * 4 - (calm.matches ? 0 : Math.floor((clock * 8) % 3));
        line(from - 3, from, 3 + i, foam[1]), line(from - 3, from, 2 - i, foam[1]);
      }
      p.globalAlpha = there;
    }
  }
  // The last one goes down in one piece, and the water splashes up.
  if (took && ago < BITES * 0.5) {
    const head = headOf(whale), part = clamp(ago / (BITES * 0.36)), red = squidPicture("bright", took.a, "far");
    if (part < 1) p.drawImage(red, Math.round(took.x + (head.x + side * 2 - took.x) * part - red.width / 2), Math.round(took.y + (head.y - 1 - took.y) * part - red.height / 2));
    if (!calm.matches) for (let i = 0; i < 8; i++) {
      p.fillStyle = foam[i % 2];
      p.fillRect(Math.round(head.x + side * 3 + (i - 3.5) * (1.4 + ago * 9)), Math.round(head.y + 3 - Math.sin(Math.min(1, ago * 4.6) * Math.PI) * (3 + ((i * 5) % 7))), 1, 1);
    }
  }
  if (under < 0.3 && !whale.hunts) drawBreath(p, x + side * (HEAD + 2) * big, y + 4 - h * Math.max(0.2, out), side, t % BREATHES, isLit, big);
  p.restore();
}
