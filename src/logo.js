// The game's name, drawn as big letters. The I is a lighthouse in the colors that the player's is painted in, and its light goes on and off slowly.
import { paper } from "./pictures.js";
import { paintOf } from "./paint.js";

const LETTERS = {
  L: ["##....", "##....", "##....", "##....", "##....", "##....", "##....", "######", "######"],
  G: [".####.", "######", "##....", "##....", "##.###", "##..##", "##..##", "######", ".####."],
  H: ["##..##", "##..##", "##..##", "######", "######", "##..##", "##..##", "##..##", "##..##"],
  T: ["######", "######", "..##..", "..##..", "..##..", "..##..", "..##..", "..##..", "..##.."],
  A: [".####.", "######", "##..##", "##..##", "######", "######", "##..##", "##..##", "##..##"],
  U: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "######", ".####."],
  S: [".#####", "######", "##....", "#####.", ".#####", "....##", "....##", "######", "#####."],
};
const SHINE = ["#fff9dc", "#fff1b8", "#ffe58c", "#ffdb68", "#ffd257", "#ffc648", "#f8b540", "#eda33c", "#dd8f38"], EDGE = "#24152e", SHADE = "#8f5a30";
// A bit taller than the letters, which start at LINE.
const WORD = "L|GHTHAUS", LINE = 13, HIGH = 25;
export const LOGO = { wide: 66, high: HIGH };
const PLACE = 11; // the middle of the lighthouse

/** Draws it onto a canvas of that size. `light` is from 0 to 1. */
export function drawLogo(canvas, paint, light) {
  if (canvas.width !== LOGO.wide) Object.assign(canvas, { width: LOGO.wide, height: LOGO.high });
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, LOGO.wide, LOGO.high);
  // Two beams, wider and thinner with every pixel.
  for (const way of [-1, 1]) for (let i = 4; i < (way < 0 ? PLACE + 1 : 34); i++) {
    g.globalAlpha = light * 0.62 * (1 - i / 36);
    g.fillStyle = i < 13 ? "#ffe9a0" : "#ffd257";
    const half = 1 + Math.floor(i / 7);
    g.fillRect(PLACE + way * i, 6 - half, 1, half * 2 + 1);
  }
  g.globalAlpha = 1;
  g.drawImage(lettersIn(paint), 0, 0);
  g.globalAlpha = 0.25 + light * 0.75;
  g.fillStyle = "#fffbe0";
  g.fillRect(PLACE - 1, 5, 3, 3);
  g.globalAlpha = 1;
}

const made = {};
function lettersIn(paint) {
  if (made[paint]) return made[paint];
  const p = paper(LOGO.wide, LOGO.high), dots = [];
  let x = 1;
  for (const one of WORD) {
    if (one === "|") { x += 8; continue; }
    LETTERS[one].forEach((row, y) => [...row].forEach((dot, i) => dot === "#" && dots.push([x + i, LINE + y, SHINE[y]])));
    x += 7;
  }
  const [light, middle, dark] = paintOf(paint, "night"), at = (dx, y, w, h, color) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dots.push([PLACE + dx + i, y + j, color]); };
  // From the top: the roof, the lamp's room, the walk around it, and the bands.
  at(0, 0, 1, 2, middle);
  at(-1, 2, 3, 1, light);
  at(-2, 3, 5, 1, middle);
  at(-2, 4, 5, 4, "#c98f4a");
  at(-2, 4, 1, 4, "#4d3d66");
  at(2, 4, 1, 4, "#4d3d66");
  at(-3, 8, 7, 1, "#8a78a8");
  for (let y = 9; y < LINE + 9; y++) {
    const red = Math.floor((y - 9) / 3) % 2 === 1, half = y < 16 ? 2 : 3;
    for (let dx = -half; dx <= half; dx++) at(dx, y, 1, 1, red ? (dx < 0 ? light : dx < 2 ? middle : dark) : dx < 0 ? "#fffaf0" : dx < 2 ? "#eee5d6" : "#b9aec4");
  }
  const has = new Set(dots.map(([a, b]) => `${a} ${b}`)), put = (color, a, b) => { p.fillStyle = color; p.fillRect(a, b, 1, 1); };
  for (const [a, b] of dots) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 2; dy++) put(EDGE, a + dx, b + dy);
  for (const [a, b] of dots) if (!has.has(`${a} ${b + 1}`)) put(SHADE, a, b + 1);
  for (const [a, b, color] of dots) put(color, a, b);
  return (made[paint] = p.canvas);
}
