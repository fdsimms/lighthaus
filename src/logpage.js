// The keeper's log, on a sheet: what has been done in all the runs, what there is to find, and what the keeper and the lighthouse can look like. log.js counts.
import { COAT_NAMES, FEAT_COATS } from "./coats.js";
import { faces, icons } from "./dayart.js";
import { LETTERS } from "./day.js";
import { FOUND_LETTERS } from "./daywords.js";
import { FEATS, giverOf } from "./feats.js";
import { drawKeepsakePicks, pictureOf } from "./keepsakepage.js";
import { keepsakePicture } from "./keepsakeart.js";
import { ALL_KEEPSAKES, HATS, hasPattern, PATTERNS, wasLeft, wordsFor } from "./keepsakes.js";
import { DANGERS } from "./forecasts.js";
import { hasCoat, hasHat, hasPaint } from "./log.js";
import { ABOUT } from "./nightwords.js";
import { PAINTS, paintOf } from "./paint.js";
import { PEOPLE } from "./people.js";
import { FOLK } from "./peoplewords.js";
import { DANGER_ICONS, ICONS, keeperOf, paper, UPGRADE_ICONS } from "./pictures.js";
import { TRIALS, UPGRADES } from "./upgrades.js";

const name = (id) => id[0].toUpperCase() + id.slice(1);
const row = (icon, title, words, has) => `<li class="${has ? "" : "not"}">${icon}<span><b>${title}</b>${words}</span></li>`;
const part = (title, there, all, list, words = "") => `<h3>${title} <i>${there} of ${all}</i></h3>${words && `<p>${words}</p>`}<ul>${list}</ul>`;
const gift = ({ gives: { coat, paint, hat } = {} }) => [coat && `${name(coat)} coat`, paint && `${PAINTS[paint].name} paint`, hat && HATS[hat]].filter(Boolean).map((one) => `<em>${one}</em>`).join("");

