// The page: what the player touches, what it says, and the clock that keeps it all going.
import { ICONS } from "./pictures.js";
import { atDock, isAt, walk, walkTo } from "./island.js";
import { placeFor } from "./place.js";
import { DUSK, MOST_LOST, moveTo, newGame, startNight, startOver, step, TOOLS, useTool } from "./sea.js";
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
  "A fishing boat is out tonight. Lead it to the jumping fish first, then to the dock.",
  "It's windy tonight, and the wind pushes the boats.",
  "There are sirens tonight. Boats won't follow the light while they sing, so hold it on them.",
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

/** Between nights, when the keeper can walk about. */
const isAshore = () => game.mode === "ashore" || game.mode === "over";

/** What it says at the top between nights, one line for each fact. */
function tellAshore(title, lines) {
  letGo();
  showTop();
  $("night").textContent = title;
  say(lines.join("\n"));
}

function showTop() {
  const ashore = isAshore();
  $("low").hidden = ashore || game.dusk > 0;
  $("pause").hidden = ashore;
  $("top").classList.toggle("ashore", ashore);
  $("top").classList.toggle("light", ashore || game.dusk > 0);
  if (!ashore) $("night").textContent = `Night ${game.night}`;
  for (const tool of TOOLS) $(`use-${tool}`).disabled = !game.tools[tool] || game.mode !== "play";
}

/** The button that starts the night, over the dock while the keeper is on it. */
function showStart() {
  const there = isAshore() && isAt(game) === "dock", { dock, size } = game.place, button = $("start");
  const words = game.mode === "over" ? "Play again" : `Start night ${game.night}`;
  if (button.hidden === !there && button.textContent === words) return;
  button.hidden = !there;
  button.textContent = words;
  const half = button.offsetWidth / 2 + 12, x = Math.max(half, Math.min(innerWidth - half, ((dock.x + dock.to) / 2) * size));
  Object.assign(button.style, { left: `${x}px`, top: `${(dock.y + 12) * size}px` });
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
  dark: showTop,
  dry: () => say("The oil ran out, so the light is small. A boat will bring more."),
  bubble: () => sounds.bubble(),
  surfaced({ x, y }) {
    sounds.roar();
    view.burst("splash", x, y);
  },
  docked({ net, crews }) {
    view.cheer();
    sounds.bell();
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    showTop();
    if (crews) return say(`A boat is in, with the sailors it picked up. ${crews > 1 ? `${crews} lost boats don't count` : "Their boat doesn't count as lost"}.`);
    say(net ? "The fishing boat is in. Its fish are worth extra oil." : "A boat is in. The sailors brought you some oil.");
  },
  netsDown() {
    sounds.rope();
    say("The nets are down. Shine the light on the boat again to bring it in early.");
  },
  netsUp({ full }) {
    sounds.ding();
    say(full ? "The nets are full. Lead the fishing boat in." : "The nets are up. Lead the fishing boat in.");
  },
  aboard() {
    sounds.ding();
    say("The sailors are on the boat. Lead it in, and the one they lost won't count.");
  },
  singing: () => say("Sirens are singing, and the boats only listen to them. Hold the light on them."),
  note: () => sounds.note(),
  sirensGone({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say("The sirens swam away. The boats follow the light again.");
  },
  wrecked({ by, x, y, adrift }) {
    sounds.crash();
    view.burst(by === "monster" ? "splash" : "wreck", x, y);
    const how = { rocks: "A boat hit the rocks.", monster: "A sea monster sank a boat.", pirates: "Pirates sank a boat.", sirens: "The sirens drew a boat onto the rocks." }[by], left = MOST_LOST - game.lost;
    say(left > 0 ? `${how} ${left} more and it's over.${adrift ? " Lead another boat to the sailors." : ""}` : how);
  },
  piratesWrecked({ by, x, y }) {
    sounds.crash();
    sounds.cheer();
    view.burst(by === "monster" ? "splash" : "wreck", x, y);
    say(by === "monster" ? "A sea monster sank the pirates." : "You wrecked the pirates.");
  },
  morning({ brought, of, pirates, gift }) {
    const lines = [`You brought in ${brought} of ${many(of, "boat")}.`];
    if (pirates) lines.push(`${many(pirates, "pirate ship")} sank.`);
    if (gift) lines.push(`The sailors left you ${GIFTS[gift]}.`);
    if (game.lost) lines.push(`Lose ${many(MOST_LOST - game.lost, "more boat")} and it's over.`);
    tellAshore(`Night ${game.night - 1} is over`, lines);
  },
  over() {
    const longest = game.night > best;
    if (longest) {
      best = game.night;
      try { localStorage.setItem("tiny-lighthouse-best", best); } catch {}
    }
    tellAshore("You lost three boats", [
      `You got to night ${game.night}${longest ? ", your longest yet" : ""}.`,
      ...(longest ? [] : [`Your longest is night ${best}.`]),
      `You brought in ${many(game.saved, "boat")}.`,
      "All the sailors swam ashore.",
    ]);
  },
};

// ===== Starting and stopping =====
function begin() {
  if (!isAshore() || isAt(game) !== "dock") return;
  wakeSound();
  letGo();
  if (game.mode === "over") startOver(game);
  $("top").classList.remove("title");
  startNight(game, calm.matches ? 0 : DUSK);
  say(TONIGHT[game.night - 1] ?? "Guide the boats in.");
  showTop();
  sea.focus({ preventScroll: true });
}

function pause() {
  if (game.mode !== "play") return;
  game.mode = "pause";
  letGo();
  $("pwords").textContent = `It's night ${game.night}, and you've brought in ${many(game.saved, "boat")}.`;
  $("panel").hidden = false;
  $("go").focus({ preventScroll: true });
}

function goOn() {
  if (game.mode !== "pause") return;
  game.mode = "play";
  $("panel").hidden = true;
  sea.focus({ preventScroll: true });
}

function use(tool) {
  if (game.mode !== "play" || game.dusk || !game.tools[tool]) return;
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
  if (game.mode === "pause") return;
  e.preventDefault();
  wakeSound();
  held = true;
  if (isAshore()) walkTo(game, e.clientX / game.place.size, e.clientY / game.place.size);
  else aimAt(e);
  sea.focus({ preventScroll: true });
  try { sea.setPointerCapture(e.pointerId); } catch {}
});
sea.addEventListener("pointermove", (e) => {
  if (game.mode === "play" && (held || e.pointerType === "mouse")) aimAt(e);
  if (isAshore() && held) walkTo(game, e.clientX / game.place.size, e.clientY / game.place.size);
});
for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) sea.addEventListener(end, () => (held = false));
sea.addEventListener("contextmenu", (e) => e.preventDefault());

