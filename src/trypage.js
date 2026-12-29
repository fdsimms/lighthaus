// What's on the test page before a night: everything there is to pick. What the choices do is in trying.js.
import { faces } from "./dayart.js";
import { DANGERS } from "./forecasts.js";
import { PEOPLE } from "./people.js";
import { nameOf } from "./peoplewords.js";
import { DANGER_ICONS, UPGRADE_ICONS } from "./pictures.js";
import { cargo, CREW, uses } from "./supplies.js";
import { cleaned, startsWith, TRY_NIGHTS, usual, WHERE } from "./trying.js";
import { TRIALS, UPGRADES } from "./upgrades.js";

const OTHERS = Object.keys(UPGRADES).filter((id) => !TRIALS.includes(id));

const KEPT = "tiny-lighthouse-test-night", MUCH = ["None", "Some", "More"], WHERE_WORDS = { away: "Not there", comes: "At sea", here: "Lives here" };

/** `start` is given the choice. Answers with how to show the page again, and whether it's there. */
export function tryPage(root, start) {
  let choice = cleaned({ night: 4 });
  try { choice = cleaned(JSON.parse(localStorage.getItem(KEPT)) ?? choice); } catch {}

  const danger = (id) => `<div class="line"><span>${DANGER_ICONS[id]}${DANGERS[id].name}</span><div class="seg" role="group" aria-label="${DANGERS[id].name}">${MUCH.map((word, i) => `<button data-danger="${id}" data-much="${i}">${word}</button>`).join("")}</div></div>`;
  const person = (who) => `<div class="line"><span>${faces[who]}${nameOf(who)}</span><div class="seg" role="group" aria-label="${nameOf(who)}">${WHERE.map((where) => `<button data-person="${who}" data-where="${where}">${WHERE_WORDS[where]}</button>`).join("")}</div></div>`;
  const yesNo = (id, name) => `<button class="pick" data-yes="${id}">${name}</button>`;
  root.innerHTML = `<div class="setup"><h2>Test a night</h2>
<div class="line"><span>Night</span><div class="seg"><button data-by="-1" aria-label="An earlier night">−</button><output id="trynight"></output><button data-by="1" aria-label="A later night">+</button></div></div>
<h3>Start with</h3><div class="picks"><button class="pick" data-from="night">The night</button><button class="pick" data-from="day">The day before it</button></div>
<h3>New to try</h3><p class="why">Each one gives you something and takes something away. They aren't in the game yet.</p>
<div class="picks trials">${TRIALS.map((id) => `<button class="pick" data-has="${id}">${UPGRADE_ICONS[id]}<span><b>${UPGRADES[id].name}</b>${UPGRADES[id].does}</span></button>`).join("")}</div>
<h3>Dangers</h3>${Object.keys(DANGERS).map(danger).join("")}
<h3>Boats</h3><div class="picks">${yesNo("fish", "Fishing boat")}${yesNo("ship", "Your ship home")}</div>
<h3>People</h3>${Object.keys(PEOPLE).map(person).join("")}
<h3>Upgrades</h3><div class="picks">${OTHERS.map((id) => `<button class="pick" data-has="${id}" title="${UPGRADES[id].does}">${UPGRADE_ICONS[id]}${UPGRADES[id].name}</button>`).join("")}</div>
<div class="picks all"><button class="pick" data-all="1">Pick all</button><button class="pick" data-all="0">Pick none</button></div>
<h3>What ends it</h3><div class="picks"><button class="pick" data-ends="never">Nothing</button><button class="pick" data-ends="supplies">Running out of supplies, as in the game</button></div>
<p id="tryends"></p>
</div><div class="setupgo"><button class="big" id="trygo"></button></div>`;

  const press = (el, on) => el.setAttribute("aria-pressed", !!on);
  function show() {
    root.querySelector("#trynight").textContent = choice.night;
    for (const el of root.querySelectorAll("button")) {
      const { danger, much, person, where, yes, has, ends, from, by } = el.dataset;
      if (danger) press(el, choice.dangers[danger] === Number(much));
      if (person) press(el, choice.people[person] === where);
      if (yes) press(el, choice.dangers[yes]);
      if (has) press(el, choice.has.includes(has));
      if (ends) press(el, choice.ends === ends);
      if (from) press(el, choice.from === from);
      if (by) el.disabled = choice.night + Number(by) < 1 || choice.night + Number(by) > TRY_NIGHTS;
    }
    const heavy = choice.has.includes("heavy");
    root.querySelector("#tryends").textContent = {
      never: `Lose as many boats as you like.\nIt's over after this night.${heavy ? "\nSupplies aren't counted then, so Full holds only makes boats slow to turn." : ""}`,
      supplies: `You start with ${startsWith(choice.night)} supplies.\nA boat that gets in brings ${cargo({ heavy })}.\nSailors who are picked up bring ${CREW}, and so does whoever moves in.\nNight ${choice.night} uses ${uses(choice.night)}, and each night after it uses 2 more.\nThe nights go on until you run out or sail home.`,
    }[choice.ends];
    root.querySelector("#trygo").textContent = `Start ${choice.from} ${choice.night}`;
  }
  root.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const { danger, much, person, where, yes, has, ends, from, by, all } = el.dataset;
    // Another night has its own dangers.
    if (by) choice = cleaned({ ...choice, night: choice.night + Number(by), dangers: usual(choice.night + Number(by)) });
    if (danger) choice.dangers[danger] = Number(much);
    if (person) choice.people[person] = where;
    if (yes) choice.dangers[yes] = choice.dangers[yes] ? 0 : 1;
    if (has) choice.has = choice.has.includes(has) ? choice.has.filter((id) => id !== has) : [...choice.has, has];
    if (all) choice.has = [...choice.has.filter((id) => TRIALS.includes(id)), ...(all === "1" ? OTHERS : [])];
    if (ends) choice.ends = ends;
    if (from) choice.from = from;
    choice = cleaned(choice);
    show();
    if (el.id !== "trygo") return;
    try { localStorage.setItem(KEPT, JSON.stringify(choice)); } catch {}
    root.hidden = true;
    start(structuredClone(choice));
  });
  show();
  return {
    get open() { return !root.hidden; },
    show: () => void (root.hidden = false),
  };
}