/** `looks` is called when another coat, hat or paint was picked, and `island` makes what's behind the pictures of what keepers left (daylight.js). */
export function openLog(sheets, { log, kept, sounds, looks, island }) {
  const { found, people, letters, homes, best, keepsakes } = kept, feats = Object.entries(FEATS), upgrades = Object.entries(UPGRADES).filter(([id]) => !TRIALS.includes(id));
  const pages = {
    Feats: () => part("Feats", log.feats.length, feats.length, feats.map(([id, feat]) => row(ICONS.medal, feat.name, `${feat.how}${gift(feat)}`, log.feats.includes(id))).join("")),
    Found: () => {
      const has = (id) => !UPGRADES[id].hidden || found.includes(id);
      return part("People", people.length, Object.keys(PEOPLE).length, Object.entries(PEOPLE).map(([id, one]) => row(faces[id], people.includes(id) ? one.name : "Not met", people.includes(id) ? FOLK[id].does : "", people.includes(id))).join(""), people.length ? "Each day, one of them can help you." : "")
        + part("Left by keepers", ALL_KEEPSAKES.filter((id) => wasLeft(keepsakes, id)).length, ALL_KEEPSAKES.length, ALL_KEEPSAKES.map((id) => { const has = wasLeft(keepsakes, id); return row(pictureOf(id), wordsFor(id).name, has ? wordsFor(id).says : "", has); }).join(""), "Each time you sail home, you can leave one of these.")
        + part("Upgrades", upgrades.filter(([id]) => has(id)).length, upgrades.length, upgrades.map(([id, one]) => row(UPGRADE_ICONS[id], has(id) ? one.name : "Not found", has(id) ? one.does : "", has(id))).join(""))
        + part("Dangers", log.met.length, Object.keys(DANGERS).length, Object.entries(DANGERS).map(([id, one]) => row(DANGER_ICONS[id], log.met.includes(id) ? one.name : "Not met", log.met.includes(id) ? ABOUT[id] : "", log.met.includes(id))).join(""))
        + `<h3>Letters <i>${letters} of ${LETTERS}</i></h3><div class="letters">${Array.from({ length: LETTERS }, (_, i) => `<button class="pick" data-letter="${i}" aria-label="Letter ${i + 1}" ${i < letters ? "" : "disabled"}>${icons.bottle}</button>`).join("")}</div>`;
    },
    Looks: () => {
      const look = (what, id, title, has, how) => `<button class="look" data-look="${what}" data-id="${id ?? ""}" aria-pressed="${(log[what] ?? null) === id}" ${has ? "" : "disabled"}><canvas></canvas><span><b>${title}</b>${has ? "" : how}</span></button>`;
      const from = (kind, id) => FEATS[giverOf(kind, id)].how, sail = (id) => { const more = COAT_NAMES.indexOf(id) - homes; return more > 1 ? `Sail home ${more} more times.` : homes ? "Sail home once more." : "Sail home."; };
      return `<h3>The keeper's coat</h3><div class="looks">${look("coat", null, "Each keeper's own", true)}${COAT_NAMES.map((id) => look("coat", id, name(id), hasCoat(log, homes, id), id in FEAT_COATS ? from("coat", id) : sail(id))).join("")}</div>
<h3>The keeper's hat</h3><div class="looks">${look("hat", null, "Rain hat", true)}${Object.keys(HATS).map((id) => look("hat", id, HATS[id], hasHat(log, id), from("hat", id))).join("")}</div>
<h3>The lighthouse's paint</h3><div class="looks">${Object.keys(PAINTS).map((id) => look("paint", id, PAINTS[id].name, hasPaint(log, id), hasPaint(log, id) ? "" : from("paint", id))).join("")}</div>
<h3>The lighthouse's pattern</h3><div class="looks">${Object.keys(PATTERNS).map((id) => look("pattern", id, PATTERNS[id].name, hasPattern(keepsakes, id), "Leave this behind when you sail home.")).join("")}</div>`;
    },
  };
  const count = (n, word) => `<div><b>${n}</b>${word}</div>`;
  const sheet = sheets.open({
    name: "log", title: "Keeper's log",
    html: `<div class="counts">${count(log.nights, "Nights")}${count(log.boats, "Boats in")}${count(best, "Longest run")}${count(homes, "Sailed home")}</div>
<div class="tabs" role="tablist">${Object.keys(pages).map((page) => `<button role="tab" data-page="${page}">${page}</button>`).join("")}</div><div class="page" role="tabpanel" tabindex="0"></div>`,
    buttons: [["Done", () => sheet.close()]], back: () => sheet.close(),
  }), { el } = sheet, page = el.querySelector(".page");

  function show(which) {
    for (const tab of el.querySelectorAll("[data-page]")) tab.setAttribute("aria-selected", tab.dataset.page === which);
    page.innerHTML = pages[which]();
    page.scrollTop = 0;
    if (which === "Found") drawKeepsakePicks(page, island(), log.paint);
    draw();
  }
  const pictures = {
    coat: (id) => keeperOf({ coat: id || null, homes }).still, hat: (id) => keeperOf({ coat: log.coat, homes, keepsakes: { hat: id === "knit" } }).still,
    paint: tower, pattern: (id) => keepsakePicture(id, {}, log.paint),
  };
  function draw() {
    for (const button of page.querySelectorAll("[data-look]")) {
      const { look, id } = button.dataset, picture = pictures[look](id), canvas = button.querySelector("canvas");
      Object.assign(canvas, { width: picture.width, height: picture.height });
      canvas.getContext("2d").drawImage(picture, 0, 0);
      button.setAttribute("aria-pressed", (log[look] ?? "") === id);
    }
  }
  el.addEventListener("click", (e) => {
    const { page: which, look, id, letter } = e.target.closest("button")?.dataset ?? {};
    if (which) sounds.page(), show(which);
    if (look) {
      log[look] = id || null;
      sounds.ding();
      looks();
      draw();
    }
    if (letter) openLetter(sheets, sounds, [`"${FOUND_LETTERS[letter]}"`], "Put it back");
  });
  show("Feats");
  return sheet;
}

/** Something the keeper before him wrote, on paper. `then` is once it's put away. */
export function openLetter(sheets, sounds, lines, words, then = () => {}) {
  const away = () => {
    sheet.close();
    then();
  };
  sounds.page();
  const sheet = sheets.open({ name: "letter", title: "A letter", html: lines.map((line) => `<p>${line}</p>`).join(""), buttons: [[words, away]], back: away });
  return sheet;
}

/** A small lighthouse in one of the paints. */
function tower(id) {
  const p = paper(15, 26), [light, middle, dark] = paintOf(id, "night"), fill = (color, x, y, w, h) => { p.fillStyle = color; p.fillRect(x, y, w, h); };
  fill(middle, 7, 0, 1, 2), fill(light, 5, 2, 2, 2), fill(middle, 7, 2, 3, 2);
  fill("#ffd257", 5, 4, 5, 4), fill("#fffbe0", 6, 5, 3, 2), fill("#4d3d66", 4, 4, 1, 4), fill("#4d3d66", 10, 4, 1, 4), fill("#8a78a8", 3, 8, 9, 1);
  for (let y = 9; y < 26; y++) {
    const half = y < 16 ? 3 : 4, painted = Math.floor((y - 9) / 4) % 2 === 1;
    fill(painted ? middle : "#eee5d6", 7 - half, y, half * 2 + 1, 1);
    fill(painted ? light : "#fffaf0", 7 - half, y, 2, 1);
    fill(painted ? dark : "#b9aec4", 5 + half, y, 2, 1);
  }
  return p.canvas;
}
