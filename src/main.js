// The page: what the player touches, what it says, and the clock that keeps it all going.
import "./older.js";
import { playAmbience } from "./ambience.js";
import { afterIt, isThere } from "./bedtime.js";
import { icons } from "./dayart.js";
import { makeDay } from "./daypage.js";
import { makeFishing } from "./fishingart.js";
import { PRIZES } from "./daywords.js";
import { debutOf, eveOf } from "./debuts.js";
import { FEATS } from "./feats.js";
import { makeCloseUp } from "./closeup.js";
import { coatOf } from "./coats.js";
import { daylightFor } from "./daylight.js";
import { makeFeel } from "./feel.js";
import { DANGERS, isOn, much, pickForecast } from "./forecasts.js";
import { hintFor } from "./hint.js";
import { boomWords, FOOD_BOAT, inOil, PIE, STEW, stockWords, THROWS } from "./oilwords.js";
import { DANGER_ICONS, DINNER_ICONS, ICONS, LENS_ICONS, stockIcon, UPGRADE_ICONS } from "./pictures.js";
import { ICE_TITLE, ICE_TONIGHT, ICE_WORDS, iceTell } from "./icewords.js";
import { goodbye } from "./goodbye.js";
import { goHome, LAST_NIGHT, LEAVING, shipIsIn, stay } from "./home.js";
import { isAt, walk, walkTo } from "./island.js";
import { hasCoat, keepsakesIn, note } from "./log.js";
import { isBroken } from "./ruin.js";
import { keepsakeAt } from "./keepsakeart.js";
import { showKeepsakes } from "./keepsakepage.js";
import { leaveBehind, offerKeepsakes, wordsFor } from "./keepsakes.js";
import { canPick, isWarning, LENSES } from "./lens.js";
import { HITS, hurry, isComing, isFighting } from "./kaiju.js";
import { makeMeets } from "./meet.js";
import { makeNameTag } from "./nametag.js";
import { FOES } from "./meetwords.js";
import { makeWay } from "./kaijuway.js";
import { AFTER_IT, kaijuNight, kaijuTell, scenesIn } from "./kaijuwords.js";
import { showLenses } from "./lenspage.js";
import { openLetter, openLog } from "./logpage.js";
import { isFirst, opening } from "./opening.js";
import { makeMenu } from "./menu.js";
import { dangerOf, sceneOf } from "./mood.js";
import { playMusic } from "./music.js";
import { DYNAMITE, GIFTS, LIGHTSHIP_OUT, LOADED, NEW, OWN_BOATS, PUSHED, sirenWords, STILL_LED, TOOL_WORDS, TRIED, VEILED, WELCOME } from "./nightwords.js";
import { pace } from "./pace.js";
import { FOLK, isAboard, isAfloat, isGone, isIn, nameOf } from "./peoplewords.js";
import { placeFor } from "./place.js";
import { takePrize } from "./prizes.js";
import { nightTally, runTally } from "./results.js";
import { cleanRun, makeSaves, runOf, takeUp } from "./saves.js";
import { comesTonight, DUSK, isDragged, moveTo, newGame, nextSpecial, onWater, startNight, step, TOOLS, useTool } from "./sea.js";
import { calm } from "./settings.js";
import { openSettings } from "./settingspage.js";
import { makeSheets } from "./sheets.js";
import { duck, isQuiet, setQuiet, sounds, wakeSound } from "./sound.js";
import { puffinTell } from "./puffinwords.js";
import { squidTell } from "./squidwords.js";
import { canStay, counted, CREW, isLost, MOST_LOST, mostYet, needs, perBoat } from "./supplies.js";
import { showTally } from "./tally.js";
import { showRuin } from "./ruinpage.js";
import { brokenTonight, TAKEN } from "./ruinwords.js";
import { LOST, startRow, stepRow, wave } from "./rowing.js";
import { ROW_ENDS, ROW_SAYS } from "./rowwords.js";
import { setUp } from "./trying.js";
import { tryPage } from "./trypage.js";
import { has, TRIALS, UPGRADES } from "./upgrades.js";
import { makeView } from "./view.js";
import { PEOPLE } from "./people.js";
import { makeVillage } from "./villagepage.js";
import { readyGlow } from "./glow.js";
import { AT_NIGHT, GLOW, wetWords } from "./villagewords.js";

const $ = (id) => document.getElementById(id);
/** On ice.html it's the icy sea (ice.js). */
const icy = document.body.dataset.place === "ice";
/** On test.html any night can be set up (trying.js), and nothing is kept from it. */
const testing = document.body.dataset.place === "test";
const sea = $("sea"), main = sea.parentElement, view = makeView(sea, icy), feel = makeFeel(sea, main), menu = makeMenu(main), sheets = makeSheets(main), nameTag = makeNameTag(main), closeUp = makeCloseUp(sea, main, () => paused, nameTag);
const here = () => placeFor(innerWidth, innerHeight, devicePixelRatio || 1);
const many = (n, what) => `${n} ${what}${n === 1 ? "" : "s"}`;

const saves = makeSaves({ kind: icy ? "ice-" : "", nothing: testing });
/** The keeper's log. Neither of the other two pages has one. */
const log = saves.log(), logs = !icy && !testing;
let lasting = saves.kept(), run = testing ? null : saves.run(); // what every run has, and the one that can be gone on with
/** A game that hasn't started. */
const fresh = () => newGame(here(), Math.random, { ...lasting, icy, keepsakes: logs ? keepsakesIn(log, lasting.keepsakes) : null, coat: logs && log.coat && hasCoat(log, lasting.homes, log.coat) ? log.coat : null });
const game = fresh();
/** What lasts from one run to the next: the longest night, how many keepers sailed home, the upgrades and letters that were found, the people who moved in, and what
 * keepers left behind. What's still broken only changes when something is repaired: a run from before the lighthouse was a ruin has nothing broken in it (saves.js). */
function keep() {
  if (game.village) return;
  const { best, homes, letters, found, people, newcomers, keepsakes: left } = game;
  lasting = structuredClone({ best, homes, letters, found, people, newcomers, broken: lasting.broken, keepsakes: left && { things: left.things, painted: left.painted } });
  saves.keep(lasting);
}
/** Where the run would go on: in the morning, and after everything that's done by day, but never in the middle of a night. */
function checkpoint() {
  if (testing || game.village) return;
  run = runOf(game, told);
  saves.keepRun(run);
}
function dropRun() {
  run = null;
  saves.dropRun();
}
/** Everything that happens goes through the log. Answers with the feats that were done by it. */
function jot(one) {
  if (!logs || game.village) return [];
  const done = note(log, game, one);
  saves.keepLog(log);
  return done;
}

// ===== Words =====
let told = []; // the ones that were explained in this run
/** That boats flee from this light, on the first night with it, and what's wrong with it, in `wrong`. */
function whatsLit(wrong) {
  if (!isWarning(game) || told.includes("warning")) return wrong;
  told.push("warning", "boats");
  return [PUSHED.boats, wrong].filter(Boolean).join("\n");
}
/** It's said what to do about the fog on the rocks (veil.js) once it lies there, a while after dark. The evening's words are about something else that's new. */
function fogComes() {
  if (told.includes("veiled")) return;
  told.push("veiled");
  say(isWarning(game) ? PUSHED.veiled : VEILED);
}
/** What's different with an upgrade that's only there to try. Said before anything else, because it changes what to do. */
function whatsTried() {
  const id = TRIALS.find((one) => has(game, one) && !told.includes(one));
  if (id) told.push(id);
  return TRIED[id];
}
let owed = null; // what the evening left to an intro, which is said after all when the pictures for that don't come
function whatsNew() {
  const comes = { boats: true, monsters: isOn(game, "monsters") && much(game, "monsters") && !game.tamed, fish: !!game.fish };
  const id = Object.keys(NEW).find((one) => !told.includes(one) && (comes[one] ?? (isOn(game, one) && much(game, one) > 0)));
  if (!id) return null;
  told.push(id);
  const words = id === "sirens" ? sirens().tonight : (isWarning(game) && PUSHED[id]) || NEW[id];
  if (!meets?.explains(game, id)) return words;
  owed ??= words;
  return whatsNew();
}
/** Said the first time it's out, when there's nothing more important to say. */
const lightshipOut = () => (game.specials.some((s) => s.kind === "lightship") && !told.includes("lightship") && told.push("lightship") && !meets?.explains(game, "lightship") ? LIGHTSHIP_OUT : null);
const sirens = () => sirenWords(!has(game, "wax"), isWarning(game));
/** What to do with it is only said the first time. */
function leftKeg() {
  if (told.includes("keg")) return DYNAMITE.another;
  told.push("keg");
  return DYNAMITE.keg;
}

