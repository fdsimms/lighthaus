// The card in an intro is a poster: a slanted edge, rays, and a name that leans into it (the owner's choice, 31 December 2026: "i like the poster look specifically for the intros, but boards for
// everything else"). The name that stays over them afterwards (nametag.js) is a piece of the same poster. It's all drawn here, in pixels as big as the ones on the boards.

/** What everybody's poster is printed in: the color, what's darker in its rays, and the sides of the letters. By name, because that's what a card and a name tag have. */
export const INKS = {
  Boat: ["#227a84", "#155768", "#0f4a56"],
  "Fishing boat": ["#2b6cae", "#1d4b84", "#173a6a"],
  "Sea monster": ["#357a3e", "#215a35", "#17442a"],
  Pirates: ["#c33a35", "#9b2730", "#8e1c2c"],
  Sirens: ["#7f46b4", "#5d3092", "#46227a"],
  Cook: ["#b3541c", "#8c3a1a", "#742c14"],
  Carpenter: ["#8a6420", "#694818", "#553712"],
  "Retired pirate": ["#9c3b5c", "#762748", "#5f1c3a"],
  Balloonist: ["#c04a2c", "#963226", "#7c2420"],
  Singer: ["#b7317a", "#8d2263", "#74184f"],
  "Upgrade boat": ["#2f7d53", "#1f5c44", "#154736"],
  "Your ship home": ["#2f66c0", "#214a96", "#19387a"],
  "Dynamite boat": ["#b8401f", "#8f2a1c", "#761e18"],
  "Rescue boat": ["#1f7f74", "#155c5a", "#0f4848"],
  "Decoy boat": ["#8a5a1c", "#6a4016", "#553010"],
  Lightship: ["#b63a4a", "#8c2840", "#741c34"],
  Squid: ["#7d2a48", "#5c1c38", "#46142b"],
  // The color of her eye.
  Whale: ["#a35f00", "#7e4500", "#653400"],
  // The grass over their cliff.
  Puffins: ["#5f7a1e", "#47601a", "#384d16"],
  Battleship: ["#4a5f86", "#344568", "#263454"],
};
const PLAIN = ["#3b3a86", "#292668", "#1e1b50"], inksOf = (name) => INKS[name] ?? PLAIN;

/** How many of the page's pixels one of these is wide, how far the letters lean, and what's around everything. */
const DOT = 2, LEANS = 0.22, INK = "#120e30", CREAM = "#fff6d8", PAPER = "#f8efcf";
/** How far the edge drops from the right to the left on a tall window, and how far it goes to the left on a wide one, of the window. */
const DROPS = 0.1, SLANTS = 0.13;

const sheet = (width, height) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(width)), height: Math.max(1, Math.ceil(height)) });
const show = (canvas) => (Object.assign(canvas.style, { width: `${canvas.width * DOT}px`, height: `${canvas.height * DOT}px` }), canvas.setAttribute("aria-hidden", "true"), canvas);

/** Where there's ink in a few words, as rows of true and false. `size` is how many dots one of the font's own pixels is. Small ones have a dot more between them. */
function letters(words, size) {
  const probe = sheet(1, 1).getContext("2d"), font = `${size * 15}px 'Jersey 15'`;
  probe.font = font;
  const each = [...words].map((letter) => Math.round(probe.measureText(letter).width) + (size > 1 ? 0 : 1)), wide = each.reduce((sum, one) => sum + one, 2), tall = size * 15, canvas = sheet(wide, tall), g = canvas.getContext("2d");
  g.font = font;
  [...words].reduce((x, letter, i) => (g.fillText(letter, x, size * 11), x + each[i]), 0);
  const { data } = g.getImageData(0, 0, wide, tall), rows = Array.from({ length: tall }, (_, y) => Array.from({ length: wide }, (_, x) => data[(y * wide + x) * 4 + 3] > 127)), inked = rows.map((row) => row.includes(true));
  return rows.slice(inked.indexOf(true), inked.lastIndexOf(true) + 1);
}
/** The same, going up to the right by `rise`, and leaning that way too unless they're so small that it would take them apart. Answers `[x, y]` for every dot. */
function leaning(words, size, rise) {
  const rows = letters(words, size), leans = size > 1 ? LEANS : 0, tall = rows.length, wide = rows[0].length + Math.ceil(tall * leans), dots = [];
  rows.forEach((row, y) => row.forEach((on, x) => {
    const at = x + Math.round((tall - 1 - y) * leans);
    if (on) dots.push([at, y + Math.round(rise * (1 - at / wide))]);
  }));
  return { dots, wide, tall: tall + rise };
}
/** Around every letter, `far` dots wide with its corners off. */
const around = (dots, far) => {
  const all = new Map();
  for (const [x, y] of dots) for (let dy = -far; dy <= far; dy++) for (let dx = -far; dx <= far; dx++) if (Math.abs(dx) + Math.abs(dy) < far * 2) all.set((y + dy) * 4096 + x + dx, [x + dx, y + dy]);
  return [...all.values()];
};

