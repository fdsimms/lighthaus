// The page: what the player touches, what it says, and the clock that keeps it all going.
import { knownDay } from "./day.js";
import { makeDay } from "./daypage.js";
import { DANGERS, isOn, knownForecasts, much, pickForecast } from "./forecasts.js";
import { DANGER_ICONS, ICONS, UPGRADE_ICONS } from "./pictures.js";
import { ICE_TITLE, ICE_TONIGHT, iceStart, iceTell } from "./icewords.js";
import { goHome, LAST_NIGHT, LEAVING, moor, shipIsIn, stay } from "./home.js";
import { comeOut, isAt, walk, walkTo } from "./island.js";
import { knownPeople } from "./people.js";
import { FOLK, isAboard, isAfloat, isGone, isIn, nameOf, stillHere } from "./peoplewords.js";
import { placeFor } from "./place.js";
import { DUSK, moveTo, newGame, nextSpecial, startNight, startOver, step, TOOLS, useTool, wake } from "./sea.js";
import { isQuiet, setQuiet, sounds, wakeSound } from "./sound.js";
import { BOAT, canStay, counted, CREW, isLost, MOST_LOST, mostYet, START, uses } from "./supplies.js";
import { setUp } from "./trying.js";
import { tryPage } from "./trypage.js";
import { has, known, UPGRADES } from "./upgrades.js";
import { makeView } from "./view.js";

const $ = (id) => document.getElementById(id);
// The game was called Tiny Lighthouse until 29 December 2026. What the browser keeps still goes by that name, or everybody would lose it.
/** On ice.html it's the icy sea (ice.js). */
const icy = document.body.dataset.place === "ice", key = (what) => `tiny-lighthouse-${icy ? "ice-" : ""}${what}`;
/** On test.html any night can be set up (trying.js), and nothing is kept from it. */
const testing = document.body.dataset.place === "test";
const sea = $("sea"), view = makeView(sea, icy), calm = matchMedia("(prefers-reduced-motion: reduce)");
const here = () => placeFor(innerWidth, innerHeight, devicePixelRatio || 1);
const many = (n, what) => `${n} ${what}${n === 1 ? "" : "s"}`;

/** What lasts from one run to the next: the longest night, how many keepers sailed home, the upgrades and letters that were found, and the people who moved in. */
function kept() {
  if (testing) return {};
  const list = (what) => JSON.parse(localStorage.getItem(key(what)) || "[]");
  try {
    return { best: Number(localStorage.getItem(key("best"))) || 0, homes: Number(localStorage.getItem(key("homes"))) || 0, letters: Number(localStorage.getItem(key("letters"))) || 0, found: known(list("found")), people: knownPeople(list("people")), newcomers: knownPeople(list("newcomers")) };
  } catch {
    return {};
  }
}
function keep({ best, homes, letters, found, people, newcomers }) {
  if (testing) return;
  try {
    localStorage.setItem(key("best"), best);
    localStorage.setItem(key("homes"), homes);
    localStorage.setItem(key("letters"), letters);
    for (const [what, list] of Object.entries({ found, people, newcomers })) localStorage.setItem(key(what), JSON.stringify(list));
  } catch {}
}
const game = newGame(here(), Math.random, { ...kept(), icy });

