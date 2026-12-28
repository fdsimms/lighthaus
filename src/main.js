// The page: what the player touches, what it says, and the clock that keeps it all going.
import { ICONS } from "./pictures.js";
import { MOST_LOST, moveTo, newGame, placeFor, startNight, startOver, step, TOOLS, useTool } from "./sea.js";
import { isQuiet, setQuiet, sounds, wakeSound } from "./sound.js";
import { makeView } from "./view.js";

const $ = (id) => document.getElementById(id);
const sea = $("sea"), view = makeView(sea), calm = matchMedia("(prefers-reduced-motion: reduce)");
const here = () => placeFor(innerWidth, innerHeight, devicePixelRatio || 1);
const game = newGame(here());
const many = (n, what) => `${n} ${what}${n === 1 ? "" : "s"}`;

let best = 0;
try { best = Number(localStorage.getItem("tiny-lighthouse-best")) || 0; } catch {}

// ===== Words =====
const TONIGHT = [
  "Hold on the water to shine the light. The boat sails toward it.",
  "Bubbles mean a sea monster is coming up. Steer the boats away from them.",
  "Pirates are out tonight. Shine the light on a rock, and they'll sail onto it.",
  "It's windy tonight, and the wind pushes the boats.",
  "It's foggy tonight. The light goes through it.",
];
const GIFTS = { oil: "a can of oil", rope: "a rope", key: "a key" };
const TOOL_WORDS = {
  oil: { name: "Oil", does: "Pour in the spare oil", did: "You poured in the spare can of oil." },
  rope: { name: "Rope", does: "Throw a rope to the closest boat, and pull it in", did: "You're pulling the closest boat in.", couldnt: "There's no boat to throw the rope to." },
  key: { name: "Key", does: "Wind the lamp, for a wider light for 10 seconds", did: "You wound the lamp. The light is wider for 10 seconds." },
};

let said = "";
function say(words) {
  if (words !== said) $("say").textContent = said = words;
}

function showPanel(title, lines, button) {
  $("ptitle").textContent = title;
  $("pwords").replaceChildren(...lines.map((line) => Object.assign(document.createElement("p"), { textContent: line })));
  $("go").textContent = button;
  $("panel").hidden = false;
  $("go").focus({ preventScroll: true });
  letGo();
  showTop();
}

function showTop() {
  $("top").hidden = $("low").hidden = game.mode === "title";
  $("night").textContent = `Night ${game.night}`;
  for (const tool of TOOLS) $(`use-${tool}`).disabled = !game.tools[tool] || game.mode !== "play";
}

let shown = -1;
function showOil() {
  const full = Math.round(game.oil);
  if (full === shown) return;
  shown = full;
  $("oilbar").style.width = `${full}%`;
  $("oil").classList.toggle("none", game.oil <= 0);
  $("oilword").textContent = game.oil > 0 ? "Oil" : "Out of oil";
}

/** What each thing that happened says, shows and sounds like. */
const tell = {
  dry: () => say("The oil ran out, so the light is small. A boat will bring more."),
  bubble: () => sounds.bubble(),
  surfaced({ x, y }) {
    sounds.roar();
    view.burst("splash", x, y);
  },
  docked() {
    view.cheer();
    if (game.mode !== "play") return;
    sounds.bell();
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    say("A boat is in. The sailors brought you some oil.");
  },
  wrecked({ by, x, y }) {
    sounds.crash();
    view.burst("wreck", x, y);
    const how = { rocks: "A boat hit the rocks.", monster: "A sea monster sank a boat.", pirates: "Pirates sank a boat." }[by], left = MOST_LOST - game.lost;
    say(left > 0 ? `${how} ${left} more and it's over.` : how);
  },
  piratesWrecked({ by, x, y }) {
    sounds.crash();
    sounds.cheer();
    view.burst("wreck", x, y);
    say(by === "monster" ? "A sea monster sank the pirates." : "You wrecked the pirates.");
  },
  morning({ brought, of, pirates, gift }) {
    const lines = [`You brought in ${brought} of ${many(of, "boat")}.`];
    if (pirates) lines.push(`${many(pirates, "pirate ship")} sank.`);
    if (gift) lines.push(`The sailors left you ${GIFTS[gift]}.`);
    if (game.lost) lines.push(`Lose ${many(MOST_LOST - game.lost, "more boat")} and it's over.`);
    showPanel(`Night ${game.night - 1} is over`, lines, `Start night ${game.night}`);
  },
  over() {
    const longest = game.night > best;
    if (longest) {
      best = game.night;
      try { localStorage.setItem("tiny-lighthouse-best", best); } catch {}
    }
    showPanel("You lost three boats", [
      `You kept the light until night ${game.night}, and brought in ${many(game.saved, "boat")}.`,
      longest ? "That's your longest yet." : `Your longest is night ${best}.`,
      "All the sailors swam ashore.",
    ], "Play again");
  },
};

// ===== Starting and stopping =====
function play() {
  $("panel").hidden = true;
  showTop();
  sea.focus({ preventScroll: true });
}

