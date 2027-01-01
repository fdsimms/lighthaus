// The page by day: what's tapped, what it says, and what the keeper is doing right now. The rules of a day are in day.js, and what's drawn in dayview.js.
// main.js opens it in the morning and gets the page back when he goes up to the lamp.
import { much } from "./forecasts.js";
import { askFor, atCamp, brokenAt, canDo, canEase, canHelp, canMake, canRepair, CARRY, comb, doJob, isOver, isThere, JOBS, make, mustPick, parts, repair } from "./day.js";
import { faces, icons, wrecks } from "./dayart.js";
import { burrowsOf, isPuffin, spotOf } from "./dayplace.js";
import { makeDayView } from "./dayview.js";
import { boardOf, cameOf, DO, DOING, FOUND_LETTERS, PRIZES, SHORT, stillNeeds, talkOn, THINGS } from "./daywords.js";
import { CATCH, CLOSE, fishOn, pullIn, startFishing } from "./fishing.js";
import { meetSounds } from "./meetsounds.js";
import { FOLK, lineUp, nameOf, offerOf } from "./peoplewords.js";
import { closestOnPath, onPath, paceOf, pathLength } from "./island.js";
import { dinnerFor, menuOf, menuWords, stockWords } from "./oilwords.js";
import { DANGER_ICONS, DINNER_ICONS, stockIcon, UPGRADE_ICONS } from "./pictures.js";
import { atHisWork, BLOW, FIRST, hits, worksAt } from "./hammer.js";
import { FALLS, THROWS } from "./puffinart.js";
import { price, RUIN } from "./ruin.js";
import { cantRepair } from "./ruinwords.js";
import { shedBoard, slots } from "./shedboard.js";
import { UPGRADES } from "./upgrades.js";

/** Faster than on the way to the lighthouse, because it's farther. */
const SPEED = 76;
/** How long a press is before he follows it, in seconds. */
const HOLD = 0.3;
/** What the button says where something is broken, when there can be more than one thing to do. */
const PLACES = { dock: "Dock", lighthouse: "Tower" };
const between = (a, b) => a + Math.random() * (b - a), clamp = (v, low, high) => Math.max(low, Math.min(high, v));

/**
 * `say` puts words on the page, `changed` shows the supplies and keeps what there is to keep, `noted` is told what was done, and answers with the feats that
 * were, `paint` is what the lighthouse is painted in, `askForecast` puts up the two forecasts and `night` starts it. `repaired` is told when something is.
 * `fishing` is how fishing looks up close (fishingart.js), which only the test page has.
 */