// ===== Words =====
/** What each new thing is, on the first night there is any. One that he did something about by day is explained on a later one. */
const NEW = {
  boats: "Hold on the water to shine the light. Boats follow it, and bring supplies.",
  monsters: "Bubbles mean a sea monster is coming up. Steer the boats away from them.",
  pirates: "Pirates are out tonight. Shine the light on a rock, and they'll sail onto it.",
  fish: "A fishing boat is out tonight. Lead it to the jumping fish first, then to the dock.",
  wind: "It's windy tonight, and the wind pushes the boats.",
  sirens: "There are sirens tonight. Boats won't follow the light while they sing, so hold it on them.",
  fog: "Fog will drift in tonight and hide the rocks. Remember where they are.",
};
let told = []; // the ones that were explained in this run
function whatsNew() {
  const comes = { boats: true, monsters: isOn(game, "monsters") && much(game, "monsters") && !game.tamed, fish: !!game.fish };
  const id = Object.keys(NEW).find((one) => !told.includes(one) && (comes[one] ?? (isOn(game, one) && much(game, one) > 0)));
  if (!id) return null;
  told.push(id);
  return id === "sirens" ? sirens().tonight : NEW[id];
}
const GIFTS = { oil: "a can of oil", rope: "a rope", key: "a key" };
const TOOL_WORDS = {
  oil: { name: "Oil", does: "Pour in the spare oil", did: "You poured in the spare can of oil." },
  rope: { name: "Rope", does: "Throw a rope to the closest boat, and pull it in", did: "You're pulling the closest boat in.", couldnt: "There's no boat to throw the rope to." },
  key: { name: "Key", does: "Wind the lamp, for a wider light for 10 seconds", did: "You wound the lamp. The light is wider for 10 seconds." },
  bell: { name: "Bell", does: "Ring the bell, and every ship stops for 5 seconds", did: "Every ship stops for 5 seconds. Boats still turn to the light.", couldnt: "There's no boat to hear the bell." },
  boat: { name: "Boat", does: "Sends out your next boat." }, // which one that is, OWN_BOATS says
};
/** The player's own boats. The button is for the one that goes out next. */
const OWN_BOATS = {
  dynamite: "Your dynamite boat is out. Lead it into a rock, a sea monster or pirates.",
  rescue: "Your rescue boat is out. Lead it to sailors in the water, then to the dock.",
  decoy: "Your decoy is out. Press on it and drag it away from the dock. Pirates will chase it.",
  lightship: "Your lightship is out. Press on it and drag it to where two boats can wait until morning.",
};
/** What it says about sirens, to boats that hear them and to ones that don't. */
const SIRENS = {
  true: { tonight: NEW.sirens, singing: "Sirens are singing, and the boats only listen to them. Hold the light on them.", gone: "The sirens swam away. The boats follow the light again." },
  false: { tonight: "There are sirens tonight, but only pirates hear them.", singing: "Sirens are singing, but only pirates hear them.", gone: "The sirens swam away." },
};
const howToWake = (him) => (matchMedia("(pointer: coarse)").matches ? `Tap ${him} to wake him up.` : `Click ${him} or press Enter to wake him up.`);
const sirens = () => SIRENS[!has(game, "wax")];

let said = "";
function say(words) {
  if (words !== said) $("say").textContent = said = words;
}

/** Between nights, when the keeper can walk about. */
let ended = null; // a run that's over, while the panel says how it went
let setup = null; // what there is to pick on test.html
/** Whether what was set up there is only this night. With supplies, the nights after it follow as in a run. */
const oneNight = () => !!setup && !counted(game);
const canWalk = () => (game.mode === "ashore" || game.mode === "over") && !ended && !setup?.open && !day.isOpen;
/** Between nights, and on the way home. */
const isAshore = () => ["ashore", "over", "sailing"].includes(game.mode);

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
  $("use-bell").hidden = !has(game, "bell");
  showBoat();
  showStock();
  // There's only one boat on night 1, but not on the ice.
  $("narrow").hidden = !icy && game.night < 2;
  $("narrow").disabled = game.mode !== "play";
  $("narrow").setAttribute("aria-pressed", !!game.narrow);
  for (const tool of TOOLS) $(`use-${tool}`).disabled = !game.tools[tool] || game.mode !== "play";
}

let stockShown = "";
/** What's left of the supplies, as one square for each, and empty ones for what tonight still needs. The new ones light up. */
function showStock() {
  const el = $("stock");
  // Before the first night there's nothing to compare them with yet.
  el.hidden = !counted(game) || !canStay(game) || ["over", "sailing"].includes(game.mode) || (game.mode === "ashore" && game.night === 1);
  if (el.hidden) return void (stockShown = "");
  const there = Math.max(0, game.supplies), need = uses(game.night), now = `${there} ${need}`;
  if (now === stockShown) return;
  const [was, needed] = stockShown.split(" ").map(Number);
  stockShown = now;
  el.setAttribute("aria-label", `${many(there, "supply").replace("supplys", "supplies")}. Tonight uses ${need}.`);
  el.innerHTML = `${ICONS.crate}<b>${there}</b><i>${Array.from({ length: Math.max(there, need) }, (_, i) => `<s class="${i >= there ? "no" : needed === need && i >= was ? "new" : ""}${i === need ? " more" : ""}"></s>`).join("")}</i>`;
}

let boatShown;
/** Which of the player's own boats goes out next. The last one stays on the button after it has left. */
function showBoat() {
  const own = Object.keys(game.has).filter((id) => id in OWN_BOATS), next = nextSpecial(game) ?? own.at(-1);
  $("use-boat").hidden = !next;
  if (!next || next === boatShown) return;
  boatShown = next;
  $("use-boat").title = `Send out your ${UPGRADES[next].name.toLowerCase()}`;
  $("use-boat").setAttribute("aria-label", $("use-boat").title);
  $("use-boat").firstChild.innerHTML = UPGRADE_ICONS[next];
}