let said = "";
/** `feats` were just done, and each gets a line of its own. */
function say(text, feats = []) {
  const words = text && stockWords(game, text);
  if (words === said && !feats.length) return;
  $("say").textContent = said = words;
  if (!feats.length) return;
  said = null;
  sounds.medal();
  for (const id of feats) $("say").insertAdjacentHTML("beforeend", `<span class="feat">${ICONS.medal}New feat: ${FEATS[id].name}</span>`);
}

let setup = null; // what there is to pick on test.html
/** Whether what was set up there is only this night. With supplies, the nights after it follow as in a run. */
const oneNight = () => !!setup && !counted(game);
let paused = false; // while the menu is open
let free = false; // the keeper can walk about: in the morning, when there's a ship to go to
let going = false; // he's on his way up to the lamp by himself
let hinted = false; // it's somebody's very first night, so it shows where to hold the light
const canWalk = () => free && game.mode === "ashore" && !paused && !sheets.isOpen && !day.isOpen;
/** Between nights, and on the way home. */
const isAshore = () => ["ashore", "over", "sailing"].includes(game.mode);

/** What it says at the top between nights, one line for each fact. */
function tellAshore(title, lines, feats) {
  letGo();
  showTop();
  $("night").textContent = title;
  say(lines.join("\n"), feats);
}

function showTop() {
  const ashore = isAshore();
  $("top").hidden = menu.isOpen;
  $("top").classList.toggle("dusk", game.dusk > 0);
  $("low").hidden = ashore || game.dusk > 0 || game.keeper.bed > 0;
  $("pause").hidden = ashore && !day.isOpen && !free;
  $("top").classList.toggle("ashore", ashore);
  $("top").classList.toggle("light", ashore || game.dusk > 0 || !!game.kaiju);
  if (!ashore) $("night").textContent = `Night ${game.night}`;
  $("use-bell").hidden = !has(game, "bell");
  // When supplies are oil, there's none to pour in, and none to save.
  $("use-oil").hidden = game.oily;
  $("use-glow").hidden = !game.glow;
  for (const id of Object.keys(THROWS)) {
    $(`use-${id}`).hidden = !game.eased[id];
    $(`use-${id}`).setAttribute("aria-pressed", game.holds?.what === id);
  }
  $("oil").hidden = game.oily && !isFighting(game);
  showBoat();
  showStock();
  for (const tool of TOOLS) $(`use-${tool}`).disabled = !game.tools[tool] || game.mode !== "play";
}

let stockShown = "", onTheWay = 0; // and what's still flying there from a boat
/** What's left of the supplies, as one square for each, and empty ones for what tonight still needs. The new ones light up. */
function showStock() {
  const el = $("stock");
  // Before the first night there's nothing to compare them with yet.
  el.hidden = !counted(game) || !canStay(game) || ["over", "sailing"].includes(game.mode) || (game.mode === "ashore" && game.night === 1);
  if (el.hidden) return void (stockShown = "");
  const there = Math.max(0, game.supplies - onTheWay), need = needs(game), now = `${there} ${need}`;
  if (now === stockShown) return;
  const [was, needed] = stockShown.split(" ").map(Number);
  stockShown = now;
  el.setAttribute("aria-label", stockWords(game, `${many(there, "supply").replace("supplys", "supplies")}. Tonight uses ${need}.`));
  el.innerHTML = `${stockIcon(game)}<b>${there}</b><i>${Array.from({ length: Math.max(there, need) }, (_, i) => `<s class="${i >= there ? "no" : needed === need && i >= was ? "new" : ""}${i === need ? " more" : ""}"></s>`).join("")}</i>`;
}

let boatShown;
/** Which of the player's own boats goes out next. The last one stays on the button after it has left. */
function showBoat() {
  const own = Object.keys(game.has).filter((id) => id in OWN_BOATS && (id !== "lightship" || !has(game, "lightship") || nextSpecial(game) === "lightship")), next = nextSpecial(game) ?? own.at(-1);
  $("use-boat").hidden = !next;
  if (!next || next === boatShown) return;
  boatShown = next;
  $("use-boat").title = `Send out your ${UPGRADES[next].name.toLowerCase()}`;
  $("use-boat").setAttribute("aria-label", $("use-boat").title);
  $("use-boat").firstChild.innerHTML = UPGRADE_ICONS[next];
}

/** With a ship in, there's a button for staying at the lighthouse's door, and one at the dock for sailing home. After staying, the day starts at the door. */
function showStart() {
  const at = canWalk() && view.isStill ? isAt(game) : null, atDoor = at === "lighthouse", ship = shipIsIn(game), atShip = ship && at === "dock", { tower, top, dock, size } = game.place, button = $("start");
  // With too little to stay, there's only the ship.
  const there = atShip || (atDoor && !(ship && !canStay(game)));
  const words = atShip ? "Sail home" : ship ? "Stay another night" : "Start the day";
  if (button.hidden === !there && button.textContent === words) return;
  button.hidden = !there;
  button.textContent = words;
  const half = button.offsetWidth / 2 + 12, x = Math.max(half, Math.min(innerWidth - half, ((atShip ? dock.x + 4 : tower) - view.cam) * size));
  const y = Math.min(innerHeight - button.offsetHeight - 14, (atShip ? dock.y + 15 : top + 7) * size);
  Object.assign(button.style, { left: `${x}px`, top: `${y}px` });
}

// ===== Upgrades and forecasts =====
const card = (id, does) => `<button class="card" data-id="${id}">${DANGER_ICONS[id]}<span><b>${DANGERS[id].name}</b> ${does}</span></button>`;

/** What comes with a worse night (prizes.js). */
const PRIZE_ICONS = { parts: icons.shed, time: icons.sun }, prizeLine = (prize) => `<span class="prize">${PRIZE_ICONS[prize.kind] ?? stockIcon(game)}${stockWords(game, PRIZES[prize.kind].on(prize))}</span>`;

let forecastSince = 0; // when the two forecasts came up, and 0 while they're not there
/** The two forecasts for tonight, before anything else there is to do by day. */
function showForecasts() {
  forecastSince = performance.now();
  showHeld();
  const [a, b] = game.forecasts;
  $("offer").hidden = false;
  $("offerheld").innerHTML = $("held").innerHTML;
  $("held").hidden = true;
  $("cards").innerHTML = [[a, b], [b, a]].map(([id, other]) => card(id, `${DANGERS[id].does}<br>${game.brings?.[id] ? DANGERS[other].too + prizeLine(game.brings[id]) : DANGERS[other].none}`)).join("");
}

/** A press on something else right before it can't pick one. */
function takeForecast(id) {
  if (!forecastSince || performance.now() - forecastSince < 350 || !pickForecast(game, id)) return;
  forecastSince = 0;
  $("offer").hidden = true;
  wakeSound();
  sounds.ding();
  day.ready(takePrize(game, id));
  sea.focus({ preventScroll: true });
}
$("cards").addEventListener("click", (e) => takeForecast(e.target.closest("button")?.dataset.id));

function showHeld() {
  const list = Object.keys(game.has), name = (id) => UPGRADES[id].name;
  $("held").hidden = !list.length || game.mode !== "ashore" || day.isOpen;
  $("held").innerHTML = list.map((id) => `<i role="img" aria-label="${name(id)}">${UPGRADE_ICONS[id]}</i>`).join("");
}

