// What's on the test page before a night: everything there is to pick. What the choices do is in trying.js.
import { faces } from "./dayart.js";
import { DANGERS } from "./forecasts.js";
import { lensPicks } from "./lenspage.js";
import { drawKeepsakePicks, keepsakePicks, pressedKeepsake, pressKeepsakes } from "./keepsakepage.js";
import { INTROS } from "./meet.js";
import { PEOPLE } from "./people.js";
import { inOil } from "./oilwords.js";
import { nameOf } from "./peoplewords.js";
import { DANGER_ICONS, UPGRADE_ICONS } from "./pictures.js";
import { KEEPERS } from "./rowing.js";
import { ruinPicks } from "./ruinpage.js";
import { cargo, CREW, uses } from "./supplies.js";
import { cleaned, FIGHT, HOMEWARD, MOST_CLEARED, OIL_RUN, PUFFIN_RUN, ROW_NIGHT, SIGHTS, SQUID_NIGHT, startsWith, TRY_NIGHTS, usual, WHALE_NIGHT, WHERE } from "./trying.js";
import { TRIALS, UPGRADES } from "./upgrades.js";
import { SAYS as VILLAGE } from "./villagewords.js";

const OTHERS = Object.keys(UPGRADES).filter((id) => !TRIALS.includes(id));
/** The dynamite boat, and what goes with it. */
const goWith = (what) => TRIALS.filter((id) => UPGRADES[id].with === what), SET = ["dynamite", ...goWith("dynamite")];
const CLEARED = [["None", 0], ["Half", MOST_CLEARED / 2], ["Nearly all", MOST_CLEARED]];
/** A whole run that starts with the dynamite boat, on the first day when the shed can make what goes with it. */
const DYNAMITE_RUN = { night: 3, from: "day", ends: "supplies", has: ["dynamite"] };
const SQUID = "Squid";

/** The long scenes (opening.js, goodbye.js). */
const FILMS = { opening: "The opening", goodbye: "Sailing home" };
const KEPT = "tiny-lighthouse-test-night", MUCH = ["None", "Some", "More"], WHERE_WORDS = { away: "Not there", comes: "At sea", here: "Lives here" };

/**
 * `start` is given the choice, and whether it's the same one again, and whether it begins with fishing. `introduce` shows somebody's intro, or a long scene, with what keepers left behind, and answers whether it could. `island` is what's
 * behind that in its pictures (daylight.js), and `village` starts the five nights (villagepage.js), and `glow` one night with a glow on the water or without it. Answers with how to show the page again, and whether it's there.
 */