/**
 * What starts the night, or the day before it, while the keeper is at the lighthouse's door. With a ship in, there's a button for staying there, and
 * one at the dock for sailing home.
 */
function showStart() {
  const at = canWalk() ? isAt(game) : null, atDoor = at === "lighthouse", ship = shipIsIn(game), atShip = ship && at === "dock", { tower, top, dock, size } = game.place, button = $("start");
  // With too little to stay, there's only the ship.
  const there = atShip || (atDoor && !(ship && !canStay(game)));
  const words = atShip ? "Sail home" : ship ? "Stay another night" : game.mode === "over" ? "Play again" : game.day ? "Start the day" : `Start night ${game.night}`;
  if (button.hidden === !there && button.textContent === words) return;
  button.hidden = !there;
  button.textContent = words;
  const half = button.offsetWidth / 2 + 12, x = Math.max(half, Math.min(innerWidth - half, (atShip ? dock.x + 4 : tower) * size));
  const y = Math.min(innerHeight - button.offsetHeight - 14, (atShip ? dock.y + 15 : top + 7) * size);
  Object.assign(button.style, { left: `${x}px`, top: `${y}px` });
}

// ===== Upgrades and forecasts =====
const card = (tag, id, does, { name } = UPGRADES[id], icon = UPGRADE_ICONS[id]) => `<${tag} class="card" data-id="${id}">${icon}<span><b>${name}</b> ${does}</span></${tag}>`;

/** The ones a run found, for the runs after it. */
function showFound(found) {
  $("offer").hidden = !found.length;
  $("offer").classList.remove("forecast");
  $("offer").classList.add("found");
  $("offerheld").innerHTML = "";
  $("offerword").textContent = "New for later runs";
  $("cards").innerHTML = found.map((id) => card("div", id, UPGRADES[id].does)).join("");
  showHeld();
}

let forecastSince = 0; // when the two forecasts came up, and 0 while they're not there
/** The two forecasts for tonight, before anything else there is to do by day. */
function showForecasts() {
  forecastSince = performance.now();
  showHeld();
  const [a, b] = game.forecasts;
  $("offer").hidden = false;
  $("offer").classList.remove("found");
  $("offer").classList.add("forecast");
  $("offerword").textContent = "Pick tonight's forecast";
  $("offerheld").innerHTML = $("held").innerHTML;
  $("held").hidden = true;
  $("cards").innerHTML = [[a, b], [b, a]].map(([id, other]) => card("button", id, `${DANGERS[id].does}<br>${DANGERS[other].none}`, DANGERS[id], DANGER_ICONS[id])).join("");
}

/** A press on something else right before it can't pick one. */
function takeForecast(id) {
  if (!forecastSince || performance.now() - forecastSince < 350 || !pickForecast(game, id)) return;
  forecastSince = 0;
  $("offer").hidden = true;
  wakeSound();
  sounds.ding();
  day.ready();
  sea.focus({ preventScroll: true });
}
$("cards").addEventListener("click", (e) => takeForecast(e.target.closest("button")?.dataset.id));