const showWay = makeWay($("low"));
let shown = "";
/** How much oil there is. No oil is used while a kaiju is out there, so then it's how much more that can take. */
function showOil() {
  // The last bit isn't rounded down to none, or it wouldn't be drawn again when it really runs out.
  const foe = isFighting(game) && !isComing(game), full = foe ? 100 * (1 - game.kaiju.hits / HITS) : Math.ceil(game.oil);
  if (`${foe} ${full}` === shown) return;
  // When supplies are oil, that's all there is to show here.
  $("oil").hidden = game.oily && !foe;
  shown = `${foe} ${full}`;
  $("oilbar").style.width = `${full}%`;
  $("oil").classList.toggle("none", !foe && game.oil <= 0);
  $("oil").classList.toggle("foe", foe);
  $("oilword").textContent = foe ? "Kaiju" : game.oil > 0 ? "Oil" : "Out of oil";
}

/** What losing a boat means. */
function andThen(adrift) {
  const sailors = adrift ? (game.village ? AT_NIGHT.sailors : " Get another boat to the sailors.") : "", left = MOST_LOST - game.lost, need = needs(game);
  if (game.endless) return sailors;
  if (!counted(game)) return left > 0 ? ` ${left} more and it's over.${sailors}` : " The run is over.";
  if (isLost(game)) return " There can't be enough supplies for tonight anymore.";
  if (mostYet(game) < need) return ` There can't be enough supplies to stay.${game.boats.some((b) => b.ferry && b.docked) ? "" : " Bring your ship home in."}`;
  return `${game.supplies < need ? ` You still need ${many(Math.ceil((need - game.supplies) / perBoat(game)), "boat")} tonight.` : ""}${sailors}`;
}
/** The same when somebody who could move in was on what sank. That comes first, unless the run is over. */
const andAfloat = (guests, adrift) => (guests.length && !isLost(game) ? (game.village ? `\n${wetWords(guests)}` : isAfloat(guests)) : andThen(adrift));
/** `dropped` is how many crates went overboard at a broken dock (ruin.js). */
const bringing = (boats, crews, dropped = 0) => many(boats * perBoat(game) + crews * CREW - dropped, "supply").replace("supplys", "supplies");
/** Kept right away, for a page that's closed before the night is over: they stay whatever happens to this run. */
function movedIn(guests, brought) {
  keep();
  say(isIn(guests, counted(game) && brought));
}
const withLoad = (load) => (load === "food" ? "boat with the food" : "boat with the upgrade");
let nth = 0, had = 0, before = 0; // boats in tonight, and supplies: the last time they were looked at, and when the night started
/** What was brought in flies to the others, and only counts there once it lands. */
function bringOver() {
  const more = game.supplies - had, { dock, size } = game.place;
  had = game.supplies;
  if (!counted(game) || more <= 0 || $("stock").hidden) return;
  onTheWay += more;
  feel.fly({
    x: (dock.x - view.cam) * size, y: (dock.y - 18) * size, html: `${stockIcon(game)}<b>+${more}</b>`, to: $("stock"),
    then() {
      onTheWay = Math.max(0, onTheWay - more);
      sounds.crate();
      if (game.mode === "play") showStock();
    },
  });
}
let done = []; // the feats of this night
let won = false;