const MOVES = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], " ": [0, 0] };
const named = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = named(e);
  if (key === "Escape" || key === "p") return game.mode === "pause" ? goOn() : pause();
  if (game.mode === "pause") return;
  if (isAshore() && (key === " " || key === "Enter") && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    if (!e.repeat) begin();
    return;
  }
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

$("go").addEventListener("click", goOn);
$("start").addEventListener("click", begin);
$("pause").innerHTML = ICONS.pause;
$("pause").addEventListener("click", () => (game.mode === "pause" ? goOn() : pause()));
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
  if (game.mode !== "pause") {
    // On the path, up and right are both up from the dock.
    const way = isAshore() ? Math.sign([...keys].reduce((sum, key) => sum + MOVES[key][0] - MOVES[key][1], 0)) : 0;
    walk(game, dt, way);
    if (game.mode === "play") for (const key of keys) {
      game.aim.x += MOVES[key][0] * 95 * dt;
      game.aim.y += MOVES[key][1] * 76 * dt;
    }
    game.shining = game.mode === "play" && (held || keys.size > 0);
    // The sea stands still between nights for anyone who has asked for less that moves.
    const happened = isAshore() && calm.matches ? [] : step(game, dt);
    view.move(game, dt);
    for (const one of happened) tell[one.what](one);
  }
  showOil();
  showStart();
  view.draw(game);
  requestAnimationFrame(frame);
}

function start(was) {
  view.fit(game.place);
  showSound();
  if (was?.night) {
    const { night, saved, lost, tools } = was;
    Object.assign(game, { night, saved, lost, tools });
    game.keeper.far = game.keeper.to = atDock(game.place);
    tellAshore(`Night ${night}`, [`You've brought in ${many(saved, "boat")} so far.`]);
  } else {
    const touch = matchMedia("(hover: none)").matches;
    tellAshore("Tiny Lighthouse", ["Walk down to the dock to start the night.", touch ? "Tap where you want to go." : "Click where you want to go, or use the arrow keys.", ...(best > 1 ? [`Your longest is night ${best}.`] : [])]);
    $("top").classList.add("title");
  }
  addEventListener("resize", () => {
    moveTo(game, here());
    view.fit(game.place);
    $("start").hidden = true; // It's put back in the right place.
  });
  requestAnimationFrame(frame);
}

// Only on claude.ai, where the page reloads when a new version of it is put there: that keeps the night you're on.
const hot = window.claude?.hot;
hot?.snapshot?.(() => (game.mode === "over" || (game.mode === "ashore" && !game.dawn && game.night === 1) ? {} : { night: game.night, saved: game.saved, lost: game.lost, tools: game.tools }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
