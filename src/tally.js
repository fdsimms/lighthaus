// How a night or a run went, on a panel: the boats that got in, what they brought, and what that leaves, counted one after the other. A press shows it
// all at once. What's on it comes from results.js.
import { FEATS } from "./feats.js";
import { ICONS, UPGRADE_ICONS } from "./pictures.js";
import { calm } from "./settings.js";
import { UPGRADES } from "./upgrades.js";

const boat = (inside) => `<i class="${inside ? "in" : "gone"}">${ICONS.sail}</i>`;
const number = ({ sign = "", of }, now) => `${sign}${now}${of ? ` of ${of}` : ""}`;

/** `feats` are the ones that were just done, and `found` the upgrades later runs can have. */
export function showTally(sheets, sounds, { title, fleet = null, before = [], rows, icon = ICONS.crate, lines = [], stamp, feats = [], found = [], buttons, name = "tally" }) {
  const said = (list) => (list.length ? `<p class="step">${list.join("<br>")}</p>` : "");
  const news = feats.length || found.length ? `<div class="news step"><h3>${feats.length ? (feats.length > 1 ? "New feats" : "New feat") : "New in the shed from now on"}</h3><ul>${feats.map((id) => `<li>${ICONS.medal}<span>${FEATS[id].name}</span></li>`).join("")}</ul>${feats.length && found.length ? "<h3>New in the shed from now on</h3>" : ""}${found.length ? `<ul>${found.map((id) => `<li>${UPGRADE_ICONS[id]}<span>${UPGRADES[id].name}</span></li>`).join("")}</ul>` : ""}</div>` : "";
  const html = `${said(before)}${fleet ? `<div class="fleet" role="img" aria-label="${fleet.in} of ${fleet.of} boats got in">${Array.from({ length: fleet.of }, (_, i) => boat(i < fleet.in)).join("")}</div>` : ""}
<dl>${rows.map((row) => `<div class="step ${row.sum ? "sum" : ""}"><dt>${row.word}</dt><dd>${row.sum ? icon : ""}<b>${number(row, row.to)}</b></dd></div>`).join("")}</dl>${said(lines)}${news}${stamp ? `<strong class="stamp step">${stamp}</strong>` : ""}`;
  const sheet = sheets.open({ name, title, html, buttons }), { el, shade, press } = sheet;
  let skipped = calm.matches;
  const wait = (ms) => new Promise((done) => (skipped || !el.isConnected ? done() : setTimeout(done, ms))), steps = [...el.querySelectorAll(".step")];
  const ready = (on) => { for (const button of press) button.disabled = !on; };
  const come = (what) => {
    what.classList.add("there");
    // On a small window there can be more than fits.
    what.scrollIntoView({ block: "nearest" });
  };
  el.classList.add("counting");
  ready(false);
  shade.addEventListener("pointerdown", () => (skipped = true));
  const key = () => (skipped = true);
  addEventListener("keydown", key);
  async function count() {
    await wait(350);
    if (before.length) come(steps.shift()), await wait(700);
    for (const [i, one] of [...el.querySelectorAll(".fleet i")].entries()) {
      come(one);
      if (!skipped) one.classList.contains("in") ? sounds.count(i) : sounds.dull();
      await wait(230);
    }
    for (const row of rows) {
      const line = steps.shift(), out = line.querySelector("b"), from = row.from ?? 0, many = Math.abs(row.to - from);
      come(line);
      // The bigger it is, the faster it goes.
      for (let i = 1; i <= many && !skipped; i++) {
        out.textContent = number(row, from + Math.sign(row.to - from) * i);
        if (many < 26 || i % 3 === 0) sounds.count(row.sign === "−" ? 0 : Math.min(i, 9));
        await wait(Math.min(55, 700 / many));
      }
      out.textContent = number(row, row.to);
      await wait(190);
    }
    for (const step of steps) {
      come(step);
      if (step.classList.contains("stamp")) sounds.crate(), sounds.cheer();
      else if (step.classList.contains("news")) sounds.medal();
      await wait(420);
    }
    for (const step of el.querySelectorAll(".step, .fleet i")) come(step);
    removeEventListener("keydown", key);
    // A press that was still meant for the count, or for a boat, doesn't close it.
    await new Promise((done) => setTimeout(done, name === "ended" ? 700 : 350));
    ready(true);
    if (el.isConnected) sheet.focus();
  }
  count();
  return sheet;
}
