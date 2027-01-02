// A day in the village (village.js): who the keeper talks to, what's on the beach, and the way to the fire. It has the same insides to main.js as any other day (daypage.js), and the same view of the island.
// Nothing by day is a race: the sun goes down when he goes to the campfire.
import { faces, icons } from "./dayart.js";
import { spotOf } from "./dayplace.js";
import { makeDayView } from "./dayview.js";
import { closestOnPath, onPath, paceOf, pathLength } from "./island.js";
import { nameOf } from "./peoplewords.js";
import { NIGHTS, pickFind, talk, WANTS } from "./village.js";
import { findWords, foundWords, talkWords } from "./villagewords.js";

const SPEED = 76, HOLD = 0.3, NEXT_TO = 11;
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

/** `say` puts words on the page, and `evening` is what comes after the day, and `changed` is for when there's something new to keep. */
export function makeVillageDay({ game, sea, sounds, calm, say, paint, evening, changed }) {
  const view = makeDayView(sea, calm), $ = (id) => document.getElementById(id);
  let place, bar = null, s = null, lying = [], many = 1, holding = null, byKey = false;

  /** `from` is where the night's window was (view.js), so that the day's starts there. */
  function open(from) {
    bar = Object.assign(document.createElement("div"), { id: "bar" });
    sea.parentElement.append(bar);
    place = view.fit(game.place, paint(), game.broken, game.keepsakes?.pattern);
    const { far, left, away } = game.keeper, { day } = game.village;
    lying = [...day.back.filter((who) => !day.up.includes(who)).map((who) => ({ lies: who })), ...day.finds];
    many = game.people.length + lying.length;
    game.day = { time: 1, left: 0, done: { camp: true }, beach: [] };
    s = { far, to: far, dip: 0, dipTo: 0, left, away, walked: 0, stopped: true, hour: calm.matches ? 0 : -1, scene: null, going: null, led: false, taken: [], leaving: false, ends: false, hides: day.back.filter((who) => !day.up.includes(who)), points: null, seen: null };
    beach();
    view.open(game, from);
    $("night").textContent = game.night > NIGHTS ? "The last day" : `Day ${game.night}`;
    say(game.people.length === day.back.length ? "Nobody is up." : "");
    choices();
  }
  function close() {
    s = null;
    game.day = null;
    bar.remove();
    wordsGo();
  }
  const beach = () => void (game.day.beach = lying.map(({ lies, what }) => lies ?? what));
  function wordsGo() {
    $("top").classList.toggle("day", !!s);
    $("top").classList.toggle("over", !!s && view.feet(s).y < place.top + 3);
    $("top").style.setProperty("--bar", `${bar.offsetHeight}px`);
  }

  // ===== What there is to press =====
  function show(html, taps) {
    bar.innerHTML = html;
    for (const button of bar.querySelectorAll("[data-do]")) button.onclick = () => taps[button.dataset.do](button.dataset.what);
    wordsGo();
    if (byKey) bar.querySelector("button")?.focus({ preventScroll: true });
  }
  const square = (what, icon, word, state = "") => `<button data-do="go" data-what="${what}" class="${state}"><span class="sq">${icon}</span>${word}</button>`;
  /** Everybody who can be found on the island, the beach while there's something on it, and the fire, which is gold once there's nothing else. */
  function choices() {
    s.seen = null;
    const here = game.people.filter((who) => !s.hides.includes(who)), { held, day: { talked } } = game.village, gets = (who) => held.includes(WANTS[who]), over = !lying.length && here.every((who) => talked.includes(who) && !gets(who));
    const all = [...here.map((who) => square(who, faces[who], nameOf(who).replace("The ", "").replace(/^./, (k) => k.toUpperCase()), gets(who) ? "ready" : talked.includes(who) ? "did" : "")), ...(lying.length ? [square("beach", icons.beach, "Beach")] : []), square("camp", icons.camp, "Campfire", over ? "ready" : "")];
    show(`<div class="kit village" style="--many:${all.length}">${all.join("")}</div>`, { go });
    s.points = over ? { x: place.camp + 1, y: place.top - 26 } : null;
  }
  const spot = (id) => (id === "camp" || id === "beach" ? spotOf(place, id) : closestOnPath(place, view.folkAt(id) + (view.folkAt(id) < onPath(place, s.far).x ? NEXT_TO : -NEXT_TO), place.top));
  const go = (id) => walkTo(spot(id), id);
  function arrive(id) {
    holding = null;
    if (id === "camp") return sit();
    if (id === "beach") return look();
    if (typeof id === "number") return pickUp(id);
    meets(id);
  }
  function meets(who) {
    s.left = view.folkAt(who) < onPath(place, s.far).x;
    const was = talk(game, who);
    if (!was) return;
    was.gives || was.back ? sounds.cheer() : sounds.ding();
    for (let i = 0; i < (was.gives ? 3 : was.first ? 1 : 0); i++) view.heart(view.folkAt(who) - 4 + i * 4, place.top - 17, i * 0.25);
    say(talkWords(game, was));
    changed();
    choices();
  }
  /** The closest thing in the sand that's still there. */
  function look() {
    if (!lying.length) return;
    const { says, does } = findWords(lying[0]);
    say(says);
    s.seen = 0;
    show(`<button class="big" data-do="take">${does}</button>`, { take: () => take(0) });
    const { x, y } = place.finds[0];
    s.points = { x, y: y - 18 };
  }
  function take(i) {
    const { x, y } = place.finds[i], far = closestOnPath(place, x - 6, y);
    s.points = null;
    s.dipTo = y - onPath(place, far).y;
    bar.replaceChildren();
    walkTo(far, i, true);
  }
  function pickUp(i) {
    const [one] = lying.splice(i, 1);
    s.dipTo = 0;
    if (one.lies) {
      game.village.day.up.push(one.lies);
      s.hides = s.hides.filter((who) => who !== one.lies);
      sounds.cheer();
      say(foundWords(one));
    } else {
      pickFind(game, game.village.day.finds.indexOf(one));
      sounds.oil();
      say(foundWords(one));
    }
    changed();
    beach();
    choices();
    // There's more of it, and he's right there.
    if (lying.length) show(`<div class="last"><button class="big plain" data-do="on">Go on</button><button class="big" data-do="more">Look around</button></div>`, { on: choices, more: look });
  }
  /** He sits down, and waits for the sun to go down. */
  function sit() {
    Object.assign(s, { ends: true, left: false, points: null });
    bar.replaceChildren();
    say("");
    sounds.bell();
  }

  // ===== Walking =====
  const canWalk = () => !!s && !s.ends;
  function walkTo(far, id = null, near = false) {
    if (!canWalk()) return;
    if (!near) s.dipTo = 0;
    if (s.seen !== null && !near) choices();
    if (Math.abs(far - s.far) < 1 && Math.abs(s.dip - s.dipTo) < 1) return void (id !== null && arrive(id));
    Object.assign(s, { to: far, going: id, stopped: false, led: false });
  }
  function tap(x, y) {
    if (Math.abs(x - place.tree + 14) < 9 && Math.abs(y - place.top + 5) < 9) return sounds.bubble(), say("The cat purrs."), view.heart(place.tree - 14, place.top - 10);
    const who = view.whoIsAt(game, x, y), i = lying.findIndex((_, n) => Math.hypot(place.finds[n].x - x, place.finds[n].y - 4 - y) * place.size < 34);
    if (who) return go(who);
    if (i >= 0) return take(i);
    const far = closestOnPath(place, x, y);
    walkTo(far, Math.abs(spotOf(place, "camp") - far) < 12 ? "camp" : null);
  }
  function walk(dt, way) {
    const was = s.far;
    if (way && canWalk()) {
      if (s.seen !== null) choices();
      Object.assign(s, { to: clamp(was + way * SPEED * dt, 0, pathLength(place)), dipTo: 0, going: null, led: false });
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
    const at = s.going;
    s.going = null;
    if (at !== null && canWalk()) arrive(at);
  }
  /** How late it is goes by what there was to do, and he waits at the fire for the rest of it. */
  const hourNow = () => (s.ends ? 3 : 2.2 * (1 - (lying.length + game.people.filter((who) => !game.village.day.talked.includes(who)).length) / Math.max(1, many + game.village.day.back.length)));

  return {
    get isOpen() { return !!s; },
    get shore() { return !!s && view.feet(s).y > place.top + 6; },
    get fire() { return s ? Math.max(0, 1 - Math.abs(s.far - spotOf(place, "camp")) / 90) : 0; },
    quit: close, open,
    look(away) { if (canWalk() && s.stopped) s.away = away; },
    move(dt, way) {
      walk(dt, way);
      if (!s.stopped) wordsGo();
      const to = Math.max(s.hour, hourNow());
      s.hour = calm.matches ? to : Math.min(to, s.hour + dt * (s.ends ? 1.3 : 0.55));
      view.move(dt, s, game);
      view.draw(game, s);
      if (s.ends && s.hour >= 3) close(), evening();
    },
    press(e) {
      byKey = false;
      const { x, y } = view.at(e.clientX, e.clientY);
      if (canWalk()) holding = { t: 0, x, y, from: [e.clientX, e.clientY], waits: !!view.whoIsAt(game, x, y) };
    },
    /** As by any other day: he follows a finger that stays down, and only a tap does something at what it's on. */
    follow(x, y, dt) {
      if (!holding || !canWalk()) return;
      holding.t += dt;
      if (Math.hypot(x - holding.from[0], y - holding.from[1]) > 12) holding.t = Math.max(holding.t, HOLD);
      const held = holding.t >= HOLD;
      if (!held && holding.waits) return;
      const at = view.at(x, y, s);
      if (held && s.seen !== null) choices();
      Object.assign(s, { to: closestOnPath(place, at.x, at.y), dipTo: 0, going: null, led: true });
    },
    letGo(up) {
      const was = holding;
      holding = null;
      if (!was || !canWalk()) return;
      Object.assign(s, { to: s.far, going: null });
      if (up && was.t < HOLD) tap(was.x, was.y);
    },
    key(key) {
      byKey = true;
      if (/^[1-9]$/.test(key)) return bar.querySelectorAll("button")[key - 1]?.click(), true;
      if (key !== " " && key !== "Enter") return false;
      (bar.querySelector(".big:not(.plain)") ?? bar.querySelector(".ready"))?.click();
      return true;
    },
    fit() {
      const was = place;
      place = view.fit(game.place, paint(), game.broken, game.keepsakes?.pattern);
      Object.assign(s, { far: (s.far * pathLength(place)) / pathLength(was), dip: 0, dipTo: 0, going: null, stopped: true });
      s.to = s.far;
      if (!s.ends) choices();
      wordsGo();
    },
  };
}