/** What each thing that happened says, shows and sounds like. */
const tell = {
  dark() {
    feel.noCard();
    showTop();
  },
  /** The night is over. Only another press makes it go faster: whoever was still leading a boat would miss him going home. */
  bed() {
    letGo();
    say("");
    showTop();
    if (calm.matches) isThere(game);
  },
  /** He's in bed, or at his door, and something is out there that comes tomorrow. Without its pictures it comes unannounced, and gets its intro then. */
  sees({ who }) {
    if (!meets.sees(game, who, () => afterIt(game))) game.keeper.awake = false;
  },
  veiled: fogComes,
  dry: () => say(`There's no oil left, so the light keeps going out.\n${game.tools.oil ? "Pour in the spare oil." : "The next boat brings more."}`),
  taken({ lost, x, y }) {
    sounds.dull();
    if (lost && counted(game)) later(350, () => view.burst("overboard", x - 8, y + 2));
    if (told.includes("dock")) return;
    told.push("dock");
    say(TAKEN);
  },
  bubble() {
    sounds.bubble();
    if (!game.tamed) hintAt("stew");
  },
  hungry: () => hintAt("pie"),
  tick({ left, x, y }) {
    sounds.tick(left);
    if (x) view.burst("crumbs", x, y);
  },
  fed({ x, y, kaiju }) {
    sounds.munch();
    view.burst("crumbs", x, y - 8);
    say(kaiju ? PIE.kaiju(game) : PIE.fed);
  },
  boom(one) {
    const { x, y, kegs } = one;
    sounds.blast(false);
    if (one.pirates) sounds.cheer();
    feel.hit(5);
    view.burst("blast", x, y);
    view.burst("crumbs", x, y - 8);
    say(boomWords(one) + (kegs ? ` ${leftKeg()}` : ""));
  },
  poured({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say(STEW.landed(game));
  },
  surfaced({ big, x, y }) {
    sounds.roar(big);
    feel.hit(big ? 2.2 : 1.4);
    view.burst(big ? "bigsplash" : "splash", x, y);
  },
  ship() {
    sounds.horn();
    say("Your ship home is out there. Get it to the dock.");
  },
  load({ load }) {
    sounds.ding();
    say(load === "food" ? FOOD_BOAT.out : LOADED.out(UPGRADES[load]));
  },
  guest({ who }) {
    sounds.ding();
    // The pirate was on a ship that was just wrecked, if there was one.
    say(game.pirates.some((ship) => ship.sunk) && FOLK[who].again ? FOLK[who].again : FOLK[who].seen);
  },
  driftedOff: ({ who }) => say(isGone(who)),
  docked({ load, net, crews, ferry, who, guests, dropped }) {
    view.cheer();
    sounds.bell(++nth);
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    bringOver();
    showTop();
    if (ferry) return say("Your ship home is in. You can sail in the morning.");
    if (guests.length) return movedIn(guests, bringing(who || load ? 0 : 1, crews + guests.length, dropped));
    if (load) {
      const { dock, size } = game.place;
      feel.fly({ x: (dock.x - view.cam) * size, y: (dock.y - 18) * size, html: UPGRADE_ICONS[load] ?? DINNER_ICONS[load], to: $("say"), then() {} });
      return say(load === "food" ? FOOD_BOAT.isIn(game) : LOADED.isIn(UPGRADES[load]));
    }
    if (counted(game)) return say(`${net ? "The fishing boat" : "A boat"} is in, with ${bringing(1, crews, dropped)}.${net >= 1 && has(game, "nets") ? "\nIts catch got your tools back." : net && !crews && !(game.oily && net < 1) ? "\nIts fish are worth extra oil." : crews ? "\nThe sailors it picked up saved some of them." : ""}`);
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
    say("The nets are full. Bring the fishing boat in.");
  },
  boarded({ x, y }) {
    sounds.ding();
    view.burst("boarded", x, y - 6);
  },
  aboard({ kind, who }) {
    sounds.rope();
    if (who) return say(isAboard(who));
    say(`The sailors are on ${kind ? "your rescue boat" : "the boat"}. Bring it in${counted(game) ? " with the supplies they saved" : ", and the one they lost won't count"}.`);
  },
  rescued({ crews, guests }) {
    view.cheer();
    sounds.bell(++nth);
    view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
    bringOver();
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
    feel.hit(2.5);
    view.burst("wreck", x, y);
    say(`Your ${kind === "decoy" ? "decoy" : UPGRADES[kind].name.toLowerCase()} hit the rocks. There were no supplies on it.${guests.length ? isAfloat(guests) : adrift ? " Get another boat to the sailors." : ""}`);
  },
  scared({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say("You scared the sea monster away.");
  },
  singing: () => say((game.eased.sirens && sirens().quiet) || sirens().singing),
  letGo({ x, y }) {
    sounds.horn();
    view.burst("boarded", x, y - 6);
    say("The pirates caught a boat, and let it go. They won't do that again tonight.");
  },
  note: () => sounds.note(),
  sirensGone({ x, y }) {
    sounds.splash();
    view.burst("splash", x, y);
    say(sirens().gone);
  },
  wrecked({ by, load, ferry, who, x, y, adrift, guests }) {
    sounds.crash();
    feel.hit(3, true);
    if (by === "ice") sounds.crack();
    view.burst(by === "monster" || by === "squid" ? "splash" : "wreck", x, y);
    const boat = ferry ? "your ship home" : who ? `${nameOf(who).replace("The", "the")}'s boat` : load ? `the ${withLoad(load)}` : "a boat", hit = ferry ? "Your ship home" : who ? `${nameOf(who)}'s boat` : load ? `The ${withLoad(load)}` : "A boat";
    const how = { rocks: `${hit} hit the rocks.`, monster: `A sea monster sank ${boat}.`, pirates: `Pirates sank ${boat}.`, squid: `Squid pulled ${boat} under.`, kaiju: `The kaiju sank ${boat}.`, sirens: `The sirens drew ${boat} onto the rocks.`, dynamite: `The dynamite sank ${boat}.`, pie: `Your pie sank ${boat}.`, ice: "A boat hit the ice.", berg: "A boat hit an iceberg.", whale: "A killer whale sank a boat." }[by];
    say(how + andAfloat(guests, adrift));
  },
  blast({ big, x, y, rocks, sirens, monsters, pirates, kegs, more }) {
    sounds.blast(big);
    feel.hit(big ? 7 : 5);
    view.burst(big ? "bigblast" : "blast", x, y);
    if (big) for (const rock of rocks) view.burst("rubble", rock.x, rock.y);
    const what = rocks.length > 1 ? `You blew up ${rocks.length} rocks.` : sirens ? "You blew up the sirens' rock." : rocks.length ? "You blew up a rock." : monsters ? "You blew up a sea monster." : pirates > 1 ? `You blew up ${pirates} pirate ships.` : pirates ? "You blew up the pirates." : "The dynamite went off.";
    say(what + (more && !oneNight() ? " With so few left, more pirates come from tomorrow on." : "") + (kegs ? ` ${leftKeg()}` : ""));
  },
  collided({ load, ferry, x, y, adrift, guests }) {
    sounds.crash();
    feel.hit(3.5, true);
    view.burst("wreck", x - 4, y);
    view.burst("wreck", x + 4, y);
    say(`${ferry ? "Your ship home hit another boat, and both sank." : "Two boats hit each other and sank."}${load ? ` One had the ${load === "food" ? "food" : "upgrade"}.` : ""}${andAfloat(guests, adrift)}`);
  },
  second: () => game.night === 2 && say("If two boats hit each other, both sink.\nBring in one at a time."),
  piratesWrecked({ by, x, y, loot, keg }) {
    sounds.crash();
    sounds.cheer();
    feel.hit(2);
    view.burst(by === "rocks" ? "wreck" : "splash", x, y);
    showTop();
    const got = by !== "rocks" ? "" : loot ? ` Their treasure got you ${GIFTS[loot]}.` : has(game, "loot") && game.looted === 1 && !keg ? " One more, and you get their treasure." : "";
    say(({ monster: "A sea monster sank the pirates.", squid: "Squid pulled the pirates under." }[by] ?? "You wrecked the pirates.") + got + (keg ? ` ${leftKeg()}` : ""));
  },
  morning(one) {
    const { waited, loads, pirates, drowned, gifts, ship, adrift } = one, lines = [];
    if (waited) lines.push(`${waited === 1 ? "One" : "Two"} waited at your lightship.`, ...loads.map((id) => (id === "food" ? FOOD_BOAT.waited : LOADED.waited(UPGRADES[id]))));
    if (pirates) lines.push(`${many(pirates, "pirate ship")} sank.`);
    if (drowned) lines.push("Some sailors drowned.");
    if (adrift.length) lines.push(isGone(adrift[0]).split(". ")[0] + ".");
    if (gifts.length) lines.push(has(game, "box") ? "Your tools are ready again." : `A boat left you ${GIFTS[gifts[0]]}.`);
    if (counted(game)) lines.push(...(canStay(game) ? (game.night === 2 ? ["When your supplies run out, it's over."] : []) : ["There aren't enough supplies left to stay."]));
    else if (game.lost && !game.endless) lines.push(`Lose ${many(MOST_LOST - game.lost, "more boat")} and it's over.`);
    if (ship) lines.push(ship === "in" ? "Your ship is in. You can sail home from the dock." : `Your ship home sank.${oneNight() ? "" : " Another one comes tonight."}`);
    // On the test page the next night is set up too, but a ship that's in can be sailed home first.
    if (oneNight()) Object.assign(game, { offer: [], forecasts: [], day: null });
    else checkpoint();
    const next = ship === "in" ? ["Go on", toShip] : oneNight() ? null : game.day ? ["Start the day", openDay] : [`Start night ${game.night}`, () => goDark(calm.matches ? 0 : DUSK)];
    // Long enough to see the sun come up.
    const tally = nightTally(game, one, before, lines);
    if (game.kaiju) tally.title = "You beat the kaiju";
    later(900, () => count(tally, next ? [next] : tryNext()));
  },
  home({ nights, found }) {
    keep();
    sounds.home();
    won = true;
    film(farewell(), () => finish("You sailed home", [`You kept the light for ${many(nights, "night")}.`, ...(game.homes > 1 ? [`You've sailed home ${game.homes} times.`] : ["Somebody else has the light now."])], found));
  },
  over({ longest, found }, why = counted(game) ? ["You ran out of supplies.", `Night ${game.night} needed ${needs(game)}, and you had ${game.supplies}.`] : ["You lost three boats."]) {
    keep();
    sounds.over();
    finish("Game over", why, found, { nights: game.night, longest: longest && !testing, word: "You got to night" });
  },
};
if (icy) Object.assign(tell, iceTell({ game, say, sounds, view, feel, keep, finish }));
// Whoever turns up for the first time gets an intro (debuts.js). In the game that's once, ever, and on the test page once until it's opened again, on nights when it's asked for.
let introduces = !testing, seen = [], holding = 0; // `holding` is for how long tonight's has been waiting for its pictures, and 0 when there's none
const SAID = "said ", PICTURES = 2.5; // who was only explained in words in this run, in `told`, and how many seconds a night waits for the pictures at most
/** Who has had theirs: ever, or on the test page since a night was picked there. */
const introduced = () => (logs ? log.introduced : seen);
/** What the rules go by: nobody is new to somebody who wants no intros. */
const knows = () => void (game.met = meets && introduces ? [...introduced(), ...told.filter((one) => one.startsWith(SAID)).map((one) => one.slice(SAID.length))] : null);
function meet(who) {
  introduced().push(who);
  if (logs) saves.keepLog(log);
  knows();
}
/** What goes on while only the player is looking (eve.js). */
const heard = (what, { x, y }) => ({
  out: sounds.latch, horn: sounds.farHorn, spots: sounds.spots, bubble: sounds.bubble, note: sounds.note, thuds: () => sounds.thuds(0.6), swells: sounds.rumble,
  surfaced: () => (sounds.splash(), view.burst("splash", x, y)), under: () => (sounds.splash(), view.burst("splash", x, y)), dives: () => (sounds.splash(), view.burst("splash", x, y)),
  rises: () => (sounds.surge(), view.burst("bigsplash", x, y)),
})[what]();
const meets = icy ? null : makeMeets(closeUp, nameTag, (one) => view.draw(one, null), { meet, heard });
/** The pictures for whoever has theirs as the next night starts, as soon as that's known. */
function comesSoon() {
  knows();
  meets?.load(game, debutOf(game, comesTonight(game)));
}
/** Shows tonight's new one before anything else happens. Answers whether the night has to wait. Without the pictures it's said in words, and that's enough for this run. */
function opens(dt) {
  if (!holding || game.dusk || game.mode !== "play") return false;
  if (meets.opens(game, () => sea.focus({ preventScroll: true }))) holding = 0;
  else if ((holding += dt) > PICTURES) {
    const { debut } = game, words = owed;
    [holding, owed] = [0, null];
    told.push(SAID + debut);
    knows();
    if (words) say(words);
    else if (debut === "load") tell.load(game.load && { load: game.load.id });
    else if (debut in FOLK) tell.guest({ who: debut });
  }
  return true;
}
const first = (id) => !told.includes(id) && told.push(id) > 0;
if (!icy) Object.assign(tell, kaijuTell({ game, say, sounds, view, feel, finish, closeUp, nameTag, tell: { ...tell }, first, met: introduced, meet }));
// Only on the test page so far.
if (testing) Object.assign(tell, squidTell({ game, say, sounds, view, feel, first }), puffinTell({ say, sounds, first }));

// ===== Starting and stopping =====
let waits = 0;
/** Unless something else has begun by then. */
function later(ms, act) {
  const mine = ++waits;
  setTimeout(() => mine === waits && act(), ms);
}
const paint = () => (logs && !game.village ? log.paint : undefined);
const fitView = () => view.fit(game.place, paint(), game.broken, game.keepsakes?.pattern);
/** One of the long scenes, and then what comes after it, right away if there's nothing to show. */
function film(scene, after) {
  if (!scene) return after();
  $("top").hidden = true;
  closeUp.prepare(scene);
  closeUp.show(scene, null, after) || after();
}
/** For the keeper who has gone on board, or who still might when it's `early`. The icy sea has another lighthouse. */
const farewell = (early = 0) => (icy ? null : goodbye({ coat: coatOf(game, 1 - early), next: coatOf(game, -early), paint: paint(), keepsakes: game.keepsakes }));
/** Whatever was going on is put away, and it's evening on the island again, with nobody playing. */
function clear() {
  waits++;
  letGo();
  if (day.isOpen) day.quit();
  village?.evening.close();
  sheets.closeAll();
  menu.hide();
  closeUp.quit();
  feel.noCard();
  $("offer").hidden = true;
  free = going = paused = won = hinted = false;
  [onTheWay, done, owed, holding] = [0, [], null, 0];
  for (const key of Object.keys(game)) delete game[key];
  Object.assign(game, fresh());
  fitView();
  say("");
  showHeld();
}

/** The title, with the village. What the game was before that is arcade mode (the owner's choice, 2 January 2027), and nothing goes from one to the other. */
function showMenu() {
  if (icy) return showArcade();
  clear();
  game.broken = [];
  fitView();
  const { kept } = village, lives = kept?.people.length;
  village.load();
  menu.show({
    title: "Lighthaus", paint: log.paint, words: lives ? `${lives > 1 ? `${lives} people live` : `${PEOPLE[kept.people[0]].name} lives`} on the island with you.` : "You have the island to yourself.",
    buttons: [
      ...(kept ? [[`Continue ${kept.part} ${kept.night}`, () => startVillage(kept)], ["Restart", askVillage]] : [["Play", () => startVillage()]]),
      ["Arcade", showArcade],
      ["Settings", () => openSettings(sheets, { sounds, erase })],
    ],
  });
  showTop();
}
function askVillage() {
  const sheet = sheets.open({
    name: "ask", title: "Start a new village?", html: "<p>Everybody on this island will be gone.</p>",
    buttons: [["Start a new village", () => startVillage()], ["Keep this one", () => sheet.close(), "ghost"]], back: () => sheet.close(),
  });
}
/** Runs: supplies, upgrades, and a ship home after the kaiju. */
function showArcade() {
  clear();
  // A run that can be gone on with shows how it left the lighthouse.
  if (run && !icy) {
    game.broken = run.broken;
    fitView();
  }
  const { best, homes } = lasting, words = icy ? ICE_WORDS : `Keep the light for ${LAST_NIGHT} nights to sail home.`;
  const record = homes ? `You've sailed home ${homes > 1 ? `${homes} times` : "once"}.` : best > 1 ? `Your longest run got to night ${best}.` : "";
  menu.show({
    title: icy ? ICE_TITLE : "Arcade mode", words: record || words,
    buttons: [
      ...(run ? [[run.ship ? "Continue" : `Continue ${run.island.day ? "day" : "night"} ${run.night}`, goOn], ["New run", askNew]] : [["Play", newRun]]),
      ...(logs && (log.runs || homes || best) ? [["Log", () => openLog(sheets, { log, kept: lasting, sounds, looks, island: () => daylightFor(game.place, paint(), []) })]] : []),
      icy ? ["Settings", () => openSettings(sheets, { sounds, erase })] : ["Back", showMenu],
    ],
  });
  showTop();
  if (logs && isFirst(log, lasting)) closeUp.prepare(opening);
}
/** Another coat, hat or paint was picked in the log. */
function looks() {
  saves.keepLog(log);
  game.coat = log.coat;
  game.keepsakes = keepsakesIn(log, lasting.keepsakes);
  fitView();
  menu.paint(log.paint);
}
function erase() {
  saves.erase();
  Object.assign(log, saves.log());
  [run, lasting] = [null, saves.kept()];
  showMenu();
}

function askNew() {
  const sheet = sheets.open({
    name: "ask", title: "Start a new run?", html: `<p>The one you're on got to night ${run.night}. It will be gone.</p>`,
    buttons: [["Start a new run", newRun], ["Keep it", () => sheet.close(), "ghost"]], back: () => sheet.close(),
  });
}
function newRun() {
  introduces = true;
  const first = logs && !log.welcomed, opens = first && isFirst(log, lasting);
  clear();
  dropRun();
  told = [];
  if (opens) return film(opening, () => begins("clear", first));
  // Nothing has begun until there's a lens in the lamp.
  if (canPick(game.broken) && !icy) {
    $("top").hidden = true;
    return showLenses(sheets, (id) => begins(id, first));
  }
  begins("clear", first);
}
function begins(lens, first) {
  game.lens = lens;
  hinted = logs && !log.boats && !lasting.homes && lasting.best < 2 && !isWarning(game);
  jot({ what: "began" });
  checkpoint();
  showTop();
  const arrive = () => {
    showTop();
    goUp();
  };
  const look = () => {
    $("top").hidden = true;
    showRuin(sheets, game.broken, arrive);
  };
  const next = game.broken.length ? look : arrive;
  if (!first) return next();
  $("top").hidden = true;
  openLetter(sheets, sounds, WELCOME, "Look around", () => {
    log.welcomed = true;
    saves.keepLog(log);
    next();
  });
}
/** He walks to the lighthouse by himself, and it gets dark. */
function goUp() {
  comesSoon();
  $("night").textContent = `Night ${game.night}`;
  if (calm.matches) return goDark(0);
  going = true;
  walkTo(game, game.place.doors.lighthouse, game.place.top);
  sea.focus({ preventScroll: true });
}
/** Goes on with the run that was kept. */
function goOn() {
  introduces = true;
  const was = run;
  clear();
  told = was.told;
  takeUp(game, was);
  fitView();
  if (was.ship) toShip();
  else if (game.day) openDay();
  else goUp();
}
/** In the morning, with a ship in: he can walk to it, or to the lighthouse. */
function toShip() {
  free = true;
  tellAshore(`Night ${game.night - 1} is over`, ["Your ship is in. Sail home from the dock.", ...(canStay(game) ? [] : ["There aren't enough supplies left to stay."])]);
  showHeld();
  sea.focus({ preventScroll: true });
}

/** Before he sails home he leaves something behind (keepsakes.js), and it's seen before he goes. `ids` are the ones he can pick from. */
function leaveSomething(ids) {
  letGo();
  showKeepsakes(sheets, ids, daylightFor(game.place, paint(), []), paint(), (id) => {
    leaveBehind(game, id);
    game.keepsakes.fell = { id, at: pace.time };
    setup?.keepThem(game.keepsakes);
    fitView();
    free = false;
    sounds.ding();
    const { x, y } = keepsakeAt(id, game.place), { name, says } = wordsFor(id);
    tellAshore(name, [says]);
    setTimeout(() => view.burst("cheer", x, y), calm.matches ? 0 : 400);
    later(2600, () => leaveOrStay(true));
  });
}

/** With a ship in, home from the dock, or another night from the lighthouse. `left` is whether he has left something behind already. */
function leaveOrStay(left = false) {
  const goes = isAt(game) === "dock", ids = goes && !left && !icy ? offerKeepsakes(game) : [];
  if (ids.length) return leaveSomething(ids);
  if (!(goes ? goHome(game) : isAt(game) === "lighthouse" && stay(game))) return;
  sounds.horn();
  if (goes) {
    // Kept right away, for a page that's closed on the way.
    keep();
    if (logs) log.pattern = game.keepsakes.pattern, saves.keepLog(log);
    dropRun();
    free = false;
    if (!icy) closeUp.prepare(farewell());
    view.cheer(LEAVING);
    tellAshore("Sailing home", ["Somebody else has the light now."]);
  } else {
    tellAshore($("night").textContent, ["The ship left without you.", "Another one comes tonight."], jot({ what: "stayed" }));
    if (oneNight()) return setUpAgain();
    checkpoint();
  }
  showHeld();
  // For anyone who has asked for less that moves, it's just gone.
  if (calm.matches) while (game.boats.some((b) => b.leaving)) for (const one of step(game, 0.05)) happen(one);
}

function begin() {
  if (!canWalk()) return;
  if (shipIsIn(game)) return leaveOrStay();
  if (isAt(game) === "lighthouse" && game.day) openDay();
}
const fishing = testing ? makeFishing(sea) : null;
/** From a day to the night. The day's window is already where the night has it. */
function fromDay() {
  view.look(0);
  goDark(calm.matches ? 0 : DUSK);
}
const usualDay = makeDay({
  fishing, game, sea, sounds, calm, say, paint, noted: jot,
  repaired(what) {
    lasting.broken = lasting.broken.filter((id) => id !== what);
    fitView();
  },
  askForecast: showForecasts, night: fromDay,
  changed() {
    keep();
    checkpoint();
    showStock();
    // It can be a boat of his own.
    comesSoon();
  },
});
// With days of its own.
const village = !icy ? makeVillage({
  game, sea, sheets, sounds, calm, paint, view, feel, say, tell, openDay, showTop, count, later,
  goDark: fromDay, again: () => startVillage(), leave: testing ? setUpAgain : showMenu, leaves: testing ? "Pick another night" : "Title screen", store: testing ? null : saves.village,
}) : null;
const day = village ? village.dayOr(usualDay) : usualDay;
/** `was` is one that was kept (village.js). Nobody gets an intro with a card in it. */
function startVillage(was = null) {
  clear();
  introduces = false;
  was ? village.goOn(was) : village.start();
  fitView();
}
/** One night with a glow on the water (glow.js), on the test page, or the same kind of night without it. */
function tryGlow(glows) {
  clear();
  introduces = false;
  village.tryGlow(glows, () => tryGlow(glows));
  fitView();
}
function glowOn() {
  if (game.mode !== "play" || game.dusk || !game.glow) return;
  sounds.latch();
  say(readyGlow(game) ? GLOW.ready : GLOW.not);
}
/** The day before a night, on the whole island. */
function openDay() {
  free = false;
  letGo();
  $("start").hidden = true;
  $("offer").hidden = true;
  comesSoon();
  sounds.ding();
  day.open(view.cam);
  showTop();
  showHeld();
  sea.focus({ preventScroll: true });
}
/** The night starts, `dusk` seconds from now. */
function goDark(dusk) {
  free = going = false;
  [before, had, nth, done, owed] = [game.supplies, game.supplies, 0, jot({ what: "night" }), null];
  knows();
  startNight(game, dusk);
  holding = game.debut ? 0.001 : 0;
  // Once the night is over, somebody else may be out there.
  meets?.load(game, game.debut, eveOf({ ...game, met: game.met && [...game.met, game.debut] }));
  $("offer").hidden = true;
  showHeld();
  const { night, tonight } = game, wrong = brokenTonight(game, told);
  // Somebody's very first night starts with what to do. After that, these lines come instead of it.
  if (wrong && !hinted && !told.includes("boats")) told.push("boats");
  if (game.kaiju) closeUp.prepare(...FOES.filter((who) => !introduced().includes(who)).map((who) => scenesIn(game)[who]));
  if (!icy && game.shipAt) closeUp.prepare(farewell(1));
  if (game.kaiju && introduced().includes("kaiju")) hurry(game.kaiju);
  say((game.kaiju ? kaijuNight(game, introduced().includes("kaiju")) : null) ?? whatsLit(hinted ? null : wrong) ?? whatsTried() ?? (oneNight() ? "Guide the boats in." : tonight?.set && night > 1 ? `Tonight uses ${needs(game)} supplies.\nA boat that gets in brings ${perBoat(game)}.` : icy ? ICE_TONIGHT[night - 1] : night === LAST_NIGHT ? "The last boat tonight is your ship home. Get it to the dock." : whatsNew() ?? lightshipOut() ?? "Guide the boats in."));
  if (dusk) feel.nightCard(`Night ${night}`, icy || game.village ? [] : Object.keys(DANGERS).filter((id) => isOn(game, id) && much(game, id) > 0).map((id) => DANGER_ICONS[id]), game);
  showTop();
  sea.focus({ preventScroll: true });
}

/** The menu, while a night or a day waits. */
function pause() {
  const night = game.mode === "play";
  if (paused || sheets.isOpen || menu.isOpen || setup?.open || going || !(night || day.isOpen || free)) return;
  paused = true;
  if (night) game.mode = "pause";
  letGo();
  const on = () => {
    sheet.close();
    paused = false;
    if (game.mode === "pause") game.mode = "play";
    sea.focus({ preventScroll: true });
  };
  const lens = isBroken(game, "lens") || game.lens === "clear" ? [] : [LENS_ICONS[game.lens] + LENSES[game.lens].name], list = [...lens, ...Object.keys(game.has).map((id) => UPGRADE_ICONS[id] + UPGRADES[id].name)], kept = testing ? [] : [night ? `If you leave now, night ${game.night} starts over when you come back.` : "You can leave now and go on from here later."];
  const sheet = sheets.open({
    name: "pause", title: "Paused", back: on,
    html: `<p>${[`It's ${night ? "night" : "day"} ${game.night}, and you've brought in ${many(game.saved, "boat")}.`, ...kept].join("\n")}</p>${list.length ? `<div class="names">${list.map((one) => `<span>${one}</span>`).join("")}</div>` : ""}`,
    buttons: [["Keep going", on], ["Settings", () => openSettings(sheets, { sounds }), "ghost"], testing ? ["Pick another night", setUpAgain, "ghost"] : ["Title screen", showMenu, "ghost"]],
  });
}
function setUpAgain() {
  clear();
  setup.show();
}
/** The buttons after a night on the test page. */
const tryNext = () => (won ? [["Sail home again", () => (clear(), setup.sailHome())], ["Pick another night", setUpAgain, "ghost"]] : game.kaiju ? [["Fight again", () => (clear(), setup.again())], ["Pick another night", setUpAgain, "ghost"]] : [["Pick another night", setUpAgain]]);

/** How it went, on a panel. Each button closes it, and does what it says. */
function count(what, buttons) {
  $("top").hidden = true;
  const sheet = showTally(sheets, sounds, { ...(game.oily ? { ...what, icon: stockIcon(game), before: what.before?.map(inOil), lines: what.lines.map(inOil), rows: what.rows.map((row) => ({ ...row, word: inOil(row.word) })) } : what), feats: done, buttons: buttons.map(([words, act, kind]) => [words, () => {
    sheet.close();
    act();
  }, kind]) });
  done = [];
}
/**
 * How a run went, on a panel of its own, and its buttons wait a moment: the keeper could walk right away, and somebody who was still leading a boat walked
 * him off with the next press, and only saw from that that the run was over (the owner's point, 28 December 2026).
 */
function finish(title, lines, found, { nights, word, longest = false, happy = won } = {}) {
  letGo();
  dropRun();
  won = happy;
  showTop();
  $("top").hidden = true;
  const again = testing ? tryNext() : [["Play again", newRun], ["Title screen", showMenu, "ghost"]];
  later(won ? 700 : 1200, () => count({ ...runTally(game, { title, lines, nights, word, longest, run: logs ? log.run : null }), name: "ended", found }, again));
}

function use(tool) {
  if (game.mode !== "play" || game.dusk || !game.tools[tool]) return;
  const words = TOOL_WORDS[tool], own = tool === "boat" && nextSpecial(game);
  if (THROWS[tool]) return hold(tool);
  if (own && isFighting(game)) return say(AFTER_IT);
  if (!useTool(game, tool)) return say(words.couldnt);
  jot({ what: "used" });
  if (own && own === game.debut) meets.named(game, own);
  sounds[{ bell: "toll", boat: "rope" }[tool] ?? tool]();
  say(own ? (own === "dynamite" && isDragged(game, { kind: own }) ? DYNAMITE.out : (isWarning(game) && STILL_LED[own]) || OWN_BOATS[own]) : words.did);
  showTop();
}

/** The keeper takes a dinner in his hands, and the next tap throws it there (the owner's idea, 31 December 2026, over leftovers that landed where the light was last). */
const isHolding = () => game.mode === "play" && !!game.holds;
function hold(what) {
  game.holds = game.holds?.what === what ? null : { what, at: null };
  if (!told.includes(what)) told.push(what);
  sounds.latch();
  say(game.holds ? THROWS[what].held(game) : THROWS[what].kept);
  showTop();
}
/** That there's something to throw, once a run, when there's somebody to throw it to. */
function hintAt(what) {
  if (!game.tools[what] || game.holds || told.includes(what)) return;
  told.push(what);
  say(THROWS[what].coming(game));
}
function throwIt(at) {
  const { what } = game.holds;
  if (!useTool(game, what, at)) return say(THROWS[what].couldnt(game));
  game.holds = null;
  jot({ what: "used" });
  sounds.huck();
  say("");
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
let held = false, holder = null, finger = null; // the finger that holds the light, or that the keeper walks to, and where it is
const keys = new Set();
let threw = false; // with the space bar, which doesn't turn the light on before it has been let go
function letGo() {
  held = false;
  if (game.row) game.row.going = false;
  keys.clear();
}
/** Where that is in the game. */
const pointed = (e) => ({ x: e.clientX / game.place.size + view.cam, y: e.clientY / game.place.size });
const aimAt = (e) => {
  // A finger covers what's under it, so the light goes a little above.
  const above = e.pointerType === "touch" ? 34 : 0;
  game.aim.x = pointed(e).x;
  game.aim.y = (e.clientY - above) / game.place.size;
};
/**
 * With the keeper in the boat, holding the water is rowing there, wherever the press is, and a short tap on his own boat waves the lantern. When any press on the
 * boat waved, one that went on to drag didn't row, and it felt like the boat wasn't his to control (the owner, 2 January 2027).
 */
const WAVES_AT = 12, TAP = 250, SLIPS = 10;
let tapped = null; // a press on his own boat that may still turn out to be a tap
const rowTo = (e) => void Object.assign(game.row.to, pointed(e));
function pressBoat(e) {
  const at = pointed(e), { mine } = game.row;
  tapped = Math.hypot(at.x - mine.x, at.y - 3 - mine.y) < WAVES_AT ? { since: e.timeStamp, x: e.clientX, y: e.clientY } : null;
  game.row.going = true;
  rowTo(e);
}
sea.addEventListener("pointerdown", (e) => {
  if (paused || menu.isOpen || sheets.isOpen || setup?.open) return;
  e.preventDefault();
  // Another finger can hold the light meanwhile. This one doesn't turn it on, or it would bring the boats along.
  if (isHolding()) return throwIt(pointed(e));
  held = true;
  holder = e.pointerId;
  finger = { x: e.clientX, y: e.clientY };
  if (day.isOpen) day.press(e);
  else if (canWalk()) walkTo(game, pointed(e).x, pointed(e).y);
  else if (game.mode === "play" && game.row) pressBoat(e);
  else if (game.mode === "play") {
    aimAt(e);
    game.pressed = pointed(e);
  }
  sea.focus({ preventScroll: true });
  try { sea.setPointerCapture(e.pointerId); } catch {}
});
sea.addEventListener("pointermove", (e) => {
  if (held && e.pointerId === holder) finger = { x: e.clientX, y: e.clientY };
  if (game.row) {
    if (held && e.pointerId === holder && game.row.going) rowTo(e);
  } else if (game.mode === "play" && (held ? e.pointerId === holder : e.pointerType === "mouse")) aimAt(e);
  if (isHolding() && e.pointerType === "mouse") game.holds.at = pointed(e);
  if (canWalk() && held) walkTo(game, pointed(e).x, pointed(e).y);
});
for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) sea.addEventListener(end, (e) => {
  if (e.pointerId !== holder || !held) return;
  held = false;
  if (game.row) game.row.going = false;
  if (game.row && tapped && e.type === "pointerup" && e.timeStamp - tapped.since < TAP && Math.hypot(e.clientX - tapped.x, e.clientY - tapped.y) < SLIPS) wave(game);
  tapped = null;
  if (day.isOpen) day.letGo(e.type === "pointerup");
});
sea.addEventListener("contextmenu", (e) => e.preventDefault());

const MOVES = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], " ": [0, 0] };
const MOVES_ONLY = Object.keys(MOVES).filter((key) => key !== " ");
const named = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
/** The arrows go from one button to the next. */
function nextButton(e, by) {
  const all = [...(sheets.isOpen ? $("sheets").lastElementChild : $("menu")).querySelectorAll("button:not(:disabled), input")], at = all.indexOf(document.activeElement);
  if (e.target.tagName === "INPUT" && MOVES[e.key][0]) return;
  e.preventDefault();
  all[(at + by + all.length) % all.length]?.focus();
}
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  wakeSound();
  const key = named(e);
  if (key === "m" && !e.repeat) return setQuiet(!isQuiet());
  if (sheets.isOpen || menu.isOpen) {
    // A key that was already down when the panel came up doesn't press its button.
    if (e.repeat && e.target.tagName === "BUTTON" && !e.key.startsWith("Arrow")) e.preventDefault();
    if (key === "Escape" && !e.repeat) sheets.back();
    if (key.startsWith("Arrow")) nextButton(e, MOVES[key][0] + MOVES[key][1]);
    return;
  }
  if (setup?.open || going) return;
  if (key === "Escape" && isHolding()) return hold(game.holds.what);
  if (key === "p" || (key === "Escape" && !(day.isOpen && day.key(key)))) return pause();
  if (forecastSince && game.forecasts[key - 1]) return takeForecast(game.forecasts[key - 1]);
  if (day.isOpen && !MOVES_ONLY.includes(key)) {
    // A button that has the focus is pressed by the browser.
    if (!(e.target.tagName === "BUTTON" && (key === " " || key === "Enter")) && !e.repeat && day.key(key)) e.preventDefault();
    return;
  }
  if (isAshore() && (key === " " || key === "Enter") && e.target.tagName !== "BUTTON" && !(key === " " && game.mode === "sailing")) {
    e.preventDefault();
    if (!e.repeat) begin();
    return;
  }
  if (key === "g" && !e.repeat) return glowOn();
  if (TOOLS[key - 1]) {
    use(TOOLS[key - 1]);
    if (isHolding()) game.holds.at ??= { ...game.aim };
    return;
  }
  if (MOVES[key] && !(key === " " && e.target.tagName === "BUTTON")) {
    e.preventDefault();
    if (key === " " && isHolding()) return void (e.repeat || ((threw = true), throwIt(game.holds.at ?? game.aim)));
    // One that's still down from before doesn't hurry him to bed.
    if ((key === " " && threw) || (e.repeat && game.keeper.bed)) return;
    keys.add(key);
    // Between nights, up and down turn him around instead (island.js).
    const [, down] = MOVES[key];
    if (down && day.isOpen) day.look(down < 0);
    else if (down && canWalk()) game.keeper.away = down < 0;
  }
});
addEventListener("keyup", (e) => {
  keys.delete(named(e));
  if (named(e) === " ") threw = false;
});
// Only a night can't wait.
const away = () => (letGo(), game.mode === "play" && pause());
addEventListener("blur", away);
document.addEventListener("visibilitychange", () => document.hidden && away());
addEventListener("pointerdown", wakeSound, true);
main.addEventListener("click", (e) => e.target.closest("#menu button, #sheets button, #start") && sounds.press());

