// `npm run odds`: how many boats the simulated player loses, night by night. Look at it before and after changing how hard the game is.
// `npm run odds -- upgrades` says what each upgrade is worth, `npm run odds -- runs` how far whole runs get with them,
// and `npm run odds -- forecasts` what more or none of each danger does to a night. `npm run odds -- ice` is about the icy sea,
// `npm run odds -- lenses` how far whole runs get with each lens, `npm run odds -- veils` what fog on the rocks does,
// `npm run odds -- loads` what the boat with an upgrade does to whole runs, and which boat to bring in first,
// `npm run odds -- squid` what a pack of squid does (only on the test page), with each lens,
// `npm run odds -- whale` what the whale that eats them is worth on the night with her from the test page,
// `npm run odds -- puffins` what feeding the puffins does to a night and to whole runs, and taking no notice of where they circle,
// `npm run odds -- prizes` what it does that a worse night brings something,
// `npm run odds -- dinners` what supplies that are oil do to whole runs, and each of the cook's dinners (dinners.js),
// `npm run odds -- village` how many of the people who are sent out in the village don't come back (village.js), by who goes,
// and `npm run odds -- ruin` about the ruined lighthouse: what each broken thing does to a night, and how far one run after the other gets while it's repaired.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DANGERS } from "../src/forecasts.js";
import { PEOPLE } from "../src/people.js";
import { LENSES } from "../src/lens.js";
import { RUIN } from "../src/ruin.js";
import { NIGHTS } from "../src/village.js";
import { UPGRADES } from "../src/upgrades.js";
import { shareLostOnIce } from "./onice.js";
import { usual, WHALE_NIGHT } from "../src/trying.js";
import { leads, person, PICKS, playRun, playVillage, shareLost, villager, WINDOWS } from "./player.js";