export function makeDay({ game, sea, sounds, calm, say, changed, noted, paint, askForecast, night, repaired, fishing }) {
  const view = makeDayView(sea, calm), $ = (id) => document.getElementById(id);
  const bar = Object.assign(document.createElement("div"), { id: "bar", hidden: true });
  sea.parentElement.append(bar);
  let place, s = null, board = [], byKey = false, holding = null;
  /** Up on the island the words are right over the buttons, because the lighthouse goes by at the top. By the water they're up there, where there's only sky. */
  function wordsGo() {
    $("top").classList.toggle("day", !!s);
    $("top").classList.toggle("over", !!s && !s.leaving && view.feet(s).y < place.top + 3);
    $("top").style.setProperty("--bar", `${bar.offsetHeight}px`);
  }

  // ===== Beginning and ending =====
  /** `from` is where the night's window was (view.js), so that the day's starts there. */
  function open(from) {
    place = view.fit(game.place, paint(), game.broken, game.keepsakes?.pattern);
    const { far, left, away } = game.keeper;
    s = { far, to: far, dip: 0, dipTo: 0, left, away, walked: 0, stopped: true, hour: 0, scene: null, going: null, led: false, taken: [], less: [], room: CARRY, picked: 0, fetching: null, leaving: false };
    // A new day starts where the night ended, and the sun comes up.
    s.hour = hourNow() || (calm.matches ? 0 : -1);
    view.open(game, from);
    bar.hidden = false;
    board = [];
    $("night").innerHTML = `Day ${game.night}<span id="suns" role="img"></span>`;
    if (game.forecasts.length) {
      say("");
      show("");
      suns();
      return askForecast();
    }
    ready();
  }
  /** Once tonight's forecast is picked, or when there is none. `prize` is what it brought (prizes.js). */
  function ready(prize = null) {
    say(mustPick(game) ? PICK_FIRST : prize ? PRIZES[prize.kind].got(game, prize) : isOver(game) ? "The sun is going down." : game.night === 2 ? `Get ready for tonight.\nYou can do ${game.day.left} things before dark.` : game.day.guest && !game.day.done.camp ? "A rescued sailor is at the camp.\nAsk him for help." : game.oily && atCamp(game).includes("cook") && canHelp(game, "cook") ? dinnerFor(game) : `You can do ${game.day.left} things before dark.`);
    look();
    if (game.newcomers.length) welcome();
  }
  /** On the first morning of somebody who moved in: who they are, and what they do. */
  function welcome() {
    const [who] = game.newcomers, first = game.people.length === game.newcomers.length;
    sounds.ding();
    say("");
    showCard(card(faces[who], `${nameOf(who)} lives here now`, `${FOLK[who].first}${first ? "<br>Each day, somebody at the camp can help you." : ""}`, `<button class="big" data-do="next">Say hello</button>`), {
      next() {
        if (game.newcomers[0] === who) game.newcomers.shift();
        greet(who);
        changed();
        if (game.newcomers.length) return welcome();
        ready();
      },
    });
  }
  const greet = (who) => { for (let i = 0; i < 3; i++) view.heart((view.folkAt(who) ?? place.camp) - 4 + i * 4, place.top - 17, i * 0.25); };
  function close() {
    fishing?.close();
    s = null;
    wordsGo();
    bar.hidden = true;
    $("tonight").hidden = true;
    show("");
  }
  const PICK_FIRST = "There aren't enough supplies for tonight.\nPick the sunflowers before dark.";
  const hourNow = () => (isOver(game) ? 3 : 3 * (1 - game.day.left / game.day.time));

  // ===== What's on the page =====
  function suns() {
    const { left, time } = game.day;
    $("suns").innerHTML = Array.from({ length: time }, (_, i) => `<span class="${i < left ? "" : "gone"}">${icons.sun}</span>`).join("");
    $("suns").setAttribute("aria-label", `Time for ${left} more`);
  }
  /** Everything that changes when something is done. */
  function look() {
    suns();
    changed();
    const now = boardOf(game), was = Object.fromEntries(board.map(({ id, sorted }) => [id, sorted]));
    $("tonight").hidden = !now.length;
    $("dangers").innerHTML = now.map(({ id, sorted, words }) => `<li class="${sorted ? `sorted${was[id] === false ? " new" : ""}` : ""}">${DANGER_ICONS[id] ?? DINNER_ICONS[id] ?? icons[id]}<span>${words}</span></li>`).join("");
    board = now;
    boardGoes();
    choices();
  }
  /** On a tall window the board goes across, and the sun stays under it. On a wide one it's on the right, and the lighthouse stays next to it. */
  function boardGoes() {
    const { width, bottom, left } = $("tonight").getBoundingClientRect();
    view.boardAt(!width ? {} : width > innerWidth * 0.6 ? { under: bottom } : { left });
  }
  // It can get taller after that, once its letters are there.
  if (window.ResizeObserver) for (const id of ["top", "tonight"]) new ResizeObserver(() => s && place && boardGoes()).observe($(id));
  function show(html, taps = {}) {
    bar.innerHTML = stockWords(game, html);
    for (const button of bar.querySelectorAll("[data-do]")) button.onclick = () => taps[button.dataset.do]?.(button.dataset.what);
    wordsGo();
    if (byKey) bar.querySelector(".big, .make:not(:disabled)")?.focus({ preventScroll: true });
  }
  const square = (tap, what, icon, word, state = "", off = false) => `<button data-do="${tap}" data-what="${what}" class="${state}" ${off ? "disabled" : ""}><span class="sq">${icon}</span>${word}</button>`;

  /** A button for each thing there is today, or the one that starts the night. */
  function choices() {
    // Asking at the camp takes no time, so it can still be done when the day is over.
    if (isOver(game)) return show(`<div class="last">${canDo(game, "camp") ? `<button class="big plain" data-do="go">${icons.camp}Camp</button>` : ""}<button class="big" data-do="night">Start night ${game.night}</button></div>`, { night: goToLamp, go: () => walkTo(spotOf(place, "camp"), "camp") });
    const there = JOBS.filter((id) => isThere(game, id));
    show(`<div class="kit" style="--many:${there.length}">${there.map((id) => {
      const broken = brokenAt(game, id), did = !canDo(game, id) && (game.day.done[id] || RUIN[game.day.done.repair]?.at === id), shed = (id === "shed" && canDo(game, id) && game.offer.some((one) => canMake(game, one))) || broken.some((one) => canRepair(game, one));
      return square("go", id, broken.length ? wrecks[id === "dock" ? "dock" : "tower"] : icons[id], broken.length ? PLACES[id] : DO[id].short, did ? "did" : shed || (id === "garden" && mustPick(game)) ? "ready" : "", !canDo(game, id));
    }).join("")}</div>`, { go: (id) => walkTo(spotOf(place, id), id) });
  }
  const card = (icon, name, does, buttons) => `<div class="job">${icon}<div><b>${name}</b>${does}</div><div class="two">${buttons}</div></div>`;
  /** Up to where its bottom is over somebody's head, for what would be in front of him or of what he's looking at. */
  function lift(one, y) {
    one.style.translate = "";
    const by = one.getBoundingClientRect().bottom - y * place.size;
    if (by > 0) one.style.translate = `0 ${-Math.round(by)}px`;
  }
  function showCard(html, taps) {
    show(html, taps);
    // He can be on his way back up from the sand.
    const y = Math.min(view.feet(s).y, onPath(place, s.to).y), one = bar.firstElementChild;
    if (one.getBoundingClientRect().top >= (y + 2) * place.size) return;
    if (!place.wide) return lift(one, y - 26);
    // There's no room over his head on a window that isn't high, so it goes next to him.
    one.classList.add("beside");
    one.style.width = `${(Math.min(view.across(s), view.across({ ...s, far: s.to, dip: 0 })) - 9) * place.size - one.parentElement.getBoundingClientRect().left}px`;
  }
  const NOT_NOW = `<button class="quiet" data-do="not">Not now</button>`;

  /** He's there: what can he do? */
  function arrive(id) {
    holding = null;
    if (id === "night") return leave();
    if (id.startsWith("chat")) return chat(id.slice(5));
    if (s.scene || game.forecasts.length) return;
    if (id === "shed" && canDo(game, id)) return openShed();
    if (id === "camp" && !game.day.done.camp) return openCamp();
    // At the lighthouse the night can always be started, with time left or without.
    const early = id === "lighthouse" && !isOver(game) && !mustPick(game) ? `<button class="quiet" data-do="night">Start night ${game.night}</button>` : "";
    if (!canDo(game, id)) return early && (say(""), showCard(card(icons.sun, `Start night ${game.night} now?`, `You can still do ${game.day.left > 1 ? `${game.day.left} more things` : "1 more thing"} before dark.`, `<button class="big" data-do="night">Start it</button>${NOT_NOW}`), { night: leave, not: choices }));
    if (brokenAt(game, id).length) return openRepairs(id, early);
    sounds.latch();
    say("");
    const { name, does, go } = DO[id];
    showCard(card(icons[id], name, does(game), `<button class="big" data-do="start">${go}</button>${early || NOT_NOW}`), { start: () => begin(id), not: choices, night: leave });
  }

  /** Everybody at the camp, and what each of them would do today. Only one of them can be asked. */
  function openCamp() {
    sounds.latch();
    say("");
    const any = canDo(game, "camp");
    show(`<div class="makes few"><div class="head"><h2>${any ? "Who helps you today?" : "Nobody can help today"}</h2>${NOT_NOW}</div>${lineUp(game).map((who) => choice("ask", who, faces[who], nameOf(who), offerOf(game, who), canHelp(game, who) && "Ask")).join("")}</div>`, {
      not: choices,
      ask(who) {
        if (who === "sailor") return begin("camp");
        if (!canHelp(game, who)) return;
        if (who === "cook" && game.oily) return openMenu();
        greet(who);
        finish(() => askFor(game, who));
      },
    });
  }
  /** What the cook could make tonight (dinners.js). */
  function openMenu() {
    sounds.latch();
    show(`<div class="makes few"><div class="head"><h2>What should he cook?</h2>${NOT_NOW}<p>${menuWords(game)}</p></div>${menuOf(game).map(({ id, name, does, can, why }) => choice("cook", id, DINNER_ICONS[id], name, why ? `${does}<em>${why}</em>` : does, can && "Cook")).join("")}</div>`, {
      not: openCamp,
      cook(dinner) {
        greet("cook");
        finish(() => askFor(game, "cook", dinner));
      },
    });
  }
  /** What one of them says when he walks up to them. */
  function chat(who) {
    const { chat: lines } = FOLK[who];
    sounds.ding();
    s.chats = (s.chats ?? game.night) + 1;
    s.left = (view.folkAt(who) ?? 0) < s.far;
    say(lines[s.chats % lines.length]);
  }

  /**
   * One of a few to choose from. What can be had right now is bright, with `go` on it, and the rest is gray and says why it can't. They used to be told apart by
   * the color of the frame alone, and nobody saw that (the owner's point, 30 December 2026).
   */
  const choice = (tap, what, icon, name, words, go, more = "") => `<button class="make" data-do="${tap}" data-what="${what}" ${go ? "" : "disabled"}>${icon}<span><b>${name}</b>${words}</span><span class="side">${go ? `<span class="go">${go}</span>` : ""}${more}</span></button>`;
  function openShed() {
    sounds.latch();
    const can = game.offer.filter((id) => canMake(game, id)), all = [...can, ...game.offer.filter((id) => !can.includes(id))];
    const lacks = (id) => { const got = parts(game, id); return UPGRADES[id].needs.filter((_, i) => !got[i]); };
    show(`<div class="makes"><div class="head"><h2>${can.length ? "Build one of these" : "You can't build these yet"}</h2>${NOT_NOW}${!can.length && canDo(game, "beach") ? "<p>The missing parts wash up on the beach.</p>" : ""}</div>${all.map((id) => choice("make", id, UPGRADE_ICONS[id], UPGRADES[id].name, can.includes(id) ? UPGRADES[id].does : `${UPGRADES[id].does}<em>${stillNeeds(lacks(id))}</em>`, can.includes(id) && "Build", slots(id, parts(game, id)))).join("")}</div>`, { not: choices, make: (id) => { s.making = id; begin("shed"); } });
    say("");
  }

  /** Where something is broken: that, with what it costs, and whatever else can be done there. */
  function openRepairs(id, early) {
    sounds.latch();
    say("");
    const all = brokenAt(game, id), can = all.filter((one) => canRepair(game, one)), ease = canEase(game, id), cost = price(game);
    const costs = `<span class="cost" role="img" aria-label="${cost} supplies">${stockIcon(game)}${cost}</span>`;
    show(`<div class="makes few${(all.length + (ease ? 1 : 0)) % 2 ? "" : " two"}"><div class="head more"><h2>${ease ? "What now?" : can.length ? "Repair something" : "You can't repair these yet"}</h2>${early}${NOT_NOW}</div>${ease ? choice("start", id, icons[id], DO[id].name, DO[id].does(game), DO[id].go) : ""}${[...can, ...all.filter((one) => !can.includes(one))].map((one) => choice("repair", one, wrecks[one], RUIN[one].name, can.includes(one) ? RUIN[one].does : `${RUIN[one].does}<em>${cantRepair(game, cost)}</em>`, can.includes(one) && "Repair", costs)).join("")}</div>`, {
      not: choices, night: leave, start: () => begin(id),
      repair(one) {
        if (!canRepair(game, one)) return;
        s.scene = { id: "repair", at: id, up: one === "lens" || one === "gears", fixes: one, t: 0 };
        show("");
        say(DOING.shed);
      },
    });
  }
  /** It's done, and the island looks better. */
  function mend(what) {
    const did = repair(game, what);
    if (!did) return null;
    repaired(what);
    place = view.look(game.place, paint(), game.broken, game.keepsakes?.pattern);
    const { tower, lamp, top, dock } = place, onDock = what === "dock";
    for (let i = 0; i < 14; i++) view.spark(onDock ? dock.x + (i * (dock.to - dock.x)) / 13 : tower, onDock ? dock.y - 3 : lamp + (i * (top - lamp)) / 13);
    return did;
  }

  // ===== Doing something =====
  function begin(id) {
    if (!(brokenAt(game, id).length ? canEase : canDo)(game, id)) return choices();
    s.scene = { id, t: 0 };
    if (id === "dock") {
      startToFish();
    } else if (id === "beach") {
      say(`Pick ${s.room} things to carry to the shed.`);
      onBeach();
    } else if (id === "camp") {
      s.left = false;
      talk(0);
    } else {
      show("");
      say(DOING[id]);
    }
  }
  function talk(i) {
    const lines = talkOn(game.night);
    if (i === lines.length) return finish(() => askFor(game, "sailor"));
    say("");
    sounds.ding();
    showCard(`<div class="job">${faces.sailor}<div>${lines[i]}</div><div class="two"><button class="big" data-do="on">Go on</button></div></div>`, { on: () => talk(i + 1) });
  }

  /** What he'd have with what he has picked up so far, over the three things that can be made. */
  function onBeach() {
    const bag = { ...game.bag };
    for (const i of s.taken) if (game.day.beach[i] in bag) bag[game.day.beach[i]]++;
    show(`<div class="row">${game.offer.length ? shedBoard(game, bag) : ""}<div class="kit" style="--many:${game.day.beach.length}">${game.day.beach.map((what, i) => square("take", i, icons[what], SHORT[what], s.taken.includes(i) ? "did" : "", s.taken.includes(i) || !s.room)).join("")}</div></div>`, { take: (i) => fetch(+i) });
    const wants = bar.querySelector(".wants");
    if (wants) putBoard(wants);
  }
  /** Over his head, or to the left of the sand on a wide window, with the buttons next to it. When there isn't enough room under the words, it leaves out what each of them does, and then its name goes next to the words. */
  function putBoard(wants) {
    if (place.wide) {
      const { left, right } = bar.getBoundingClientRect(), kit = wants.nextElementSibling;
      const wide = (view.across({ ...s, far: closestOnPath(place, place.finds[0].x - 5, place.beach), dip: 0 }) - 9) * place.size - left;
      wants.style.width = `${wide}px`;
      wants.classList.toggle("small", wide < 270);
      const by = wants.getBoundingClientRect().right + 10 - kit.getBoundingClientRect().left;
      if (by > 0) kit.style.translate = `${Math.round(Math.min(by, right - kit.getBoundingClientRect().right))}px 0`;
    }
    const over = (place.wide ? $("say").parentElement : $("say")).getBoundingClientRect().bottom + 26, isIn = () => (place.wide || lift(wants, place.beach - 20), wants.getBoundingClientRect().top >= over);
    // What was left out stays out, or the board would change with every word that's said.
    for (const less of ["short", "beside"]) if (s.less.includes(less) || !isIn()) s.less.push(less), wants.classList.add(less);
    isIn();
  }
  function fetch(i) {
    if (s.scene?.id !== "beach" || s.taken.includes(i) || !s.room || s.fetching !== null) return;
    const { x, y } = place.finds[i];
    Object.assign(s, { fetching: i, to: closestOnPath(place, x - 5, place.beach) });
    s.dipTo = y - onPath(place, s.to).y;
  }
  function pickUp() {
    const i = s.fetching, words = THINGS[game.day.beach[i]];
    s.fetching = null;
    s.taken.push(i);
    s.room--;
    sounds.oil();
    if (s.room && s.taken.length < game.day.beach.length) return say(`${words[0].toUpperCase()}${words.slice(1)}. Pick ${s.room} more.`), onBeach();
    Object.assign(s, { dipTo: 0, to: spotOf(place, "beach") });
    finish(() => comb(game, s.taken));
  }

  const caughtOne = () => (s.scene.close ? meetSounds.blinks() : sounds.splash(), say(s.scene.caught < CATCH ? `Got one. ${CATCH - s.scene.caught} more.` : "That's three. Something big has smelled them."));
  function pull() {
    const { scene } = s, did = scene?.id === "dock" && pullIn(scene, between);
    if (did === "early") say("Too early. Wait until the float goes under.");
    if (did !== "caught") return;
    // Up close nothing is said before the fish is there to see.
    scene.close ? sounds.splash() : caughtOne();
    if (scene.close || scene.caught === CATCH) show("");
  }
  function startToFish() {
    const close = !!fishing?.isReady;
    s.scene = startFishing(between, { big: much(game, "monsters") > 1 && !game.tamed, close });
    if (close) fishing.open();
    say("Wait until the float goes under. Then pull.");
    showPull();
  }
  const showPull = () => show(`<button class="big" data-do="pull">Pull</button>`, { pull });

  /** It's done, and the day moves on. */
  function finish(act) {
    const was = isOver(game), did = act();
    s.scene = null;
    if (!did) return choices();
    sounds.cheer();
    const words = `${cameOf(game, did)}${isOver(game) ? (was ? "" : "\nThe sun is going down.") : mustPick(game) && game.day.left === 1 ? `\n${PICK_FIRST}` : ""}`;
    const feats = noted(did);
    say(words, feats);
    look();
    if (did.letter == null) return;
    sounds.ding();
    say(""); // The letter comes first.
    showCard(card(icons.bottle, "A letter from the keeper before you", `"${FOUND_LETTERS[did.letter]}"`, `<button class="big" data-do="not">Keep it</button>`), { not: () => (say(words, feats), choices()) });
  }

  /** Goes on with whatever he's doing. */
  function during(dt) {
    const { scene } = s, was = scene.t;
    scene.t += dt;
    const every = (gap, from, to, act) => { for (let t = from; t < to; t += gap) if (was < t && scene.t >= t) act(); };
    if (scene.id === "lighthouse") {
      every(0.45, 1, 3.6, () => { sounds.polish(); view.spark(place.tower, place.lamp); });
      if (scene.t > 4) finish(() => doJob(game, "lighthouse"));
    } else if (scene.id === "garden") {
      every(0.55, 0.5, 3.6, () => { s.picked++; sounds.oil(); });
      s.far = s.to = spotOf(place, "garden") + clamp(scene.t * 14, 0, 48);
      s.walked = scene.t < 3.5 ? scene.t * 14 : 0;
      s.left = false;
      if (scene.t > 4) finish(() => doJob(game, "garden"));
    } else if (scene.id === "puffins") {
      s.left = true;
      THROWS.forEach((at, i) => {
        const now = (late) => was < at + late && scene.t >= at + late;
        if (now(0)) sounds.toss();
        if (now(FALLS)) sounds.growl(i), view.heart(burrowsOf(place)[i].x, burrowsOf(place)[i].y - 14, 0.1);
      });
      if (scene.t > 4.4) finish(() => doJob(game, "puffins"));
    } else if (scene.id === "shed") {
      hammering(dt, every);
      if (scene.t > 4) finish(() => make(game, s.making));
    } else if (scene.id === "repair") {
      if (scene.up) every(0.4, 0.9, 3.4, () => { sounds.polish(); view.spark(place.tower, place.lamp); });
      else hammering(dt, every);
      if (scene.t > 4) finish(() => mend(scene.fixes));
    } else if (scene.id === "dock") for (const one of fishOn(scene, dt, between)) FISHING[one]();
  }
  function hammering(dt, every) {
    atHisWork(place, s, dt);
    every(BLOW, FIRST, 3.4, () => {
      const { x, y } = hits(worksAt(place, s.scene), view.feet(s));
      sounds.latch();
      view.spark(x, y);
    });
  }
  const FISHING = {
    bubble: () => sounds.bubble(), away: () => say("It got away. Wait for the next one."), shown: caughtOne, again: () => s.scene.close && showPull(),
    asleep: () => (say(""), meetSounds.asleep(CLOSE.asleep)), awake: () => meetSounds.opens(), roar: () => sounds.roar(s.scene.big), bites: () => (sounds.crash(), s.scene.caught--),
    happy() { if (!s.scene.close) for (let i = 0; i < 3; i++) view.heart(place.dock.x - 22 + i * 7, place.dock.y - 16, i * 0.25); },
    fed() {
      fishing?.close();
      // From its button on the test page it can be done again and again. It has only been fed once.
      finish(() => (s.tries && s.fed) || (s.fed = doJob(game, "dock")));
      if (s.tries) show(`<div class="last"><button class="big plain" data-do="on">Go on</button><button class="big" data-do="again">Fish again</button></div>`, { on: choices, again: startToFish });
    },
  };

  // ===== Walking =====
  const canWalk = () => !s.scene && !s.leaving && !game.forecasts.length;
  function walkTo(far, id = null) {
    if (!canWalk()) return;
    if (Math.abs(far - s.far) < 1) return void (id && arrive(id));
    Object.assign(s, { to: far, going: id, stopped: false, led: false });
    // The card is about where he was.
    if (!bar.querySelector(".kit") && !isOver(game)) choices();
  }
  const isCat = (x, y) => Math.abs(x - place.tree + 14) < 9 && Math.abs(y - place.top + 5) < 9, whoIsAt = (x, y) => !canDo(game, "camp") && view.whoIsAt(game, x, y);
  function tap(x, y) {
    if (isCat(x, y)) return sounds.bubble(), say("The cat purrs.", noted({ what: "cat" })), view.heart(place.tree - 14, place.top - 10);
    const who = whoIsAt(x, y);
    if (who) return walkTo(closestOnPath(place, view.folkAt(who) + (view.folkAt(who) < s.far ? 11 : -11), place.top), `chat ${who}`);
    if (isThere(game, "puffins") && isPuffin(place, x, y)) return walkTo(spotOf(place, "puffins"), "puffins");
    // Close to something, he goes right up to it.
    const far = closestOnPath(place, x, y), id = JOBS.find((one) => (isThere(game, one) || one === "lighthouse") && Math.abs(spotOf(place, one) - far) < 16);
    walkTo(id ? spotOf(place, id) : far, id === "lighthouse" && isOver(game) ? "night" : id);
  }
  const goToLamp = () => walkTo(spotOf(place, "lighthouse"), "night");
  /** He watches the sun go down from the door while the window goes back to the sea. Then it's evening, and he goes in and up to the lamp (view.js). */
  function leave() {
    if (mustPick(game)) return say(PICK_FIRST);
    Object.assign(s, { leaving: true, away: true, walked: 0 });
    show("");
    say("");
    $("tonight").hidden = true;
    sounds.bell();
  }
  function walk(dt, way) {
    const was = s.far;
    if (way && canWalk()) {
      if (bar.querySelector(".job, .makes")) choices();
      Object.assign(s, { to: clamp(was + way * SPEED * dt, 0, pathLength(place)), going: null, led: false });
    }
    const by = s.to - was, dip = s.dipTo - s.dip, pace = holding && s.led ? paceOf(by, !s.stopped) : 1;
    s.far += Math.sign(by) * Math.min(Math.abs(by), SPEED * pace * dt);
    s.dip += Math.sign(dip) * Math.min(Math.abs(dip), SPEED * 0.7 * dt);
    if ((pace && Math.abs(by) > 0.01) || Math.abs(dip) > 0.5) {
      s.walked += SPEED * pace * dt;
      s.stopped = s.away = false;
      const right = onPath(place, s.far).x - onPath(place, was).x;
      if (Math.abs(right) > 0.01) s.left = right < 0;
      return;
    }
    if (s.stopped) return;
    Object.assign(s, { stopped: true, walked: 0 });
    if (s.fetching !== null) return pickUp();
    if (!canWalk() || s.led) return;
    const at = s.going ?? JOBS.find((id) => isThere(game, id) && Math.abs(spotOf(place, id) - s.far) < 9);
    s.going = null;
    if (at) arrive(at);
  }

  return {
    get isOpen() { return !!s; },
    /** Whether he's down on the sand or on the dock, and from 0 to 1 how close he is to the fire. */
    get shore() { return !!s && view.feet(s).y > place.top + 6; },
    get fire() { return s && atCamp(game).length ? Math.max(0, 1 - Math.abs(s.far - spotOf(place, "camp")) / 90) : 0; },
    quit: close,
    open, ready,
    /** He's on the dock right away, and starts to fish. */
    fish() {
      if (!canWalk() || s.tries) return;
      const far = spotOf(place, "dock");
      Object.assign(s, { far, to: far, stopped: true, left: true, away: false, tries: true, fed: null });
      startToFish();
    },
    /** Turns him around: with his back to us he looks at the sea, until he walks on. */
    look(away) { if (canWalk() && s.stopped) s.away = away; },
    /** `way` is from the arrow keys. */
    move(dt, way) {
      walk(dt, way);
      if (s.scene) during(dt);
      if (!s.stopped) wordsGo();
      // The sun never goes back, not even when there's time for one more thing.
      const to = s.leaving ? 3 : Math.max(s.hour, hourNow());
      s.hour = calm.matches ? to : Math.min(to, s.hour + dt * (s.leaving ? 1.6 : 0.55));
      view.move(dt, s, game);
      if (fishing?.isOpen) fishing.draw(s.scene, dt);
      else view.draw(game, s);
      if (s.leaving && s.hour >= 3 && view.isReady()) close(), night();
    },
    /** A finger or the mouse goes down. Whether that was a tap is only known once it's up again, but he's on his way at once. */
    press(e) {
      byKey = false;
      const { x, y } = view.at(e.clientX, e.clientY), { scene } = s;
      if (scene?.id === "dock") return pull();
      if (scene?.id === "beach") {
        const [near] = game.day.beach.map((_, i) => ({ i, away: Math.hypot(place.finds[i].x - x, place.finds[i].y - 4 - y) })).filter(({ i }) => !s.taken.includes(i)).sort((a, b) => a.away - b.away);
        return near?.away * place.size < 40 && fetch(near.i);
      }
      if (canWalk()) holding = { t: 0, x, y, from: [e.clientX, e.clientY], waits: isCat(x, y) || !!whoIsAt(x, y) };
    },
    /**
     * While a finger or the mouse stays down he keeps walking to wherever it is, and the window goes along (the owner's idea, 30 December 2026). A short
     * press still sends him all the way there.
     */
    follow(x, y, dt) {
      if (!holding || !canWalk()) return;
      holding.t += dt;
      if (Math.hypot(x - holding.from[0], y - holding.from[1]) > 12) holding.t = Math.max(holding.t, HOLD);
      const held = holding.t >= HOLD;
      if (!held && holding.waits) return;
      const at = view.at(x, y, s);
      if (held && bar.querySelector(".job, .makes")) choices();
      Object.assign(s, { to: closestOnPath(place, at.x, at.y), going: null, led: true });
    },
    /** Only a tap does something at what it's on. After holding he just stops, also right in front of something (the owner's point, 31 December 2026). */
    letGo(up) {
      const was = holding;
      holding = null;
      if (!was || !canWalk()) return;
      Object.assign(s, { to: s.far, going: null });
      if (up && was.t < HOLD) tap(was.x, was.y);
    },
    /** Answers whether that key was for the day. */
    key(key) {
      byKey = true;
      if (key === "Escape") {
        const not = bar.querySelector("[data-do=not]");
        not?.click();
        return !!not;
      }
      if (key === " " || key === "Enter") return bar.querySelector(".big")?.click(), true;
      if (/^[1-9]$/.test(key)) return bar.querySelectorAll(".kit button, .make")[key - 1]?.click(), true;
      return false;
    },
    fit() {
      const was = place;
      fishing?.fit();
      place = view.fit(game.place, paint(), game.broken, game.keepsakes?.pattern);
      Object.assign(s, { far: (s.far * pathLength(place)) / pathLength(was), dip: 0, dipTo: 0, fetching: null, stopped: true });
      if (s.scene && s.scene.id !== "garden") s.far = spotOf(place, s.scene.at ?? s.scene.id);
      s.to = s.far;
      boardGoes();
      wordsGo();
      if (bar.querySelector(".job, .makes") && !s.scene) choices();
      s.less = [];
      if (s.scene?.id === "beach") onBeach();
    },
  };
}
