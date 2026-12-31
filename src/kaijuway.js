// How close the kaiju is to the lighthouse, where it can be seen the whole time (the owner's point, 31 December 2026: "it's not clear when the kaiju is going to get to the lighthouse"):
// a line at the bottom that it comes along, with the lighthouse at the end of it, and red arrows on the water once it goes straight there. kaiju.js decides where it is.
import { goalOf, isComing, isFighting, isStraight, wayLeft } from "./kaiju.js";
import { icon } from "./pictures.js";
import { calm } from "./settings.js";

const HEAD = icon([
  "c.......c",
  "cc.ppp.cc",
  ".cpppppc.",
  ".ptttttp.",
  "ptyytyytp",
  "ptkytykst",
  ".tttttts.",
  ".twkwkws.",
  "..kwkwk..",
  "..tttss..",
], { c: "#e8dcc0", p: "#8a6cc0", t: "#5f98a8", s: "#3c6a80", y: "#ffd257", k: "#1c1436", w: "#fff6e0" });
const HOME = icon([
  "....r....",
  "...rrr...",
  "..rrrrr..",
  "..kyyyk..",
  ".WWWWWWW.",
  "...WWV...",
  "...rrd...",
  "...WWV...",
  "..WWWVV..",
  "..rrrdd..",
  "..WWWVV..",
], { r: "#e0604f", d: "#a8404a", W: "#f6efdc", V: "#bfb6c8", y: "#ffe9a0", k: "#4a3a52" });
/** What it says next to the line. */
export function wayWord(game) {
  if (isStraight(game)) return "Coming straight in!";
  const left = wayLeft(game);
  return left < 0.32 ? "Almost here" : left < 0.6 ? "Halfway here" : "Far away";
}
/** The line itself, in `low`, where the oil is. Answers with what brings it up to date. */
export function makeWay(low) {
  const way = document.createElement("div");
  way.className = "way", way.hidden = true;
  way.innerHTML = `<span></span><i><b></b><u class="it">${HEAD}</u><u class="home">${HOME}</u></i>`;
  low.querySelector("#oil").after(way);
  const [word, gone, it] = ["span", "b", ".it"].map((one) => way.querySelector(one));
  let shown = "";
  return function show(game) {
    const on = isFighting(game) && !isComing(game), far = on ? Math.round((1 - wayLeft(game)) * 200) / 2 : 0, now = `${on} ${far} ${isStraight(game)}`;
    if (now === shown) return;
    shown = now;
    way.hidden = !on;
    if (!on) return;
    way.classList.toggle("near", wayLeft(game) < 0.32), way.classList.toggle("straight", isStraight(game));
    word.textContent = wayWord(game);
    gone.style.width = it.style.left = `${far}%`;
  };
}

/** Arrows on the water, from it to the lighthouse, once it goes straight there. */
export function drawWay(p, game) {
  if (!isStraight(game)) return;
  const { kaiju: k, clock } = game, goal = goalOf(game), far = Math.hypot(goal.x - k.x, goal.y - k.y), a = Math.atan2(goal.y - k.y, goal.x - k.x), gap = 9, runs = calm.matches ? 0 : (clock * 14) % gap;
  p.save();
  p.translate(Math.round(k.x), Math.round(k.y));
  for (let d = 12 + runs; d < far + 8; d += gap) {
    const x = Math.cos(a) * d, y = Math.sin(a) * d, [c, s] = [Math.cos(a), Math.sin(a)];
    for (const [color, drop] of [["#24152e", 1], ["#ff4a38", 0]]) {
      p.fillStyle = color;
      for (let i = 0; i < 5; i++) for (const side of i ? [-1, 1] : [0]) p.fillRect(Math.round(x - c * i - s * i * side), Math.round(y - s * i + c * i * side) + drop, 2, 2);
    }
  }
  p.restore();
}
