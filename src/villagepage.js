// The five nights in the village (village.js), from the first evening to the last one: an evening at the fire (evening.js), the night after it, and the day after that (villageday.js). It's on the test page, and
// nothing of it is kept. main.js has the nights, as it does for any other.
import { faces } from "./dayart.js";
import { makeEvening } from "./evening.js";
import { eveningOf } from "./eveningwords.js";
import { helpFor } from "./hint.js";
import { nameOf } from "./peoplewords.js";
import { nightTally } from "./results.js";
import { isPerson, dangersOf, everybody, isDone, send, startVillage } from "./village.js";
import { makeVillageDay } from "./villageday.js";
import { aboardWords, AT_NIGHT, cookSank, goneWords, inWords, morningWords, nightWords, sankWords, washedWords, WHY } from "./villagewords.js";

/**
 * `tell` is what main.js does when something happens, and here are the ones that are different in the village. `goDark` starts the night, `count` shows how it went, `later` does something in a while, and
 * `again` and `leave` are the buttons at the end.
 */
export function makeVillage({ game, sea, sheets, sounds, calm, paint, view, feel, say, tell, goDark, openDay, showTop, count, later, again, leave }) {
  const evening = makeEvening(sheets), day = makeVillageDay({ game, sea, sounds, calm, say, paint, evening: sit });
  let before = [], bells = 0, hadPot = false, darkAt = 0, foggy = false;

  async function sit() {
    say("");
    showTop();
    const sent = await evening.play(game.people, eveningOf(game));
    if (!sent || !game.village) return;
    if (isDone(game)) return evening.close(), ends();
    send(game, sent);
    before = [...game.people];
    [bells, hadPot, darkAt] = [0, game.village.pot, 0];
    game.tonight = { set: dangersOf(game) };
    evening.close();
    goDark();
    say(nightWords(game));
  }
  /** Who's there, who isn't, and what this test did that a longer game wouldn't. */
  function ends() {
    const all = everybody(game), faced = all.map(({ who, here }) => `<span class="${here ? "" : "missing"}">${faces[who]}${nameOf(who)}${here ? "" : "<i>Missing</i>"}</span>`).join(""), { trips, missing, returned } = game.village;
    const html = `<div class="names villagers">${faced || "<span>Only you</span>"}</div><p>${[`You sent somebody out ${trips.length === 1 ? "once" : `${trips.length} times`}.`, ...(missing.length ? [] : all.length ? ["Everybody is home."] : []), ...(returned || missing.length ? [WHY] : [])].join("\n")}</p>`;
    const sheet = sheets.open({ name: "villageends", title: "Five nights", html, buttons: [["Play again", () => (sheet.close(), again())], ["Pick another night", () => (sheet.close(), leave()), "ghost"]] });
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
    driftedOff: ({ who }) => say(goneWords(who, game.village.sent.includes(who))),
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
      const washed = game.night === 2 ? game.village.day.back : [], fetched = game.people.filter((who) => !washed.includes(who) && !before.includes(who) && !game.village.sent.includes(who) && !game.village.trips.some((trip) => trip.who === who));
      const tally = nightTally(game, one, 0, morningWords({ missing: one.missing, fetched, washed, pot: game.village.pot && !hadPot }));
      // Nobody but the cook comes by on the first night.
      if (!one.of) Object.assign(tally, { fleet: null, rows: [] });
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
      foggy = false;
      sit();
    },
    load: evening.load,
  };
}