/** Big letters with a side to them, as thick as they're `deep`, and a dark line around it all. Some lines are too long for one, so it's every line on its own row. */
function loud(lines, size, side, { rise = 0, deep = 5, edge = 3, ink = CREAM } = {}) {
  const each = lines.map((words) => leaning(words, size, rise)), step = size * 9 + deep + edge + 1, wide = Math.max(...each.map((one) => one.wide)), canvas = sheet(wide + edge * 2, each.at(-1).tall + step * (lines.length - 1) + edge * 2 + deep), g = canvas.getContext("2d");
  const print = (dots, color, x, y) => { g.fillStyle = color; for (const [dx, dy] of dots) g.fillRect(x + dx, y + dy, 1, 1); };
  const at = each.map((one, i) => [edge + (lines.length > 1 && i ? 0 : Math.round((lines.length - 1) * size)), edge + i * step + (each.at(-1).tall - one.tall)]);
  each.forEach(({ dots }, i) => { const wider = around(dots, edge); for (let k = deep; k >= 0; k--) print(wider, INK, at[i][0], at[i][1] + k); });
  each.forEach(({ dots }, i) => { const wider = around(dots, 1); for (let k = deep; k > 0; k--) print(wider, side, at[i][0], at[i][1] + k); });
  each.forEach(({ dots }, i) => {
    print(dots, ink, ...at[i]);
    // Where the light gets it.
    const has = new Set(dots.map(([x, y]) => y * 4096 + x));
    print(dots.filter(([x, y]) => !has.has((y - 1) * 4096 + x)), "#ffffff", ...at[i]);
  });
  return canvas;
}

/** A name in as many lines as it needs to be big, and as big as fits. */
function inLines(name, room, most) {
  const words = name.toUpperCase().split(" "), ways = [[words.join(" ")]];
  for (let i = words.length - 1; i > 0; i--) ways.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  const fits = (lines) => { for (let size = lines.length > 1 ? Math.max(2, Math.min(most - 1, 3)) : most; size > 1; size--) if (Math.max(...lines.map((line) => letters(line, size)[0].length + size * 11 * LEANS + 8)) <= room) return size; return 1; };
  return ways.map((lines) => ({ lines, size: fits(lines) })).reduce((best, one) => (one.size > best.size ? one : best));
}

/** The poster under the words: a stripe along its edge, and rays from its corner. `edge(x, y)` is how far inside of it a dot is. */
function paper(wide, tall, [color, dark], edge, [cx, cy]) {
  const canvas = sheet(wide, tall), g = canvas.getContext("2d"), image = g.createImageData(canvas.width, canvas.height), rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), [c, d, i, p] = [color, dark, INK, PAPER].map(rgb);
  for (let y = 0, at = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++, at += 4) {
    const far = edge(x, y);
    if (far < 0) continue;
    image.data.set([...(far < 3 ? i : far < 8 ? p : far < 10 ? i : Math.floor((Math.atan2(y - cy, x - cx) + 9) * 7) % 2 ? d : c), 255], at);
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

/** A card with a name, and what it says. `room()` is where the picture next to it ends: at `left` on a wide window, and at `top` on a tall one, and it goes on `under` the edge. */
export function makePoster(name, says) {
  const el = Object.assign(document.createElement("div"), { className: "meets", innerHTML: `<h2><span></span></h2><div class="says">${says.map(() => "<p></p>").join("")}</div><button><span></span></button>` }), title = el.querySelector("h2"), button = el.querySelector("button");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", name);
  title.firstChild.textContent = name;
  button.firstChild.textContent = "Go on";
  el.querySelectorAll("p").forEach((p, i) => (p.textContent = says[i]));
  let edge = null;
  return {
    el, button,
    room: () => edge,
    fit() {
      el.querySelectorAll("canvas").forEach((canvas) => canvas.remove());
      const inks = inksOf(name), wide = innerWidth >= innerHeight, { width } = el.getBoundingClientRect(), slant = Math.round(innerHeight * SLANTS / DOT), style = getComputedStyle(el), side = parseFloat(style.paddingRight);
      el.style.setProperty("--slant", `${slant * DOT}px`);
      const { lines, size } = inLines(name, (width - side - (wide ? -20 : parseFloat(style.paddingLeft))) / DOT, Math.max(2, wide ? Math.min(5, Math.floor(innerHeight / 170)) : Math.min(4, Math.floor(innerHeight / 180))));
      const big = loud(lines, size, inks[2], { rise: wide ? 0 : Math.round(width * 0.035 / DOT), deep: size + 2 });
      title.append(show(big));
      const label = loud(["Go on"], 2, "#ffd257", { deep: 0, edge: 0, ink: INK });
      button.append(show(label));
      const box = el.getBoundingClientRect(), W = box.width / DOT, H = box.height / DOT, drop = Math.round(W * DROPS), from = (title.offsetTop + big.height * DOT) / DOT - drop - 6;
      const back = show(wide ? paper(W, H, inks, (x, y) => x - Math.round(slant * (1 - y / H)), [W * 0.4, H + 90]) : paper(W, H, inks, (x, y) => y - Math.round(from + drop * (1 - x / W)), [W * 0.15, H + 60]));
      back.className = "back";
      el.prepend(back);
      const top = from + drop / 2 - (lines.length - 0.6) * size * 9;
      edge = wide ? { left: box.left + (slant * DOT) / 2, under: slant * DOT } : { top: box.top + top * DOT, under: (from + drop + 4 - top) * DOT };
    },
  };
}

/** A name on a piece of the same poster, for over somebody's head. It's small, so its letters are plain. */
export function makeLabel(name) {
  const [color, , side] = inksOf(name), { dots, wide, tall } = leaning(name.toUpperCase(), 1, 0), W = wide + 24, H = tall + 11, canvas = sheet(W, H), g = canvas.getContext("2d"), flat = W - Math.ceil(H * LEANS);
  for (let y = 0; y < H; y++) for (const [paint, by] of [[INK, 0], [PAPER, 1], [color, 2]]) if (y >= by && y < H - by) g.fillStyle = by === 2 && y === H - 3 ? side : paint, g.fillRect(Math.round((H - 1 - y) * LEANS) + by, y, flat - by * 2, 1);
  for (const [ink, by] of [[side, 1], ["#ffffff", 0]]) for (const [x, y] of dots) g.fillStyle = ink, g.fillRect(12 + x, 5 + y + by, 1, 1);
  return show(canvas);
}