function showHeld() {
  const list = Object.keys(game.has), name = (id) => UPGRADES[id].name;
  $("held").hidden = !list.length || game.mode !== "ashore" || day.isOpen;
  $("held").innerHTML = list.map((id) => `<i role="img" aria-label="${name(id)}">${UPGRADE_ICONS[id]}</i>`).join("");
  $("heldnames").hidden = !list.length;
  $("heldnames").innerHTML = list.map((id) => `<span>${UPGRADE_ICONS[id]}${name(id)}</span>`).join("");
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
/** What losing a boat means. */
function andThen(adrift) {
  const sailors = adrift ? " Lead another boat to the sailors." : "", left = MOST_LOST - game.lost, need = uses(game.night);
  if (game.endless) return sailors;
  if (!counted(game)) return left > 0 ? ` ${left} more and it's over.${sailors}` : " The run is over.";
  if (isLost(game)) return " There can't be enough supplies for tonight anymore.";
  if (mostYet(game) < need) return ` There can't be enough supplies to stay.${game.boats.some((b) => b.ferry && b.docked) ? "" : " Lead your ship home in."}`;
  return `${game.supplies < need ? ` You still need ${many(Math.ceil((need - game.supplies) / BOAT), "boat")} tonight.` : ""}${sailors}`;
}
/** The same when somebody who could move in was on what sank. That comes first, unless the run is over. */
const andAfloat = (guests, adrift) => (guests.length && !isLost(game) ? isAfloat(guests) : andThen(adrift));
const bringing = (boats, crews) => `${boats * BOAT + crews * CREW} supplies`;
/** Kept right away, for a page that's closed before the night is over: they stay whatever happens to this run. */
function movedIn(guests, brought) {
  keep(game);
  say(isIn(guests, counted(game) && brought));
}
const tell = {
  dark: showTop,
  dry: () => say("The oil ran out, so the light is small. A boat will bring more."),
  bubble: () => sounds.bubble(),
  surfaced({ x, y }) {
    sounds.roar();
    view.burst("splash", x, y);
  },
  ship() {
    sounds.horn();
    say("Your ship home is out there. Lead it to the dock.");
  },
  guest({ who }) {
    sounds.ding();
    // The pirate was on a ship that was just wrecked, if there was one.
    say(game.pirates.some((ship) => ship.sunk) && FOLK[who].again ? FOLK[who].again : FOLK[who].seen);
  },
  driftedOff: ({ who }) => say(isGone(who)),
  docked({ net, crews, ferry, who, guests }) {
    view.cheer();
    sounds.bell();
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    showTop();
    if (ferry) return say("Your ship home is in. You can sail in the morning.");
    if (guests.length) return movedIn(guests, bringing(who ? 0 : 1, crews + guests.length));
    if (counted(game)) return say(`${net ? "The fishing boat" : "A boat"} is in, with ${bringing(1, crews)}.${net >= 1 && has(game, "nets") ? "\nIts catch got your tools back." : net && !crews ? "\nIts fish are worth extra oil." : crews ? "\nThe sailors it picked up saved some of them." : ""}`);
    if (crews) return say(`A boat is in, with the sailors it picked up. ${crews > 1 ? `${crews} lost boats don't count` : "Their boat doesn't count as lost"}.`);
    if (net >= 1 && has(game, "nets")) return say("The fishing boat is in. Its catch got your tools back.");
    say(net ? "The fishing boat is in. Its fish are worth extra oil." : "A boat is in. The sailors brought you some oil.");
  },
  netsDown() {
    sounds.rope();
    say("The nets are down, and the boat stays there until they're full. Keep pirates away from it.");
  },
  netsUp() {
    sounds.ding();
    say("The nets are full. Lead the fishing boat in.");
  },
  boarded({ x, y }) {
    sounds.ding();
    view.burst("boarded", x, y - 6);
  },
  aboard({ kind, who }) {
    sounds.rope();
    if (who) return say(isAboard(who));
    say(`The sailors are on ${kind ? "your rescue boat" : "the boat"}. Lead it in${counted(game) ? " with the supplies they saved" : ", and the one they lost won't count"}.`);
  },
  rescued({ crews, guests }) {
    view.cheer();
    sounds.bell();
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    showTop();
    if (guests.length) return movedIn(guests, bringing(0, crews + guests.length));
    if (counted(game)) return say(`Your rescue boat brought the sailors in, with ${bringing(0, crews)}.`);
    say(`Your rescue boat brought the sailors in. ${crews > 1 ? `${crews} lost boats don't count` : "Their boat doesn't count as lost"}.`);
  },
  tied({ room }) {
    sounds.rope();
    say(room ? "A boat tied up at your lightship. It will come in when it's light." : "Two boats are at your lightship. There's no room for more.");
  },
  decoyTaken() {
    sounds.rope();
    say("The pirates took your decoy, and they're leaving with it.");
  },
  drowned({ over }) {
    sounds.drown();
    // When the night is over, the morning says it.
    if (!over) say("The sailors drowned. No boat got to them in time.");
  },
  waiting: ({ unsent, sailors }) => say(`${sailors ? "There are still sailors" : "Somebody is still"} out there. ${unsent ? "Send out your rescue boat." : "Bring them in with your rescue boat."}`),
  specialLost({ kind, x, y, adrift, guests }) {
    sounds.crash();
    view.burst("wreck", x, y);
    say(`Your ${kind === "decoy" ? "decoy" : UPGRADES[kind].name.toLowerCase()} hit the rocks. There were no supplies on it.${guests.length ? isAfloat(guests) : adrift ? " Lead another boat to the sailors." : ""}`);
  },
  scared({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say("You scared the sea monster away.");
  },
  singing: () => say(sirens().singing),
  note: () => sounds.note(),
  sirensGone({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say(sirens().gone);
  },
  wrecked({ by, ferry, who, x, y, adrift, guests }) {
    sounds.crash();
    if (by === "ice") sounds.crack();
    view.burst(by === "monster" ? "splash" : "wreck", x, y);
    const boat = ferry ? "your ship home" : who ? `${nameOf(who).replace("The", "the")}'s boat` : "a boat", hit = ferry ? "Your ship home" : who ? `${nameOf(who)}'s boat` : "A boat";
    const how = { rocks: `${hit} hit the rocks.`, monster: `A sea monster sank ${boat}.`, pirates: `Pirates sank ${boat}.`, sirens: `The sirens drew ${boat} onto the rocks.`, dynamite: `The dynamite sank ${boat}.`, ice: "A boat hit the ice.", berg: "A boat hit an iceberg.", whale: "A killer whale sank a boat." }[by];
    say(how + andAfloat(guests, adrift));
  },
  blast({ x, y, rock, sirens, monsters, pirates }) {
    sounds.blast();
    view.burst("blast", x, y);
    say(sirens ? "You blew up the sirens' rock." : rock ? "You blew up a rock." : monsters ? "You blew up a sea monster." : pirates ? "You blew up the pirates." : "The dynamite went off.");
  },
  nodding() {
    sounds.yawn();
    say(`The keeper is falling asleep. ${howToWake("him")}`);
  },
  asleep: () => say(`The light is out. ${howToWake("the keeper")}`),
  collided({ ferry, x, y, adrift, guests }) {
    sounds.crash();
    view.burst("wreck", x - 4, y);
    view.burst("wreck", x + 4, y);
    say(`${ferry ? "Your ship home hit another boat, and both sank." : "Two boats hit each other and sank."}${andAfloat(guests, adrift)}`);
  },
  second: () => game.night === 2 && say("If two boats hit each other, both sink.\nA narrow light leads one at a time."),
  piratesWrecked({ by, x, y, loot }) {
    sounds.crash();
    sounds.cheer();
    view.burst(by === "monster" ? "splash" : "wreck", x, y);
    showTop();
    say(by === "monster" ? "A sea monster sank the pirates." : `You wrecked the pirates.${loot ? ` Their treasure got you ${GIFTS[loot]}.` : has(game, "loot") && game.looted === 1 ? " One more, and you get their treasure." : ""}`);
  },
  morning({ brought, of, waited, pirates, drowned, gifts, used, ship, adrift }) {
    const lines = [`You brought in ${brought} of ${many(of, "boat")}.`];
    if (waited) lines.push(`${waited === 1 ? "One" : "Two"} waited at your lightship.`);
    if (drowned) lines.push("Some sailors drowned.");
    if (adrift.length) lines.push(isGone(adrift[0]).split(". ")[0] + ".");
    if (gifts.length) lines.push(has(game, "box") ? "Your tools are ready again." : `A boat left you ${GIFTS[gifts[0]]}.`);
    const mustGo = !canStay(game);
    if (counted(game)) lines.push(mustGo ? "There aren't enough supplies left to stay." : `The night used ${used} supplies.`, ...(game.night === 2 ? ["When you run out, it's over."] : []));
    else if (game.lost && !game.endless) lines.push(`Lose ${many(MOST_LOST - game.lost, "more boat")} and it's over.`);
    if (ship) lines.push(ship === "in" ? "Your ship is in. Sail home from the dock." : `Your ship home sank.${oneNight() ? "" : " Another one comes tonight."}`);
    // There is only room for five on a phone sideways, and wrecking pirates was said when it happened.
    const room = counted(game) ? 4 : 5; // The supplies are a line of their own.
    if (lines.length > room) lines.splice(1, lines.length - room);
    if (pirates && lines.length < room) lines.splice(1, 0, `${many(pirates, "pirate ship")} sank.`);
    // On the test page the next night is set up too, but a ship that's in can be sailed home first.
    if (oneNight()) Object.assign(game, { offer: [], forecasts: [], day: null });
    if (oneNight() && ship !== "in") return finish(`Night ${game.night - 1} is over`, lines, []);
    tellAshore(`Night ${game.night - 1} is over`, lines);
    showHeld();
  },
  home({ nights, found }) {
    keep(game);
    sounds.home();
    finish("You sailed home", [`You kept the light for ${many(nights, "night")}.`, `You brought in ${many(game.saved, "boat")}.`, ...(game.homes > 1 ? [`You've sailed home ${game.homes} times.`] : [])], found);
  },
  over({ longest, found }) {
    keep(game);
    sounds.over();
    finish("Game over", [
      ...(counted(game) ? ["You ran out of supplies.", `Night ${game.night} needed ${uses(game.night)}, and you had ${game.supplies}.`] : ["You lost three boats.", `You got to night ${game.night}.`]),
      // Nothing is kept from the test page.
      ...(setup ? [] : [longest ? "That's your longest run yet." : `Your longest is night ${game.best}.`]),
      `You brought in ${many(game.saved, "boat")}.`,
    ], found);
  },
};
if (icy) Object.assign(tell, iceTell({ game, say, sounds, view, keep, finish }));

// ===== Starting and stopping =====
/** With a ship in, home from the dock, or another night from the lighthouse. */
function leaveOrStay() {
  const goes = isAt(game) === "dock";
  if (!(goes ? goHome(game) : isAt(game) === "lighthouse" && stay(game))) return;
  wakeSound();
  sounds.horn();
  if (goes) {
    // Kept right away, for a page that's closed on the way.
    keep(game);
    view.cheer(LEAVING);
    tellAshore("Sailing home", ["Somebody else has the light now."]);
  } else tellAshore($("night").textContent, ["The ship left without you.", "Another one comes tonight."]);
  if (oneNight() && !goes) return setup.show();
  showHeld();
  // For anyone who has asked for less that moves, it's just gone.
  if (calm.matches) while (game.boats.some((b) => b.leaving)) for (const one of step(game, 0.05)) tell[one.what](one);
}

function begin() {
  if (!canWalk()) return;
  if (shipIsIn(game)) return leaveOrStay();
  if (isAt(game) !== "lighthouse") return;
  wakeSound();
  letGo();
  if (game.day) return openDay();
  if (game.mode === "over") startOver(game), (told = []);
  goDark(calm.matches ? 0 : DUSK);
}
const day = makeDay({ game, sea, sounds, calm, say, changed: () => (keep(game), showStock()), askForecast: showForecasts, night: () => goDark(calm.matches ? 0 : DUSK) });
/** The day before a night, on the whole island. */
function openDay() {
  $("start").hidden = true;
  $("offer").hidden = true;
  $("top").classList.remove("title");
  showTop();
  sounds.ding();
  day.open();
  showHeld();
  sea.focus({ preventScroll: true });
}
/** The night starts, `dusk` seconds from now. */
function goDark(dusk) {
  $("top").classList.remove("title");
  startNight(game, dusk);
  $("offer").hidden = true;
  showHeld();
  const { night, tonight } = game;
  say(oneNight() ? "Guide the boats in." : tonight?.set && night > 1 ? `Tonight uses ${uses(night)} supplies.\nA boat that gets in brings ${BOAT}.` : icy ? ICE_TONIGHT[night - 1] : night === LAST_NIGHT ? "The last boat tonight is your ship home. Lead it to the dock." : whatsNew() ?? "Guide the boats in.");
  showTop();
  sea.focus({ preventScroll: true });
}

function pause() {
  if (game.mode !== "play") return;
  game.mode = "pause";
  letGo();
  $("ptitle").textContent = "Paused";
  if (setup) $("change").hidden = false;
  $("go").textContent = "Keep going";
  showHeld();
  $("pwords").textContent = `It's night ${game.night}, and you've brought in ${many(game.saved, "boat")}.`;
  $("panel").hidden = false;
  $("go").focus({ preventScroll: true });
}

/**
 * How a run went, on a panel of its own. The keeper can't walk until it's closed, and its button waits a moment: somebody who was still leading a
 * boat used to walk him off with the next press, and only saw from that that the run was over (the owner's point, 28 December 2026).
 */
function finish(title, lines, found) {
  letGo();
  ended = { found };
  $("ptitle").textContent = title;
  $("pwords").textContent = lines.join("\n");
  $("heldnames").hidden = true;
  $("go").textContent = "Continue";
  $("go").disabled = true;
  $("panel").classList.add("ended");
  if (setup) $("change").hidden = true;
  $("panel").hidden = false;
  showTop();
  setTimeout(() => {
    $("go").disabled = false;
    $("go").focus({ preventScroll: true });
  }, 1000);
}
function leavePanel() {
  const { found } = ended;
  ended = null;
  $("panel").hidden = true;
  $("panel").classList.remove("ended");
  if (setup) return setup.show();
  tellAshore("Your next run", [icy ? "Night 1 again." : "Night 1 again, with nothing made yet.", ...(game.people.length ? [stillHere(game.people)] : []), ...(found.length ? ["The shed can make new ones now."] : [])]);
  showFound(found);
  sea.focus({ preventScroll: true });
}

function goOn() {
  if (ended) return leavePanel();
  if (game.mode !== "pause") return;
  game.mode = "play";
  $("panel").hidden = true;
  sea.focus({ preventScroll: true });
}

function use(tool) {
  if (game.mode !== "play" || game.dusk || !game.tools[tool]) return;
  const words = TOOL_WORDS[tool], own = tool === "boat" && nextSpecial(game);
  if (!useTool(game, tool)) return say(words.couldnt);
  sounds[{ bell: "toll", boat: "rope" }[tool] ?? tool]();
  say(own ? OWN_BOATS[own] : words.did);
  showTop();
}

/** A narrow light is seen from half as far, so it leads one boat out of a few. */
function setNarrow(on) {
  if (game.mode !== "play" || game.dusk || (!icy && game.night < 2) || game.narrow === on) return;
  game.narrow = on;
  sounds[on ? "narrow" : "wide"]();
  showTop();
}

// ===== Hands =====
/** At night a button works as soon as it's touched. While one finger holds the light, a phone doesn't always count another one's tap as a click. */
function press(button, act) {
  button.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    act();
  });
  // From the keyboard.
  button.addEventListener("click", (e) => e.detail || act());
}
function wakeUp() {
  if (!wake(game)) return;
  sounds.awake();
  say("The keeper is awake again.");
}
/** Whether that's the keeper up at the lamp. A finger isn't as exact as the drawing is small, so it's a wide spot around the lamp. */
const isKeeper = (e) => {
  const { tower, lamp, size } = game.place;
  return Math.abs(e.clientX - (tower - 12) * size) < Math.max(26 * size, 44) && Math.abs(e.clientY - (lamp - 4) * size) < Math.max(22 * size, 44);
};
let held = false, holder = null; // the finger that holds the light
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
  if (game.mode === "pause" || ended || setup?.open) return;
  e.preventDefault();
  wakeSound();
  if (day.isOpen) return sea.focus({ preventScroll: true }), day.tap(e);
  // Another finger can be holding the light, and that one goes on.
  if (game.doze && game.mode === "play" && isKeeper(e)) return wakeUp();
  held = true;
  holder = e.pointerId;
  if (canWalk()) walkTo(game, e.clientX / game.place.size, e.clientY / game.place.size);
  else if (game.mode === "play") {
    aimAt(e);
    game.pressed = { x: e.clientX / game.place.size, y: e.clientY / game.place.size };
  }
  sea.focus({ preventScroll: true });
  try { sea.setPointerCapture(e.pointerId); } catch {}
});
sea.addEventListener("pointermove", (e) => {
  if (game.mode === "play" && (held ? e.pointerId === holder : e.pointerType === "mouse")) aimAt(e);
  if (canWalk() && held) walkTo(game, e.clientX / game.place.size, e.clientY / game.place.size);
});
for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) sea.addEventListener(end, (e) => e.pointerId === holder && (held = false));
sea.addEventListener("contextmenu", (e) => e.preventDefault());
sea.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (Math.abs(e.deltaY) > 3) setNarrow(e.deltaY > 0);
}, { passive: false });

