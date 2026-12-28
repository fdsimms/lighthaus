// The page by day: what's tapped, what it says, and what the keeper is doing right now. The rules of a day are in day.js, and what's drawn in dayview.js.
// main.js opens it in the morning and gets the page back when he goes up to the lamp.
import { canDo, canMake, CARRY, comb, doJob, isOver, isThere, JOBS, make, mustPick, parts } from "./day.js";
import { icons } from "./dayart.js";
import { spotOf } from "./dayplace.js";
import { BITES, makeDayView } from "./dayview.js";
import { boardOf, cameOf, DO, DOING, FOUND_LETTERS, SHORT, talkOn, THINGS } from "./daywords.js";
import { closestOnPath, onPath, pathLength } from "./island.js";
import { DANGER_ICONS, UPGRADE_ICONS } from "./pictures.js";
import { UPGRADES } from "./upgrades.js";

/** Faster than on the way to the lighthouse, because it's farther. */
const SPEED = 66;
const between = (a, b) => a + Math.random() * (b - a), clamp = (v, low, high) => Math.max(low, Math.min(high, v));

/**
 * `say` writes at the top, `changed` shows the supplies and keeps what there is to keep, `askForecast` puts up the two forecasts and `night` starts it.
 */
export function makeDay({ game, sea, sounds, calm, say, changed, askForecast, night }) {
  const view = makeDayView(sea, calm), $ = (id) => document.getElementById(id);
  const bar = Object.assign(document.createElement("div"), { id: "bar", hidden: true });
  sea.parentElement.append(bar);
  let place, s = null, board = [], byKey = false;

  // ===== Beginning and ending =====
  function open() {
    place = view.fit(game.place);
    const far = game.keeper.far;
    s = { far, to: far, dip: 0, dipTo: 0, left: true, walked: 0, stopped: true, hour: 0, scene: null, going: null, taken: [], room: CARRY, picked: 0, fetching: null, leaving: false, inside: false };
    s.hour = hourNow();
    view.open();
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
  /** Once tonight's forecast is picked, or when there is none. */
  function ready() {
    say(mustPick(game) ? PICK_FIRST : game.night === 2 ? `You have time for ${game.day.left} things before sunset.\nEach one changes the night.` : game.day.guest ? "A sailor you pulled out of the water is up already.\nThere's breakfast." : `You have time for ${game.day.left} things before sunset.`);
    look();
  }
  function close() {
    s = null;
    bar.hidden = true;
    $("tonight").hidden = true;
    show("");
  }
  const PICK_FIRST = "There aren't enough supplies for tonight.\nPick the sunflowers before sunset.";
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
    $("dangers").innerHTML = now.map(({ id, sorted, words }) => `<li class="${sorted ? `sorted${was[id] === false ? " new" : ""}` : ""}">${DANGER_ICONS[id]}<span>${words}</span></li>`).join("");
    board = now;
    choices();
  }
  function show(html, taps = {}) {
    bar.innerHTML = html;
    for (const button of bar.querySelectorAll("[data-do]")) button.onclick = () => taps[button.dataset.do]?.(button.dataset.what);
    if (byKey) bar.querySelector(".big, .make:not(:disabled)")?.focus({ preventScroll: true });
  }
  const square = (tap, what, icon, word, state = "", off = false) => `<button data-do="${tap}" data-what="${what}" class="${state}" ${off ? "disabled" : ""}><span class="sq">${icon}</span>${word}</button>`;

  /** A button for each thing there is today, or the one that starts the night. */
  function choices() {
    if (isOver(game)) return show(`<button class="big" data-do="night">Start night ${game.night}</button>`, { night: goToLamp });
    const there = JOBS.filter((id) => isThere(game, id));
    show(`<div class="kit" style="--many:${there.length}">${there.map((id) => {
      const did = game.day.done[id], shed = id === "shed" && canDo(game, id) && game.offer.some((one) => canMake(game, one));
      return square("go", id, icons[id], DO[id].short, did ? "did" : shed || (id === "garden" && mustPick(game)) ? "ready" : "", !canDo(game, id));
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
    if (one.getBoundingClientRect().top < (y + 2) * place.size) lift(one, y - 26);
  }
  const NOT_NOW = `<button class="quiet" data-do="not">Not now</button>`;

  /** He's there: what can he do? */
  function arrive(id) {
    if (id === "night") return leave();
    if (s.scene || game.forecasts.length) return;
    if (id === "shed" && canDo(game, id)) return openShed();
    // At the lighthouse the night can always be started, with time left or without.
    const early = id === "lighthouse" && !isOver(game) && !mustPick(game) ? `<button class="quiet" data-do="night">Start night ${game.night}</button>` : "";
    if (!canDo(game, id)) return early && (say(""), showCard(card(icons.sun, `Start night ${game.night} now?`, `There's still time for ${game.day.left} more.`, `<button class="big" data-do="night">Start it</button>${NOT_NOW}`), { night: leave, not: choices }));
    sounds.key();
    say("");
    const { name, does, go } = DO[id];
    showCard(card(icons[id], name, does(game), `<button class="big" data-do="start">${go}</button>${early || NOT_NOW}`), { start: () => begin(id), not: choices, night: leave });
  }

  const needs = (id, bag) => {
    const got = parts({ bag }, id);
    return `<span class="needs">${UPGRADES[id].needs.map((what, i) => icons[what].replace("<svg", `<svg class="${got[i] ? "" : "no"}" role="img" aria-label="${SHORT[what]}${got[i] ? "" : ", missing"}"`)).join("")}</span>`;
  };
  function openShed() {
    sounds.key();
    const none = !game.offer.some((id) => canMake(game, id));
    show(`<div class="makes"><div class="head"><h2>${none ? "There isn't enough for any of these" : "Make one for this run"}</h2>${NOT_NOW}</div>${game.offer.map((id) => `<button class="make" data-do="make" data-what="${id}" ${canMake(game, id) ? "" : "disabled"}>${UPGRADE_ICONS[id]}<span><b>${UPGRADES[id].name}</b>${UPGRADES[id].does}</span>${needs(id, game.bag)}</button>`).join("")}</div>`, { not: choices, make: (id) => { s.making = id; begin("shed"); } });
    say(none && canDo(game, "beach") ? "What's missing washes up on the beach." : "");
  }

  // ===== Doing something =====
  function begin(id) {
    if (!canDo(game, id)) return choices();
    s.scene = { id, t: 0 };
    if (id === "dock") {
      Object.assign(s.scene, { state: "cast", since: 0, caught: 0, wait: between(1.2, 2.4) });
      say("Wait until the float goes under. Then pull.");
      show(`<button class="big" data-do="pull">Pull</button>`, { pull });
    } else if (id === "beach") {
      say("Tap what you want to carry.\n3 more.");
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
    if (i === lines.length) return finish(() => doJob(game, "camp"));
    say("");
    sounds.ding();
    showCard(`<div class="job">${icons.camp}<div>${lines[i]}</div><div class="two"><button class="big" data-do="on">Go on</button></div></div>`, { on: () => talk(i + 1) });
  }

  /** What he'd have with what he has picked up so far, over the three things that can be made. */
  function onBeach() {
    const bag = { ...game.bag };
    for (const i of s.taken) if (game.day.beach[i] in bag) bag[game.day.beach[i]]++;
    show(`<div class="row">${game.offer.length ? `<div class="wants" aria-label="What the shed can make">${game.offer.map((id) => `<span>${UPGRADE_ICONS[id].replace("<svg", `<svg role="img" aria-label="${UPGRADES[id].name}"`)}${needs(id, bag)}</span>`).join("")}</div>` : ""}<div class="kit" style="--many:${game.day.beach.length}">${game.day.beach.map((what, i) => square("take", i, icons[what], SHORT[what], s.taken.includes(i) ? "did" : "", s.taken.includes(i) || !s.room)).join("")}</div></div>`, { take: (i) => fetch(+i) });
    const wants = bar.querySelector(".wants");
    if (wants) lift(wants, place.beach - 20);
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
    if (s.room && s.taken.length < game.day.beach.length) return say(`${words[0].toUpperCase()}${words.slice(1)}.\n${s.room} more.`), onBeach();
    Object.assign(s, { dipTo: 0, to: spotOf(place, "beach") });
    finish(() => comb(game, s.taken));
  }

  function pull() {
    const { scene } = s;
    if (scene?.id !== "dock" || !["wait", "bite"].includes(scene.state)) return;
    if (scene.state === "wait") {
      say("Too early. Wait until the float goes under.");
      return void Object.assign(scene, { state: "cast", since: 0, wait: between(1.2, 2.4) });
    }
    scene.caught++;
    sounds.splash();
    say(scene.caught < 3 ? `Got one. ${3 - scene.caught} more.` : "That's three. Something big has smelled them.");
    Object.assign(scene, { state: scene.caught < 3 ? "land" : "feed", since: 0 });
    if (scene.state === "feed") show("");
  }

  /** It's done, and the day moves on. */
  function finish(act) {
    const did = act();
    s.scene = null;
    if (!did) return choices();
    sounds.cheer();
    say(`${cameOf(game, did)}${isOver(game) ? "\nThe sun is going down." : mustPick(game) && game.day.left === 1 ? `\n${PICK_FIRST}` : ""}`);
    look();
    if (did.letter == null) return;
    sounds.ding();
    showCard(card(icons.bottle, "A letter from the keeper before you", `"${FOUND_LETTERS[did.letter]}"`, `<button class="big" data-do="not">Keep it</button>`), { not: choices });
  }

  /** Goes on with whatever he's doing. */
  function during(dt) {
    const { scene } = s, was = scene.t;
    scene.t += dt;
    const every = (gap, from, to, act) => { for (let t = from; t < to; t += gap) if (was < t && scene.t >= t) act(); };
    if (scene.id === "lighthouse") {
      every(0.45, 1, 3.6, () => { sounds.narrow(); view.spark(place.tower, place.lamp); });
      if (scene.t > 4) finish(() => doJob(game, "lighthouse"));
    } else if (scene.id === "cottage") {
      if (scene.t > 4.4) finish(() => doJob(game, "cottage"));
    } else if (scene.id === "garden") {
      every(0.55, 0.5, 3.6, () => { s.picked++; sounds.oil(); });
      s.far = s.to = spotOf(place, "garden") + clamp(scene.t * 14, 0, 48);
      s.walked = scene.t < 3.5 ? scene.t * 14 : 0;
      s.left = false;
      if (scene.t > 4) finish(() => doJob(game, "garden"));
    } else if (scene.id === "shed") {
      every(0.4, 0.3, 3.2, () => { sounds.key(); view.spark(place.shed + 6, place.top - 12); });
      if (scene.t > 3.5) finish(() => make(game, s.making));
    } else if (scene.id === "dock") fishOn(scene, dt);
  }
  function fishOn(scene, dt) {
    scene.since += dt;
    const to = (state) => Object.assign(scene, { state, since: 0 }), now = (t) => scene.since >= t && scene.since - dt < t;
    if (scene.state === "cast" && scene.since > 0.6) to("wait"), sounds.bubble();
    else if (scene.state === "wait" && scene.since > scene.wait) to("bite"), sounds.bubble();
    else if (scene.state === "bite" && scene.since > 1.3) to("wait"), say("It got away. Wait for the next one.");
    else if (scene.state === "land" && scene.since > 0.8) scene.wait = between(1, 2.2), to("cast");
    else if (scene.state === "feed") {
      if (now(0.9)) sounds.roar();
      if (BITES.some(now)) sounds.crash(), scene.caught--;
      if (now(3)) for (let i = 0; i < 3; i++) view.heart(place.dock.x - 22 + i * 7, place.dock.y - 16, i * 0.25);
      if (scene.since > 5) finish(() => doJob(game, "dock"));
    }
  }

  // ===== Walking =====
  const canWalk = () => !s.scene && !s.leaving && !game.forecasts.length;
  function walkTo(far, id = null) {
    if (!canWalk()) return;
    if (Math.abs(far - s.far) < 1) return void (id && arrive(id));
    Object.assign(s, { to: far, going: id, stopped: false });
    // The card is about where he was.
    if (!bar.querySelector(".kit") && !isOver(game)) choices();
  }
  const goToLamp = () => walkTo(spotOf(place, "lighthouse"), "night");
  /** Up to the lamp. The window goes back to the sea first, and the evening comes. */
  function leave() {
    if (mustPick(game)) return say(PICK_FIRST);
    Object.assign(s, { leaving: true, inside: true, walked: 0 });
    show("");
    say("");
    $("tonight").hidden = true;
    sounds.bell();
  }
  function walk(dt, way) {
    const was = s.far;
    if (way && canWalk()) {
      if (bar.querySelector(".job, .makes")) choices();
      Object.assign(s, { to: clamp(was + way * SPEED * dt, 0, pathLength(place)), going: null });
    }
    const by = s.to - was, dip = s.dipTo - s.dip;
    s.far += Math.sign(by) * Math.min(Math.abs(by), SPEED * dt);
    s.dip += Math.sign(dip) * Math.min(Math.abs(dip), SPEED * 0.7 * dt);
    if (Math.abs(by) > 0.01 || Math.abs(dip) > 0.5) {
      s.walked += SPEED * dt;
      s.stopped = false;
      const right = onPath(place, s.far).x - onPath(place, was).x;
      if (Math.abs(right) > 0.01) s.left = right < 0;
      return;
    }
    if (s.stopped) return;
    Object.assign(s, { stopped: true, walked: 0 });
    if (s.fetching !== null) return pickUp();
    if (!canWalk()) return;
    const at = s.going ?? JOBS.find((id) => isThere(game, id) && Math.abs(spotOf(place, id) - s.far) < 9);
    s.going = null;
    if (at) arrive(at);
  }

  return {
    get isOpen() { return !!s; },
    open, ready,
    /** `way` is from the arrow keys. */
    move(dt, way) {
      walk(dt, way);
      if (s.scene) during(dt);
      const to = s.leaving ? 3 : hourNow();
      s.hour = calm.matches ? to : Math.min(to, s.hour + dt * (s.leaving ? 1.6 : 0.55));
      view.move(dt, s);
      view.draw(game, s);
      if (s.leaving && s.hour >= 3 && view.isLeft()) close(), night();
    },
    tap(e) {
      byKey = false;
      const { x, y } = view.at(e.clientX, e.clientY), { scene } = s;
      if (scene?.id === "dock") return pull();
      if (scene?.id === "beach") {
        const [near] = game.day.beach.map((_, i) => ({ i, away: Math.hypot(place.finds[i].x - x, place.finds[i].y - 4 - y) })).filter(({ i }) => !s.taken.includes(i)).sort((a, b) => a.away - b.away);
        return near?.away * place.size < 40 && fetch(near.i);
      }
      if (!canWalk()) return;
      const { tree, top } = place;
      if (Math.abs(x - tree + 14) < 9 && Math.abs(y - top + 5) < 9) return sounds.bubble(), say("The cat purrs."), view.heart(tree - 14, top - 10);
      // Close to something, he goes right up to it.
      const far = closestOnPath(place, x, y), id = JOBS.find((one) => (isThere(game, one) || one === "lighthouse") && Math.abs(spotOf(place, one) - far) < 16);
      walkTo(id ? spotOf(place, id) : far, id === "lighthouse" && isOver(game) ? "night" : id);
    },
    /** Answers whether that key was for the day. */
    key(key) {
      byKey = true;
      if (key === "Escape") return bar.querySelector("[data-do=not]")?.click(), true;
      if (key === " " || key === "Enter") return bar.querySelector(".big")?.click(), true;
      if (/^[1-9]$/.test(key)) return bar.querySelectorAll(".kit button, .make")[key - 1]?.click(), true;
      return false;
    },
    fit() {
      const was = place;
      place = view.fit(game.place);
      Object.assign(s, { far: (s.far * pathLength(place)) / pathLength(was), dip: 0, dipTo: 0, fetching: null, stopped: true });
      if (s.scene && s.scene.id !== "garden") s.far = spotOf(place, s.scene.id);
      s.to = s.far;
      if (bar.querySelector(".job, .makes") && !s.scene) choices();
    },
  };
}