$("start").addEventListener("click", begin);
$("pause").innerHTML = ICONS.pause;
$("pause").addEventListener("click", pause);
$("kit").innerHTML = TOOLS.map((tool) => `<button id="use-${tool}" aria-label="${TOOL_WORDS[tool].name}: ${TOOL_WORDS[tool].does}" title="${TOOL_WORDS[tool].does}"><span class="sq">${ICONS[tool] ?? ""}</span>${TOOL_WORDS[tool].name}</button>`).join("");
$("kit").insertAdjacentHTML("beforeend", `<button id="use-glow" aria-label="${GLOW.name}: ${GLOW.does}" title="${GLOW.does}" hidden><span class="sq">${ICONS.glow}</span>${GLOW.name}</button>`);
press($("use-glow"), () => (glowOn(), sea.focus({ preventScroll: true })));
for (const tool of TOOLS) press($(`use-${tool}`), () => {
  use(tool);
  sea.focus({ preventScroll: true });
});
// ===== The clock =====
const met = new WeakSet(); // the boats that have seen the light
function happen(one) {
  done.push(...jot(one));
  tell[one.what]?.(one);
}
let worry = 0;
/** The music gets closer as soon as something else does, and takes a while to calm down. */
function hear(dt) {
  const much = dangerOf(game), at = day.isOpen, light = at ? 1 : menu.isOpen || going ? 0.5 : game.dusk ? (0.5 * game.dusk) / DUSK : game.dawn ?? 0;
  if (!paused) worry += (much - worry) * Math.min(1, dt * (much > worry ? 3 : 0.7));
  const tune = closeUp.tune;
  duck(tune ? 1 : closeUp.isOpen ? 0 : paused || village?.evening.isOpen ? 0.35 : 1, paused ? 0.25 : 0.02);
  playMusic(tune ?? (setup?.open ? null : sceneOf(game, { day: at, title: menu.isOpen, won })), worry);
  playAmbience(dt, { day: light, wind: Math.min(1, Math.abs(game.wind) / 3.4), fire: village?.evening.fire || (at ? day.fire : 0), shore: at && day.shore });
}

