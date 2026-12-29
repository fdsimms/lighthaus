// What the player has set: how loud the music and the sounds are, and whether less should move. It's the same on every page of the game.
const KEY = "tiny-lighthouse-settings";
/** How many steps each volume has. */
export const STEPS = 10;
const USUAL = { music: 7, sounds: 8, still: null };

/** Only what there is to set, and only what it can be, for what was kept by another version of the game. */
function cleanSettings(was) {
  const volume = (value, usual) => (Number.isInteger(value) && value >= 0 && value <= STEPS ? value : usual);
  return { music: volume(was?.music, USUAL.music), sounds: volume(was?.sounds, USUAL.sounds), still: typeof was?.still === "boolean" ? was.still : USUAL.still };
}

let settings = cleanSettings(null), changed = [];
try { settings = cleanSettings(JSON.parse(localStorage.getItem(KEY))); } catch {}
const asked = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");

export const getSetting = (what) => settings[what];
export function setSetting(what, value) {
  settings = cleanSettings({ ...settings, [what]: value });
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
  for (const act of changed) act();
}
export const onSettings = (act) => void changed.push(act);

/** Whether less should move: what's set here, or else what the phone or the computer asks for. */
export const calm = { get matches() { return settings.still ?? asked?.matches ?? false; } };
/** The styles ask the page's body, because they can't see what's set here. */
function showCalm() {
  document.body.classList.toggle("calm", calm.matches);
}
if (globalThis.document) {
  showCalm();
  onSettings(showCalm);
  asked?.addEventListener?.("change", showCalm);
}