function go() {
  wakeSound();
  if (game.mode === "pause") {
    game.mode = "play";
    return play();
  }
  if (game.mode === "over") startOver(game);
  startNight(game);
  say(TONIGHT[game.night - 1] ?? "Guide the boats in.");
  play();
}

function pause() {
  if (game.mode !== "play") return;
  game.mode = "pause";
  showPanel("Paused", [`It's night ${game.night}, and you've brought in ${many(game.saved, "boat")}.`], "Keep going");
}

function use(tool) {
  if (game.mode !== "play" || !game.tools[tool]) return;
  const words = TOOL_WORDS[tool];
  if (!useTool(game, tool)) return say(words.couldnt);
  sounds[tool]();
  say(words.did);
  showTop();
}

// ===== Hands =====
let held = false;
const keys = new Set();
function letGo() {
  held = false;
  keys.clear();
}
const aimAt = (e) => {
  // A finger covers what's under it, so the light goes a little above.
  const above = e.pointerType === "touch" ? 34 : 0;
  game.aim.x = e.clientX / game.place.size;
  game.aim.y = (e.clientY - above) / game.place.size;
};
sea.addEventListener("pointerdown", (e) => {
  if (game.mode !== "play") return;
  e.preventDefault();
  held = true;
  aimAt(e);
  sea.focus({ preventScroll: true });
  try { sea.setPointerCapture(e.pointerId); } catch {}
});
sea.addEventListener("pointermove", (e) => {
  if (game.mode === "play" && (held || e.pointerType === "mouse")) aimAt(e);
});
for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) sea.addEventListener(end, () => (held = false));
sea.addEventListener("contextmenu", (e) => e.preventDefault());

const MOVES = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], " ": [0, 0] };
const named = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = named(e);
  if (key === "Escape" || key === "p") return game.mode === "pause" ? go() : pause();
  if (game.mode !== "play") return;
  if (TOOLS[key - 1]) return use(TOOLS[key - 1]);
  if (MOVES[key] && !(key === " " && e.target.tagName === "BUTTON")) {
    e.preventDefault();
    keys.add(key);
  }
});
addEventListener("keyup", (e) => keys.delete(named(e)));
addEventListener("blur", () => {
  letGo();
  pause();
});
document.addEventListener("visibilitychange", () => document.hidden && pause());

$("go").addEventListener("click", go);
$("pause").innerHTML = ICONS.pause;
$("pause").addEventListener("click", () => (game.mode === "pause" ? go() : pause()));
$("kit").innerHTML = TOOLS.map((tool) => `<button id="use-${tool}" aria-label="${TOOL_WORDS[tool].name}: ${TOOL_WORDS[tool].does}" title="${TOOL_WORDS[tool].does}"><span class="sq">${ICONS[tool]}</span>${TOOL_WORDS[tool].name}</button>`).join("");
for (const tool of TOOLS) $(`use-${tool}`).addEventListener("click", () => {
  use(tool);
  sea.focus({ preventScroll: true });
});
function showSound() {
  $("sound").innerHTML = isQuiet() ? ICONS.quiet : ICONS.sound;
  $("sound").setAttribute("aria-label", isQuiet() ? "Turn the sound on" : "Turn the sound off");
}
$("sound").addEventListener("click", () => {
  setQuiet(!isQuiet());
  showSound();
  sounds.ding();
});

// ===== The clock =====
let last = 0;
function frame(now) {
  // A slow frame moves the game on by less, instead of letting a boat jump over a rock.
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (game.mode !== "pause" && !(game.mode === "title" && calm.matches && game.clock > 1)) {
    if (game.mode === "play") for (const key of keys) {
      game.aim.x += MOVES[key][0] * 95 * dt;
      game.aim.y += MOVES[key][1] * 76 * dt;
    }
    game.shining = held || keys.size > 0;
    const happened = step(game, dt);
    view.move(game, dt);
    for (const one of happened) tell[one.what](one);
  }
  showOil();
  view.draw(game);
  requestAnimationFrame(frame);
}

function start(was) {
  view.fit(game.place);
  showSound();
  if (was?.night) {
    const { night, saved, lost, tools } = was;
    Object.assign(game, { night, saved, lost, tools, mode: "again" });
    showPanel(`Night ${night}`, [`You've brought in ${many(saved, "boat")} so far.`], `Start night ${night}`);
  } else if (best > 1) $("pwords").append(Object.assign(document.createElement("p"), { textContent: `Your longest is night ${best}.` }));
  addEventListener("resize", () => {
    moveTo(game, here());
    view.fit(game.place);
  });
  requestAnimationFrame(frame);
}

// Only on claude.ai, where the page reloads when a new version of it is put there: that keeps the night you're on.
const hot = window.claude?.hot;
hot?.snapshot?.(() => (game.mode === "title" || game.mode === "over" ? {} : { night: game.night, saved: game.saved, lost: game.lost, tools: game.tools }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
