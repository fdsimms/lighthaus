// The five nights in the village (village.js), from the first evening to the last one: an evening at the fire (evening.js), the night after it, and the day after that (villageday.js). It's what Play starts
// (the owner's choice, 2 January 2027: the game from before it is arcade mode). main.js has the nights, as it does for any other.
import { isUp, toDoor } from "./bedtime.js";
import { faces } from "./dayart.js";
import { makeEvening } from "./evening.js";
import { eveningOf, VOICES, welcomeOf } from "./eveningwords.js";
import { helpFor } from "./hint.js";
import { nameOf } from "./peoplewords.js";
import { nightTally } from "./results.js";
import { isPerson, dangersOf, everybody, isDone, send, cleanVillage, loseFrom, startGlowNight, startVillage, takeUpVillage, villageOf, whoCame } from "./village.js";
import { makeVillageDay } from "./villageday.js";
import { aboardWords, AT_NIGHT, cookSank, goneWords, inWords, morningWords, nightWords, sankWords, washedWords, WHY } from "./villagewords.js";

/**
 * `tell` is what main.js does when something happens, and here are the ones that are different in the village. `goDark` starts the night, `count` shows how it went, `later` does something in a while, and
 * `again` and `leave` are the buttons at the end, where `leaves` is what the second one says. `store` keeps it, and the test page has none: nothing is kept there.
 */