/** With the keys, the boat rows the way the arrows point, and Space waves. */
let keyed = false;
function steer() {
  if (keys.has(" ")) wave(game);
  let x = 0, y = 0;
  for (const key of keys) (x += MOVES[key][0]), (y += MOVES[key][1]);
  const { mine, to } = game.row;
  if (x || y) Object.assign(to, { x: mine.x + x * 30, y: mine.y + y * 24 });
  if (x || y || keyed) game.row.going = !!(x || y) || held;
  keyed = !!(x || y);
}
/** What happened out in the boat, and how it ended. */
function rowed({ what }) {
  if (!what.startsWith("row")) return;
  if (what === "rowKnock") return sounds.crash(), say(ROW_SAYS.rowKnock);
  if (what === "rowFound") return sounds.ding(), say(ROW_SAYS.rowFound(LOST));
  if (what === "rowSunk") sounds.crash();
  else sounds.ding();
  const { title, line } = ROW_ENDS[what](LOST), who = game.row.who;
  letGo();
  later(1600, () => {
    // He might have picked another night meanwhile.
    if (game.row?.who !== who || setup.open) return;
    $("top").hidden = true;
    const sheet = sheets.open({ name: "rowed", title, html: `<p>${line}</p>`, buttons: [["Row again", () => (sheet.close(), clear(), setup.again())], ["Pick another night", () => (sheet.close(), setUpAgain()), "ghost"]] });
  });
}

