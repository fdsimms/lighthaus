// What the shed can make today, on a board over the beach while he picks what to carry, and the parts each of them needs, there and in the shed. Three small pictures with nothing but
// pictures next to them said neither what they were nor what was missing (the owner's point, 31 December 2026).
import { icons } from "./dayart.js";
import { parts } from "./day.js";
import { SHORT } from "./daywords.js";
import { UPGRADE_ICONS } from "./pictures.js";
import { UPGRADES } from "./upgrades.js";

const HAVE = '<i aria-hidden="true"></i>';
/** Every dot of it is as wide as `dot` on the page, so none of them is wider than the next. */
const sized = (icon, dot, more = "") => icon.replace(/<svg viewBox="0 0 (\d+) (\d+)"/, (all, w, h) => `${all} width="${w * dot}" height="${h * dot}"${more}`);
/** A place for each part of it: filled and with a check mark when it's there, and with a dotted line around it when it isn't. The part itself is as bright in both, or nobody can tell what to look for. */
export const slots = (id, got) => `<span class="needs">${UPGRADES[id].needs.map((what, i) => `<span class="${got[i] ? "has" : "no"}" role="img" aria-label="${SHORT[what]}${got[i] ? "" : ", missing"}">${sized(icons[what], 2)}${got[i] ? HAVE : ""}</span>`).join("")}</span>`;
/** `bag` is what there is with what he has picked up so far. */
export const shedBoard = ({ offer, day }, bag) => `<section class="wants" aria-label="Build in the shed"><h2>Build in the shed</h2><ul>${offer.map((id) => {
  const got = parts({ bag, day }, id);
  return `<li class="${got.every(Boolean) ? "all" : ""}">${sized(UPGRADE_ICONS[id], 2)}<b>${UPGRADES[id].name}</b>${slots(id, got)}<span class="does">${UPGRADES[id].does}</span></li>`;
}).join("")}</ul></section>`;