export function tryPage(root, start, introduce, island, village, glow) {
  let choice = cleaned({ night: 4 });
  try { choice = cleaned(JSON.parse(localStorage.getItem(KEPT)) ?? choice); } catch {}

  const danger = (id, name = DANGERS[id].name) => `<div class="line"><span>${DANGER_ICONS[id]}${name}</span><div class="seg" role="group" aria-label="${name}">${MUCH.map((word, i) => `<button data-danger="${id}" data-much="${i}">${word}</button>`).join("")}</div></div>`;
  const person = (who) => `<div class="line"><span>${faces[who]}${nameOf(who)}</span><div class="seg" role="group" aria-label="${nameOf(who)}">${WHERE.map((where) => `<button data-person="${who}" data-where="${where}">${WHERE_WORDS[where]}</button>`).join("")}</div></div>`;
  const yesNo = (id, name) => `<button class="pick" data-yes="${id}">${name}</button>`;
  const trials = (ids) => `<div class="picks trials">${ids.map((id) => `<button class="pick" data-has="${id}">${UPGRADE_ICONS[id]}<span><b>${UPGRADES[id].name}</b>${UPGRADES[id].does}</span></button>`).join("")}</div>`;
  root.innerHTML = `<div class="setup"><h2>Test a night</h2>
<h3>A village</h3><p class="why">${VILLAGE}</p>
<button class="big" id="tryvillage">Start a village</button>
<h3>A glowing path</h3><p class="why">Two people are out there, and you've sent the cook and the pirate to get them. Press Glow, hold the light on one of them, move it along the way they should go, and let go. They follow the glow while you lead the other one.
The glow doesn't go around rocks unless you do. Hold the light right on them to take over.
It fades after about 25 seconds. There can be one at a time. On a keyboard, press G.</p>
<button class="big" id="tryglow">Start a night with it</button>
<div class="picks all one"><button class="pick" id="trynoglow">Start one without it</button></div>
<h3>Out in the boat</h3><p class="why">Somebody else works the lamp, and you're out on the water. Hold on the water to row there. Press your own boat to wave your lantern, and the light comes to you. There's another lamp far out: row to it, then row home. Hit two rocks and the boat sinks.\nPick who gets the light.</p>
<div class="picks">${Object.keys(KEEPERS).map((who) => `<button class="pick" data-row="${who}">${faces[who]}${nameOf(who).replace(/^./, (first) => first.toUpperCase())}</button>`).join("")}</div>
${keepsakePicks()}
<h3>Oil and dinners</h3><p class="why">Supplies are oil here, and you lose when it runs out. How long your light is on makes no difference. The cook lives with you and makes one dinner a day. You pick which, and he needs food for it. A boat with a green lamp or a fishing boat can bring some.</p>
<button class="big" id="tryoil">Start an oil run</button><p class="why">It starts on the day before night 3, and goes on until you run out or sail home.</p>
<h3>A squid pack</h3><p class="why">Six squid come up, flashing red, and swim to your light. If the light is on a boat, they pull the boat under. Shine the light somewhere else to lead them away, then go back for the boat. No pirates or sea monsters come that night.</p>
<button class="big" id="trysquid">Start a night with squid</button>
<h3>A whale</h3><p class="why">Two packs of squid come, and a whale comes up to eat them. She follows your light, and so do the squid, so you can bring them together. When squid get close to her, she goes after them by herself, and the squid that she eats don't come back.</p>
<button class="big" id="trywhale">Start a night with a whale</button>
<h3>Puffins</h3><p class="why">Five puffins live in the cliff at the end of the island. Feed them by day, and that night they circle over the place where a sea monster, pirates or sirens are about to come. The danger still comes, but you have time to get your boats out of the way. Feeding them is one of your three things for the day.</p>
<button class="big" id="trypuffins">Start a day with puffins</button><p class="why">It starts on the day before night 6, and goes on until you run out of supplies or sail home.</p>
<h3>A kaiju fight</h3><p class="why">A kaiju swims around, closer and closer to the lighthouse. A battleship comes to help. Lead it into the ring around the kaiju with your light, and keep it there until its guns fire. It takes six hits. You also have one bomb pie from the cook to throw at it, which counts as a hit. In the game it's on night 8, before all the boats.</p>
<button class="big" id="tryfight">Start the fight</button>
<h3>Fishing up close</h3><p class="why">Fishing with the look of the opening and the goodbye. Pull when the float goes under, three times. Every day on this page has it, and the game doesn't have it yet.</p>
<button class="big" id="tryfish">Start fishing</button>
<h3>Opening and goodbye</h3><p class="why">The opening plays the first time anybody starts the game. The goodbye plays when you've sailed home.</p>
<div class="picks">${Object.entries(FILMS).map(([which, name]) => `<button class="pick" data-meet="${which}">${name}</button>`).join("")}</div>
<h3>Intros</h3><p class="why">Press one to play it. The nights you test don't have intros, unless you turn that on here. The kaiju and its battleship always have theirs.</p>
<div class="picks" id="trymeets">${INTROS.map(([who, name]) => `<button class="pick" data-meet="${who}">${name}</button>`).join("")}</div><p class="why" id="trymeetsaid" role="status" hidden>Couldn't load the pictures. Check your connection, then try again.</p>
<div class="picks all one"><button class="pick" id="tryintros">Play intros with nights too</button></div><p class="why">A danger's intro comes at the end of the night before it: the sea monster after night 1, pirates after night 2, sirens after night 5, and the kaiju after night 7. Your ship home is seen after night 6.</p>
<h3>Any other night</h3>
<div class="line"><span>Night</span><div class="seg"><button data-by="-1" aria-label="An earlier night">−</button><output id="trynight"></output><button data-by="1" aria-label="A later night">+</button></div></div>
<h3>Start with</h3><div class="picks"><button class="pick" data-from="night">The night</button><button class="pick" data-from="day">The day before it</button></div>
${lensPicks()}
${ruinPicks()}
<h3>New to try</h3><p class="why">Each one gives you something and takes something away. They aren't in the game yet.</p>
${trials(TRIALS.filter((id) => !UPGRADES[id].with))}
<h3>A dynamite run</h3><p class="why">These go together. You can pick them for one night, or play a whole run with them.</p>
${trials(SET)}
<div class="line" id="trycleared"><span>Rocks blown up before</span><div class="seg" role="group" aria-label="Rocks blown up before">${CLEARED.map(([word, many]) => `<button data-cleared="${many}">${word}</button>`).join("")}</div></div>
<div class="picks all one"><button class="pick" id="tryrun">Start a dynamite run</button></div><p class="why">It starts on the day before night 3, with only the Dynamite boat. One of the three things in the shed always goes with it.</p>
<h3>Dangers</h3>${Object.keys(DANGERS).map((id) => danger(id)).join("")}${danger("squid", SQUID)}
<div class="picks all">${yesNo("veils", "Fog on the rocks")}${yesNo("kaiju", "Kaiju first")}${yesNo("whale", "A whale, when squid come")}<button class="pick" id="tryfed">Puffins on the island</button></div>
<h3>Boats</h3><div class="picks">${yesNo("fish", "Fishing boat")}${yesNo("load", "Boat with an upgrade")}${yesNo("food", "Boat with food")}${yesNo("ship", "Your ship home")}</div>
<h3>People</h3>${Object.keys(PEOPLE).map(person).join("")}
<h3>Upgrades</h3><div class="picks">${OTHERS.map((id) => `<button class="pick" data-has="${id}" title="${UPGRADES[id].does}">${UPGRADE_ICONS[id]}${UPGRADES[id].name}</button>`).join("")}</div>
<div class="picks all"><button class="pick" data-all="1">Pick all</button><button class="pick" data-all="0">Pick none</button></div>
<h3>What ends it</h3><div class="picks"><button class="pick" data-ends="never">Nothing</button><button class="pick" data-ends="supplies">Running out of supplies, as in the game</button><button class="pick" data-ends="oil">Running out of oil, with dinners</button></div>
<p id="tryends"></p>
</div><div class="setupgo"><button class="big" id="trygo"></button></div>`;

  drawKeepsakePicks(root, island);
  const press = (el, on) => el.setAttribute("aria-pressed", !!on);
  function show() {
    pressKeepsakes(root, choice.keepsakes);
    root.querySelector("#trynight").textContent = choice.night;
    for (const el of root.querySelectorAll("button")) {
      const { danger, much, person, where, yes, has, ends, from, by, cleared, broken, lens } = el.dataset;
      if (lens) press(el, choice.lens === lens && !choice.broken.includes("lens"));
      if (broken) press(el, choice.broken.includes(broken));
      if (danger) press(el, choice.dangers[danger] === Number(much));
      if (person) press(el, choice.people[person] === where);
      if (yes) press(el, choice.dangers[yes]);
      if (has) press(el, choice.has.includes(has));
      if (ends) press(el, choice.ends === ends);
      if (from) press(el, choice.from === from);
      if (cleared) press(el, choice.cleared === Number(cleared));
      if (by) el.disabled = choice.night + Number(by) < 1 || choice.night + Number(by) > TRY_NIGHTS;
    }
    press(root.querySelector("#tryintros"), choice.intros);
    press(root.querySelector("#tryfed"), choice.puffins);
    root.querySelector("#trycleared").hidden = !choice.has.includes("blast");
    // Nobody can do anything with food otherwise.
    root.querySelector("[data-yes=food]").hidden = choice.ends !== "oil";
    const heavy = choice.has.includes("heavy");
    const supplies = `You start with ${startsWith(choice)} supplies.\nA boat that gets in brings ${cargo({ heavy })}.\nSailors who are picked up bring ${CREW}, and so does whoever moves in.\nNight ${choice.night} uses ${uses(choice.night)}, and each night after it uses 2 more.\nThe nights go on until you run out or sail home.`;
    root.querySelector("#tryends").textContent = {
      never: `Lose as many boats as you like.\nIt's over after this night.${heavy ? "\nSupplies aren't counted then, so Full holds only makes boats slow to turn." : ""}`,
      supplies, oil: `${inOil(supplies)}\nYou have food for 1 dinner.${choice.people.cook === "here" ? "" : " Pick \"Lives here\" for the cook under People, or nobody can make it."}`,
    }[choice.ends];
    root.querySelector("#trygo").textContent = `Start ${choice.from} ${choice.night}`;
  }
  const keepChoice = () => { try { localStorage.setItem(KEPT, JSON.stringify(choice)); } catch {} };
  /** A night with what keepers left behind in it. */
  const withThem = (night) => cleaned({ intros: choice.intros, ...night, keepsakes: choice.keepsakes });
  function keepThem(keepsakes) {
    choice = cleaned({ ...choice, keepsakes });
    keepChoice();
    show();
  }
  let last = null;
  function begin(picked, again = false, fishes = false) {
    last = picked;
    root.hidden = true;
    start(structuredClone(picked), again, fishes);
  }
  /** Its pictures can take a while, and until they're here the button says so. */
  async function meet(el) {
    if (el.ariaBusy) return;
    const name = el.textContent, said = root.querySelector("#trymeetsaid");
    [el.ariaBusy, el.textContent, said.hidden] = ["true", "Loading…", true];
    el.closest(".picks").after(said);
    said.hidden = await introduce(el.dataset.meet, el.dataset.knit ? { ...choice.keepsakes, hat: true } : choice.keepsakes).catch(() => false);
    if (!said.hidden) said.scrollIntoView({ block: "center" }); // Or the bar at the bottom can be over it.
    [el.ariaBusy, el.textContent] = [null, name];
  }
  root.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    // What's picked for the other nights stays as it is.
    const { intros } = choice;
    if (el.id === "tryvillage") return root.hidden = true, village();
    if (el.id === "tryglow" || el.id === "trynoglow") return root.hidden = true, glow(el.id === "tryglow");
    if (el.dataset.row) return begin({ ...withThem(ROW_NIGHT), row: el.dataset.row });
    if (el.id === "tryfight") return begin(withThem(FIGHT));
    if (el.id === "tryfish") return begin(withThem(SIGHTS.day), false, true);
    if (el.id === "trysquid") return begin(withThem(SQUID_NIGHT));
    if (el.id === "trywhale") return begin(withThem(WHALE_NIGHT));
    if (el.id === "trypuffins") return begin(withThem(PUFFIN_RUN));
    if (el.id === "tryoil") return begin(withThem(OIL_RUN));
    if (el.id === "trysail") return begin(withThem(HOMEWARD));
    if (el.dataset.sight) return begin(withThem(SIGHTS[el.dataset.sight]));
    const keepsakes = pressedKeepsake(el.dataset, choice.keepsakes);
    if (keepsakes) return keepThem(keepsakes);
    if (el.id === "tryintros") {
      choice.intros = !intros;
      show();
      return keepChoice();
    }
    if (el.id === "tryfed") {
      choice.puffins = !choice.puffins;
      show();
      return keepChoice();
    }
    if (el.dataset.meet) return void meet(el);
    const { danger, much, person, where, yes, has, ends, from, by, all, cleared, broken, lens } = el.dataset;
    // Another night has its own dangers.
    if (by) choice = cleaned({ ...choice, night: choice.night + Number(by), dangers: usual(choice.night + Number(by)) });
    if (danger) choice.dangers[danger] = Number(much);
    if (person) choice.people[person] = where;
    if (yes) choice.dangers[yes] = choice.dangers[yes] ? 0 : 1;
    if (has) choice.has = choice.has.includes(has) ? choice.has.filter((id) => id !== has && UPGRADES[id].with !== has) : [...choice.has, has];
    if (all) choice.has = [...choice.has.filter((id) => TRIALS.includes(id)), ...(all === "1" ? OTHERS : [])];
    if (ends) choice.ends = ends;
    if (from) choice.from = from;
    if (cleared) choice.cleared = Number(cleared);
    if (broken) choice.broken = choice.broken.includes(broken) ? choice.broken.filter((id) => id !== broken) : [...choice.broken, broken];
    if (lens) Object.assign(choice, { lens, broken: choice.broken.filter((id) => id !== "lens") });
    const run = el.id === "tryrun";
    choice = run ? withThem(DYNAMITE_RUN) : cleaned(choice);
    show();
    if (!run && el.id !== "trygo") return;
    keepChoice();
    begin(choice);
  });
  show();
  return {
    get open() { return !root.hidden; },
    /** The last one that was started. */
    again: () => begin(last, true),
    /** He leaves something behind, and it's there from then on. */
    keepThem, sailHome: () => begin(withThem(HOMEWARD)),
    show() {
      root.hidden = false;
      show();
    },
  };
}