const [what = "nights", name] = process.argv.slice(2);
if (!name) for (const window of Object.keys(WINDOWS)) spawn(process.execPath, [fileURLToPath(import.meta.url), what, window], { stdio: "inherit" });
else if (what === "upgrades") {
  const ids = Object.keys(UPGRADES);
  const worth = (has) => `${Math.round((100 * [6, 8].reduce((sum, night) => sum + shareLost({ night, size: WINDOWS[name], has, play: person() }, 70), 0)) / 2)}%`;
  console.log(`\nBoats lost on nights 6 and 8 with one upgrade, by a player more like a person, ${name}\nNone ${worth({})}, ${ids.map((id) => `${UPGRADES[id].name} ${worth({ [id]: 1 })}`).join(", ")}`);
} else if (what === "forecasts") {
  const share = (night, tonight) => `${Math.round(100 * shareLost({ night, size: WINDOWS[name], tonight, play: person() }, 90))}%`;
  const table = Object.fromEntries([["usual", {}], ...Object.keys(DANGERS).map((id) => [DANGERS[id].name, { id }])].map(([label, { id }]) => [label, Object.fromEntries([5, 6, 8].filter((night) => !id || DANGERS[id].from < night).flatMap((night) =>
    id ? [[`${night}, more`, share(night, { more: id })], [`${night}, none`, share(night, { none: id })]] : [[`${night}, more`, share(night, null)]]))]));
  console.log(`\nBoats lost with more or none of a danger, on nights 5, 6 and 8, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "village") {
  const first = (...order) => (game) => [order.find((who) => game.people.includes(who)) ?? game.people[0]], many = 30;
  const ways = { "The cook goes": [first("cook")], "The carpenter goes": [first("carpenter", "cook")], "The pirate goes": [first("pirate", "carpenter", "cook")], "Two go on night 5": [(game) => (game.night === NIGHTS ? game.people.slice(0, 2) : first("cook")(game))], "Anybody, and they get no light": [undefined, () => villager({ minds: false })] };
  const row = (picks, play = villager) => {
    let missing = 0, trips = 0, fetched = 0;
    for (let seed = 1; seed <= many; seed++) {
      const { village } = playVillage({ size: WINDOWS[name], seed, picks, play: play(), watch: (_, happened) => { for (const one of happened) if (one.what === "morning") missing += one.missing.length; } });
      trips += village.trips.length;
      fetched += village.fetched.length + village.pot;
    }
    return { "don't come back": `${Math.round((100 * missing) / trips)}%`, "fetched, of 5": (fetched / many).toFixed(1) };
  };
  const table = Object.fromEntries(Object.entries(ways).map(([label, way]) => [label, row(...way)]));
  console.log(`\nFive nights in the village, ${many} times each, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "ice") {
  const row = (play, nights = 20) => Object.fromEntries([1, 2, 3, 4, 5].map((night) => {
    const { share, oil } = shareLostOnIce({ night, size: WINDOWS[name], play }, nights);
    return [`Night ${night}`, `${Math.round(share * 100)}%${oil ? `, dry ${oil.toFixed(1)}` : ""}`];
  }));
  const like = (how) => row(() => person(how));
  const table = { careful: row(() => (game) => leads(game)), "more like a person": like(), "ignores whales": like({ feeds: false }), "ignores ice and icebergs": like({ looks: false }), "bunches boats": like({ gathers: true }), "does nothing": row(undefined, 6) };
  console.log(`\nBoats lost on the icy sea, and how many times a night the oil ran out, ${name}`);
  console.table(table);
} else if (what === "lenses") {
  const RUNS = 160, share = (many) => `${Math.round((100 * many) / RUNS)}%`, table = Object.fromEntries(Object.entries(LENSES).map(([lens, { name: called }]) => {
    const runs = Array.from({ length: RUNS }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, sails: true, lens }));
    return [called, { "Sailed home": share(runs.filter((g) => g.homes).length), "Over by night 4": share(runs.filter((g) => !g.homes && g.night < 5).length), "Usual night": (runs.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1) }];
  }));
  console.log(`\nWhole runs with each lens, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "veils") {
  const RUNS = 100, NIGHTS = [2, 4, 6, 8], size = WINDOWS[name], share = (many) => `${Math.round((100 * many) / RUNS)}%`;
  const table = Object.fromEntries([["No fog on them", false, {}], ["Fog, and minds the light", true, {}], ["Fog, and ignores it", true, { blind: true }]].map(([label, veiled, how]) => {
    const runs = Array.from({ length: RUNS }, (_, i) => playRun({ size, seed: i + 1, sails: true, veiled, play: person(how) }));
    return [label, {
      ...Object.fromEntries(NIGHTS.map((night) => [`Night ${night}`, `${Math.round(100 * shareLost({ night, size, veiled, play: person(how) }, 60))}%`])),
      "Sailed home": share(runs.filter((g) => g.homes).length), "Over by night 4": share(runs.filter((g) => !g.homes && g.night < 5).length), "Usual night": (runs.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1),
    }];
  }));
  console.log(`\nBoats lost with fog on the rocks, and whole runs, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "ruin") {
  const all = Object.keys(RUIN), nights = [1, 2, 3, 5, 7], row = (broken) => Object.fromEntries(nights.map((night) => [`Night ${night}`, `${Math.round(100 * shareLost({ night, size: WINDOWS[name], broken, play: person() }, 60))}%`]));
  const table = { "Nothing broken": row([]), ...Object.fromEntries(all.map((id) => [RUIN[id].name, row([id])])), "All of it": row(all) };
  const usual = ["camp", "make", "need", "dock", "lighthouse", "garden"], RUNS = 40, AFTER = 4;
  /** The night each run got to, and how many sailed home, for runs one after the other. What's repaired in one still is in the next. */
  const career = (day, from) => {
    const runs = Array.from({ length: AFTER }, () => []);
    for (let i = 0; i < RUNS; i++) for (let nth = 0, broken = from; nth < AFTER; nth++) {
      const end = playRun({ size: WINDOWS[name], seed: 1000 * nth + i + 1, day, broken, sails: true });
      runs[nth].push(end);
      broken = end.broken;
    }
    const mean = (list, of) => list.reduce((sum, one) => sum + of(one), 0) / list.length;
    return Object.fromEntries(runs.map((list, nth) => [`Run ${nth + 1}`, `night ${mean(list, (g) => Math.min(9, g.night)).toFixed(1)}, ${Math.round(100 * mean(list, (g) => (g.homes ? 1 : 0)))}% home, ${mean(list, (g) => g.broken.length).toFixed(1)} left`]));
  };
  const runs = { "Nothing broken": career(usual, []), "Never repairs": career(usual, all), "Repairs all he can": career(["camp", "repair", ...usual.slice(1)], all), "Repairs with some left": career(["camp", "spare", ...usual.slice(1)], all) };
  console.log(`\nBoats lost in the ruined lighthouse, by a player more like a person, ${name}`);
  console.table(table);
  console.log("How far runs get, and how much is still broken after each");
  console.table(runs);
} else if (what === "loads") {
  const RUNS = 120, share = (n) => `${Math.round((100 * n) / RUNS)}%`;
  const table = Object.fromEntries([["None comes", { hauls: false }], ["Like any other", {}], ["Goes for it first", { play: () => person({ loads: "first" }) }], ["Supplies first, when short", { play: () => person({ loads: "waits" }) }]].map(([called, { play = person, ...how }]) => {
    const runs = Array.from({ length: RUNS }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, sails: true, play: play(), ...how }));
    return [called, { "Sailed home": share(runs.filter((g) => g.homes).length), "Over by night 4": share(runs.filter((g) => !g.homes && g.night < 5).length), "Usual night": (runs.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1), "Upgrades": (runs.reduce((sum, g) => sum + Object.keys(g.has).length, 0) / RUNS).toFixed(1) }];
  }));
  console.log(`\nWhole runs with the boat with an upgrade, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "dinners") {
  const RUNS = 160, share = (n) => `${Math.round((100 * n) / RUNS)}%`, oily = true;
  const table = Object.fromEntries([["As in the game, with soup", {}], ["Oil, and he makes nothing", { oily, cooks: "nothing" }], ["Always coffee", { oily, cooks: "coffee" }], ["Always pie", { oily, cooks: "pie" }], ["Always stew", { oily, cooks: "stew" }], ["Whichever fits the night", { oily }]].map(([called, how]) => {
    const runs = Array.from({ length: RUNS }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, sails: true, people: ["cook"], ...how }));
    return [called, { "Sailed home": share(runs.filter((g) => g.homes).length), "Over by night 4": share(runs.filter((g) => !g.homes && g.night < 5).length), "Usual night": (runs.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1) }];
  }));
  console.log(`\nWhole runs with the cook there, with supplies and with oil, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "squid") {
  const share = (night, lens, squid, play) => `${Math.round(100 * shareLost({ night, size: WINDOWS[name], lens, tonight: { set: { ...usual(night), kaiju: 0, load: 0, ship: 0, squid } }, play }, 40))}%`;
  const rows = [["No squid", 0], ["Leads them off", 1], ["Ignores them", 1, { lures: false }], ["Only puts the light down", 1, { lures: "flicks" }], ["Two packs, leads them off", 2], ["Two packs, ignores them", 2, { lures: false }]];
  for (const lens of Object.keys(LENSES)) {
    const table = Object.fromEntries(rows.filter(([, , how]) => how?.lures !== "flicks" || lens === "clear").map(([label, squid, how]) => [label, Object.fromEntries([4, 6, 8].flatMap((night) => [[`${night}, perfect aim`, share(night, lens, squid, (game) => leads(game, how))], [`${night}, a person`, share(night, lens, squid, person(how))]]))]));
    console.log(`\nBoats lost on nights 4, 6 and 8 with a pack of squid, ${LENSES[lens].name}, ${name}`);
    console.table(table);
  }
} else if (what === "whale") {
  const share = (night, lens, more, play) => `${Math.round(100 * shareLost({ night, size: WINDOWS[name], lens, tonight: { set: { ...WHALE_NIGHT.dangers, ...more } }, play }, 60))}%`;
  const rows = [["No squid", { squid: 0, whale: 0 }], ["Squid, leads them off", { whale: 0 }], ["Squid, ignores them", { whale: 0 }, { lures: false }], ["A whale, leads them to her", {}], ["A whale, leads them only to her", {}, { whales: "only" }], ["A whale, ignores the squid", {}, { lures: false }]];
  for (const lens of Object.keys(LENSES)) {
    const table = Object.fromEntries(rows.map(([label, more, how]) => [label, Object.fromEntries([4, 8].flatMap((night) => [[`${night}, perfect aim`, share(night, lens, more, (game) => leads(game, how))], [`${night}, like a person`, share(night, lens, more, person(how))]]))]));
    console.log(`\nBoats lost on nights 4 and 8 with two packs of squid and a whale, and nothing else that's dangerous but rocks and fog, ${LENSES[lens].name}, ${name}`);
    console.table(table);
  }
} else if (what === "prizes") {
  const RUNS = 100, share = (n) => `${Math.round((100 * n) / RUNS)}%`, found = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden);
  const table = Object.fromEntries([["Neither brings anything", { prizes: false }], ["Never takes it", { forecast: PICKS.never }], ["Always takes it", { forecast: PICKS.always }], ["Takes it when it's needed", {}]].map(([called, how]) => {
    const runs = Array.from({ length: RUNS }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, found, sails: true, ...how }));
    return [called, { "Sailed home": share(runs.filter((g) => g.homes).length), "Usual night": (runs.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1) }];
  }));
  console.log(`\nWhole runs by what comes with a forecast, by a player more like a person, ${name}`);
  console.table(table);
} else if (what === "puffins") {
  // Whole runs that go home, with each thing done first on every day, and then boats lost on one night with the puffins out.
  const RUNS = 100, found = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden), rest = ["dock", "lighthouse", "garden"], days = { "No puffins there": [["camp", "make", "need", ...rest], false], "Doesn't feed them": [["camp", "make", "need", ...rest], true], "The puffins before the dock and the lens": [["camp", "make", "need", "puffins", ...rest], true], "The puffins first, every day": [["camp", "puffins", "make", "need", ...rest], true], "The dock first": [["camp", "dock", "make", "need", "lighthouse", "garden"], true], "The lens first": [["camp", "lighthouse", "make", "need", "dock", "garden"], true] };
  const runs = Object.fromEntries(Object.entries(days).map(([called, [day, puffins]]) => {
    const all = Array.from({ length: RUNS }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, found, sails: true, puffins, day }));
    return [called, { "Sailed home": `${all.filter((g) => g.homes).length}%`, "Usual night": (all.reduce((sum, g) => sum + g.night, 0) / RUNS).toFixed(1) }];
  }));
  console.log(`\nWhole runs with the puffins, by a player more like a person, ${name}`);
  console.table(runs);
  const lost = (options, how) => `${Math.round(100 * shareLost({ size: WINDOWS[name], ...options, play: person(how) }, 100))}%`;
  console.log(`Boats lost on one night, ${name}`);
  console.table(Object.fromEntries([4, 6, 8].map((night) => [`Night ${night}`, { "not fed": lost({ night }), fed: lost({ night, fed: true }), "fed, takes no notice": lost({ night, fed: true }, { trusts: false }) }])));
} else if (what === "runs") {
  const hidden = Object.keys(UPGRADES).filter((id) => UPGRADES[id].hidden), people = Object.keys(PEOPLE);
  const gets = (options, count = 100) => `${Math.round((100 * Array.from({ length: count }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, found: hidden, sails: true, ...options }).homes).filter(Boolean).length) / count)}%`;
  const middle = (options) => {
    const list = Array.from({ length: 50 }, (_, i) => playRun({ size: WINDOWS[name], seed: i + 1, ...options }).night).sort((a, b) => a - b);
    return `night ${list[25]} (8 in 10 between ${list[5]} and ${list[44]})`;
  };
  console.log(`\nWhere a run ends, for a player more like a person, ${name}\nDoes nothing by day: ${middle({ day: () => {} })}\nMakes nothing: ${middle({ day: ["camp", "need", "dock", "lighthouse", "garden"] })}\nThe first eight: ${middle({})}\nThe first eight, and leaves whoever could move in: ${middle({ play: person({ meets: false }) })}\nAll of them: ${middle({ found: hidden })}\nSails home with all of them: ${gets({})}, and ${gets({ play: (game) => leads(game, { tools: true }) }, 40)} with perfect aim\nThe same, and leaves whoever could move in: ${gets({ play: person({ meets: false }) })}, and ${gets({ play: (game) => leads(game, { tools: true, meets: false }) }, 40)}\nThe same, with everybody living there since an earlier run: ${gets({ people })}, and ${gets({ people, play: (game) => leads(game, { tools: true }) }, 40)}`);
} else {
  const percent = (night, how) => `${Math.round(shareLost({ night, size: WINDOWS[name], play: (game) => leads(game, how) }, 60) * 100)}%`;
  const table = Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 10].map((night) => [`Night ${night}`, {
    careful: percent(night, {}),
    "ignores bubbles": percent(night, { dodges: false }),
    "ignores pirates": percent(night, { fights: false }),
    "ignores sirens": percent(night, { chases: false }),
    "leaves sailors": percent(night, { rescues: false }),
    "doesn't fish": percent(night, { fishes: false }),
    "bunches boats": percent(night, { gathers: true }),
  }]));
  console.log(`\nBoats lost, ${name}`);
  console.table(table);
}