const MOVES = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], " ": [0, 0] };
const MOVES_ONLY = Object.keys(MOVES).filter((key) => key !== " ");
const named = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = named(e);
  // A key that was already down when the run ended doesn't press the panel's button.
  if (ended) return void (e.repeat && e.preventDefault());
  if (setup?.open) return;
  if (!day.isOpen && (key === "Escape" || key === "p")) return game.mode === "pause" ? goOn() : pause();
  if (game.mode === "pause") return;
  if (forecastSince && game.forecasts[key - 1]) return takeForecast(game.forecasts[key - 1]);
  if (day.isOpen && !MOVES_ONLY.includes(key)) {
    // A button that has the focus is pressed by the browser.
    if (!(e.target.tagName === "BUTTON" && (key === " " || key === "Enter")) && !e.repeat && day.key(key)) e.preventDefault();
    return;
  }
  if (isAshore() && (key === " " || key === "Enter") && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    if (!e.repeat) begin();
    return;
  }
  if (key === "Enter" && game.doze) {
    e.preventDefault();
    return wakeUp();
  }
  if (TOOLS[key - 1]) return use(TOOLS[key - 1]);
  if (key === "n" && !e.repeat) return setNarrow(!game.narrow);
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
$("kit").innerHTML = TOOLS.map((tool) => `<button id="use-${tool}" aria-label="${TOOL_WORDS[tool].name}: ${TOOL_WORDS[tool].does}" title="${TOOL_WORDS[tool].does}"><span class="sq">${ICONS[tool] ?? ""}</span>${TOOL_WORDS[tool].name}</button>`).join("");
for (const tool of TOOLS) press($(`use-${tool}`), () => {
  use(tool);
  sea.focus({ preventScroll: true });
});
$("narrow").innerHTML = `<span class="sq">${ICONS.narrow}</span>Narrow`;
press($("narrow"), () => {
  setNarrow(!game.narrow);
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
  const way = () => Math.sign([...keys].reduce((sum, key) => sum + MOVES[key][0] - MOVES[key][1], 0));
  if (day.isOpen) {
    day.move(dt, way());
    return void requestAnimationFrame(frame);
  }
  if (game.mode !== "pause") {
    // On the path, up and right are both up from the dock.
    walk(game, dt, canWalk() ? way() : 0);
    if (game.mode === "play") for (const key of keys) {
      game.aim.x += MOVES[key][0] * 95 * dt;
      game.aim.y += MOVES[key][1] * 76 * dt;
    }
    game.shining = game.mode === "play" && (held || keys.size > 0);
    // The sea stands still between nights for anyone who has asked for less that moves.
    // Holding on makes the ship go faster, as it does the evening.
    const happened = isAshore() && calm.matches ? [] : step(game, game.mode === "sailing" && held ? dt * 4 : dt);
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
  if (testing) {
    setup = tryPage($("setup"), (choice) => {
      setUp(game, choice);
      if (game.day) openDay();
      else goDark(0);
    });
    $("change").addEventListener("click", () => {
      $("panel").hidden = true;
      comeOut(game);
      Object.assign(game, { mode: "ashore", boats: [] });
      setup.show();
    });
    setup.show();
  } else if (was?.night) {
    const { night, saved, lost, supplies = icy ? null : START, tools, looted = 0, has = {}, offer = [], forecasts, tonight = null, ship, island, told: before = [] } = was;
    Object.assign(game, { night, saved, lost, supplies, tools, looted, has: Object.fromEntries(known(Object.keys(has)).map((id) => [id, 1])), offer: known(offer), forecasts: knownForecasts(forecasts), tonight, ...knownDay(island) });
    told = before;
    comeOut(game);
    if (ship) moor(game);
    tellAshore(ship ? `Night ${night - 1} is over` : `Night ${night}`, [`You've brought in ${many(saved, "boat")} so far.`, ...(ship ? ["Your ship is in. Sail home from the dock."] : [])]);
    showHeld();
    if (game.day && !ship) openDay();
  } else {
    const touch = matchMedia("(hover: none)").matches;
    tellAshore(icy ? ICE_TITLE : "Lighthaus", icy ? iceStart(touch) : [`Keep the light for ${LAST_NIGHT} nights to sail home.`, "Walk to the lighthouse to start the night.", touch ? "Tap where you want to go." : "Click where you want to go, or use the arrow keys.", ...(game.homes ? [`You've sailed home ${game.homes > 1 ? `${game.homes} times` : "once"}.`] : game.best > 1 ? [`Your longest is night ${game.best}.`] : [])]);
    $("top").classList.add("title");
  }
  addEventListener("resize", () => {
    moveTo(game, here());
    view.fit(game.place);
    if (day.isOpen) day.fit();
    $("start").hidden = true; // It's put back in the right place.
  });
  requestAnimationFrame(frame);
}

// Only on claude.ai, where the page reloads when a new version of it is put there: that keeps the night you're on.
const hot = window.claude?.hot;
hot?.snapshot?.(() => (testing || game.mode === "over" || game.mode === "sailing" || (game.mode === "ashore" && !game.dawn && game.night === 1) ? {} : { night: game.night, saved: game.saved, lost: game.lost, supplies: game.supplies, tools: game.tools, looted: game.looted, has: game.has, offer: game.offer, forecasts: game.forecasts, tonight: game.tonight, ship: shipIsIn(game), island: knownDay(game), told }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