let last = 0;
function frame(now) {
  // A slow frame moves the game on by less, instead of letting a boat jump over a rock.
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0)), goes = paused ? 0 : feel.move(dt, game.place.size);
  last = now;
  requestAnimationFrame(frame);
  const way = () => (paused ? 0 : Math.sign([...keys].reduce((sum, key) => sum + MOVES[key][0], 0)));
  hear(dt);
  // The night waits while they look at each other, but the sea doesn't stand still.
  village?.evening.move(dt);
  if (closeUp.isOpen) {
    if (paused) return;
    if (closeUp.looks !== null) closeUp.moves(dt), view.move(closeUp.game, dt), view.draw({ ...closeUp.game, clock: closeUp.game.clock + closeUp.looks }, null);
    return closeUp.move(dt);
  }
  if (day.isOpen) {
    if (held && !paused && !sheets.isOpen) day.follow(finger.x, finger.y, dt);
    return day.move(goes, way());
  }
  if (!paused) {
    walk(game, goes, canWalk() ? way() : 0, held && canWalk());
    if (going && Math.abs(game.keeper.to - game.keeper.far) < 0.5) goDark(DUSK);
    if (game.mode === "play" && game.row) steer();
    else if (game.mode === "play") for (const key of keys) {
      // With leftovers in his hands, the keys move where those go.
      const at = game.holds ? (game.holds.at ??= { ...game.aim }) : game.aim;
      at.x += MOVES[key][0] * 95 * dt;
      at.y += MOVES[key][1] * 76 * dt;
      if (game.holds) Object.assign(at, onWater(game.place, at));
    }
    game.shining = game.mode === "play" && (!!game.row || held || (keys.size > 0 && !game.holds));
    // The sea stands still between nights for anyone who has asked for less that moves.
    // Holding on makes the ship go faster, as it does the evening.
    const happened = opens(dt) || village?.welcomes() || (isAshore() && calm.matches) || !goes ? [] : game.row && game.mode === "play" ? stepRow(game, goes) : step(game, game.mode === "sailing" && held ? goes * 4 : goes);
    view.move(game, dt);
    // Out in the boat, what the light does isn't the keeper's doing, so nothing is said about it.
    for (const one of happened) game.row ? rowed(one) : happen(one);
    nameTag.move(game, dt, view.cam);
    for (const boat of game.boats) if (boat.seen && !met.has(boat)) {
      met.add(boat);
      if (boat.docked || game.mode !== "play") continue;
      sounds.spots();
      view.burst("spots", boat.x, boat.y - 10);
    }
  }
  if (day.isOpen) return;
  menu.move(dt, calm.matches);
  if (game.glow) $("use-glow").setAttribute("aria-pressed", game.glow.draws);
  showOil();
  showWay(game);
  showStart();
  if (hinted && game.night > 1) hinted = false;
  view.draw(game, hinted && !nth ? hintFor(game) : village?.help ?? null);
}