export function makeVillage({ game, sea, sheets, sounds, calm, paint, view, feel, say, tell, goDark, openDay, showTop, count, later, again, leave, leaves, store = null }) {
  const evening = makeEvening(sheets), day = makeVillageDay({ game, sea, sounds, calm, say, paint, evening: sit, changed: () => keep("day") });
  let before = [], bells = 0, hadPot = false, darkAt = 0, foggy = false, welcomed = false, sits = false, tries = null; // `tries` is the night with a glow on the water, which is only played by itself

  let kept = null; // what's kept of it right now
  function keep(part) {
    kept = villageOf(game, part);
    store?.keep(kept);
  }
  async function sit() {
    say("");
    showTop();
    keep("evening");
    const sent = await evening.play(game.people, eveningOf(game));
    if (!sent || !game.village) return;
    if (isDone(game)) return evening.close(), ends();
    send(game, sent);
    evening.close();
    night();
  }
  /** With whoever was sent. */
  function night() {
    keep("night");
    before = [...game.people];
    [bells, hadPot, darkAt, welcomed] = [0, game.village.pot, 0, !!tries];
    game.tonight = { set: dangersOf(game) };
    goDark();
    say(nightWords(game));
  }
  /** Whoever got here tonight sits down at the fire before he goes to bed (`welcomeOf`, eveningwords.js). Answers whether the night has to wait for that, with nothing that happened. */
  function welcomes() {
    if (sits) return [];
    if (!game.village || welcomed || game.mode !== "play" || !isUp(game)) return null;
    welcomed = true;
    const came = whoCame(game, before);
    if (!came.length) return null;
    sits = true;
    const here = [...new Set([...game.people, ...came])].filter((who) => VOICES[who]), washed = !game.people.includes(came[0]), lost = [...game.village.sent.filter((who) => !game.people.includes(who)), ...game.village.missing.filter(({ since }) => since === game.night).map(({ who }) => who)];
    evening.play(here, welcomeOf(came, { washed, lost })).then(() => {
      if (!sits) return;
      sits = false;
      evening.close();
      toDoor(game);
      sea.focus({ preventScroll: true });
    });
    return [];
  }
  /** Who's there, who isn't, and what this test did that a longer game wouldn't. */
  function ends() {
    store?.drop();
    const all = everybody(game), faced = all.map(({ who, here }) => `<span class="${here ? "" : "missing"}">${faces[who]}${nameOf(who)}${here ? "" : "<i>Missing</i>"}</span>`).join(""), { trips, missing, returned } = game.village;
    const html = `<div class="names villagers">${faced || "<span>Only you</span>"}</div><p>${[`You sent somebody out ${trips.length === 1 ? "once" : `${trips.length} times`}.`, ...(missing.length ? [] : all.length ? ["Everybody is home."] : []), ...(store ? ["That's all there is so far."] : returned || missing.length ? [WHY] : [])].join("\n")}</p>`;
    const sheet = sheets.open({ name: "villageends", title: "Five nights", html, buttons: [["Play again", () => (sheet.close(), again())], [leaves, () => (sheet.close(), leave()), "ghost"]] });
    // At the fire a press anywhere goes on, and one too many would press a board here.
    for (const button of sheet.press) button.disabled = true;
    later(700, () => {
      for (const button of sheet.press) button.disabled = false;
      sheet.focus();
    });
  }

  const mine = {
    guest: () => sounds.ding(),
    veiled() {
      if (!foggy) say(AT_NIGHT.veiled);
      foggy = true;
    },
    dry: () => say(AT_NIGHT.dry(game.tools.oil)),
    aboard({ who }) {
      sounds.rope();
      if (!who) return say(AT_NIGHT.aboard);
      say(aboardWords(who, game.boats.find(({ guests }) => guests?.includes(who))));
    },
    driftedOff({ who }) {
      say(goneWords(who, game.village.sent.includes(who)));
      loseFrom(kept, who);
      store?.keep(kept);
    },
    washedUp({ who }) {
      sounds.ding();
      say(washedWords(who));
    },
    docked({ rower, who, guests, crews }) {
      view.cheer();
      sounds.bell(++bells);
      view.burst("cheer", game.place.dock.x, game.place.dock.y - 6);
      showTop();
      say(inWords(guests, rower, who, crews));
    },
    morning(one) {
      const fetched = game.people.filter((who) => !before.includes(who) && !game.village.sent.includes(who) && !game.village.trips.some((trip) => trip.who === who));
      const tally = nightTally(game, one, 0, morningWords({ missing: one.missing, fetched, pot: game.village.pot && !hadPot }));
      // Nobody but the cook comes by on the first night.
      if (!one.of) Object.assign(tally, { fleet: null, rows: [] });
      if (tries) return later(900, () => count(tally, [["Try again", tries], [leaves, leave, "ghost"]]));
      keep("day");
      later(900, () => count(tally, [["Start the day", openDay]]));
    },
    waiting() {}, second() {},
  };
  for (const [what, does] of Object.entries(mine)) {
    const usual = tell[what];
    tell[what] = (one) => (game.village ? does(one) : usual?.(one));
  }
  // The rest of the game says who was on a boat that sank, and the big pot isn't anybody.
  for (const what of ["wrecked", "collided"]) {
    const usual = tell[what];
    tell[what] = (one) => {
      usual(game.village ? { ...one, guests: one.guests.filter(isPerson) } : one);
      if (game.village && game.night === 1) say(cookSank);
      else if (game.village && one.rower) say(sankWords(one.by, one.who, one.guests));
    };
  }

  return {
    evening,
    welcomes,
    /** On the first night, a ring on the water for somebody who doesn't get anywhere. Nobody tells them what to do (docs/village.md). */
    get help() {
      if (!game.village || game.night !== 1 || game.mode !== "play" || game.dusk) return null;
      darkAt ||= game.clock;
      return helpFor(game, darkAt);
    },
    /** A day in the village, or the one that the game has. */
    dayOr: (usual) => new Proxy({}, { get: (_, key) => (game.village ? day : usual)[key] }),
    start() {
      startVillage(game);
      foggy = welcomed = sits = false;
      tries = null;
      sit();
    },
    /** One night with two to get, with the glow on the water or without it. `again` starts another one like it. */
    tryGlow(glows, again) {
      startGlowNight(game, glows);
      foggy = sits = false;
      tries = again;
      night();
    },
    /** What's kept can be gone on with, or null. */
    get kept() { return cleanVillage(store?.read()); },
    goOn(was) {
      foggy = welcomed = sits = false;
      const part = takeUpVillage(game, was);
      ({ evening: sit, night, day: openDay })[part]();
    },
    load: evening.load,
  };
}
