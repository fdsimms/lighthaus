// The settings, on a sheet: how loud it is, how much moves, and a way to start all over.
import { calm, getSetting, setSetting, STEPS } from "./settings.js";
import { isQuiet, setQuiet } from "./sound.js";

/** `erase` forgets everything, and isn't there where nothing is kept. */
export function openSettings(sheets, { sounds, erase = null }) {
  const volume = (what, word) => `<label class="line"><span>${word}</span><input type="range" min="0" max="${STEPS}" step="1" data-volume="${what}"></label>`;
  const either = (what, word) => `<button class="line switch" role="switch" data-switch="${what}"><span>${word}</span><i></i></button>`;
  const full = document.fullscreenEnabled;
  const sheet = sheets.open({
    name: "settings", title: "Settings",
    html: `${volume("music", "Music")}${volume("sounds", "Sounds")}${either("quiet", "Mute everything")}${either("still", "Less motion")}${full ? either("full", "Full screen") : ""}${erase ? `<button class="quiet" data-erase>Erase everything</button>` : ""}`,
    buttons: [["Done", () => sheet.close()]], back: () => sheet.close(),
  });
  const { el } = sheet, switches = {
    quiet: { is: isQuiet, set: setQuiet },
    still: { is: () => calm.matches, set: (on) => setSetting("still", on) },
    full: { is: () => !!document.fullscreenElement, set: (on) => (on ? document.documentElement.requestFullscreen() : document.exitFullscreen()).then(show, show) },
  };
  function show() {
    for (const input of el.querySelectorAll("[data-volume]")) input.value = getSetting(input.dataset.volume), input.style.setProperty("--full", `${(input.value / STEPS) * 100}%`), input.setAttribute("aria-valuetext", input.value === "0" ? "Off" : `${input.value} of ${STEPS}`);
    for (const button of el.querySelectorAll("[data-switch]")) {
      const on = switches[button.dataset.switch].is();
      button.setAttribute("aria-checked", on);
      button.lastElementChild.textContent = on ? "On" : "Off";
    }
  }
  for (const input of el.querySelectorAll("[data-volume]")) input.addEventListener("input", () => {
    setSetting(input.dataset.volume, Number(input.value));
    if (isQuiet()) setQuiet(false);
    show();
    if (input.dataset.volume === "sounds") sounds.bell();
  });
  for (const button of el.querySelectorAll("[data-switch]")) button.addEventListener("click", () => {
    const one = switches[button.dataset.switch];
    one.set(!one.is());
    show();
  });
  el.querySelector("[data-erase]")?.addEventListener("click", () => {
    const ask = sheets.open({
      name: "ask", title: "Erase everything?", html: "<p>Your village, your run in arcade mode, the keeper's log, everybody who lives on the island there, and everything that keepers left there will be gone.\nThis can't be undone.</p>",
      buttons: [["Keep it all", () => ask.close()], ["Erase everything", erase, "ghost"]], back: () => ask.close(),
    });
  });
  show();
  return sheet;
}