function start(was) {
  $("waiting").remove();
  fitView();
  // What a new version of the page was given by the one before it, on claude.ai.
  const from = cleanRun(was?.run ?? was, icy);
  if (from) run = from;
  if (testing) {
    const films = { opening: () => opening, goodbye: (keepsakes) => goodbye({ coat: "yellow", next: "teal", keepsakes }) };
    setup = tryPage($("setup"), (choice, again, fishes) => {
      introduces = choice.intros;
      [told, seen] = [[], again ? [...FOES] : []];
      setUp(game, choice);
      fitView();
      game.day ? openDay() : shipIsIn(game) ? toShip() : goDark(0);
      if (choice.row) {
        startRow(game, choice.row);
        say(ROW_SAYS.start(choice.row));
        // No oil, and nothing to press.
        $("low").hidden = true;
      } else $("low").hidden = false;
      // Without its pictures it looks as it does in the game.
      if (fishes) fishing.load().then(() => day.isOpen && day.fish());
    }, async (who, keepsakes) => {
      const scene = films[who]?.(keepsakes);
      if (!scene) {
        game.keepsakes = keepsakes;
        fitView();
        return meets.show(who, game.place, keepsakes);
      }
      await closeUp.prepare(scene);
      return closeUp.isOpen || closeUp.show(scene, null, () => {});
    }, daylightFor(game.place, paint(), game.broken), startVillage, tryGlow);
    setup.show();
    showTop();
    fishing.load();
    village.load();
    meets.prepare().then(() => closeUp.prepare(...Object.values(films).map((scene) => scene())));
  } else if (from) goOn();
  else showMenu();
  addEventListener("resize", () => {
    moveTo(game, here());
    fitView();
    menu.fit();
    closeUp.fit();
    village?.evening.fit();
    if (day.isOpen) day.fit();
    $("start").hidden = true; // It's put back in the right place.
  });
  requestAnimationFrame(frame);
}

// Only on claude.ai, where the page reloads when a new version of it is put there: that keeps the run you're on.
const hot = window.claude?.hot;
hot?.snapshot?.(() => (testing || menu.isOpen || game.village || !run ? {} : { run }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
