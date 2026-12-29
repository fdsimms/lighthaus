// The panels that cover the game for a while: a pause, how a night or a run went, the settings, the log, a letter. One can be on top of another, and
// nothing under the top one can be pressed.
export function makeSheets(main) {
  const root = Object.assign(document.createElement("div"), { id: "sheets" }), shown = [];
  main.append(root);
  /** Only the one on top can be used, or the game when there is none. */
  function sort() {
    for (const el of main.children) if (el !== root) el.inert = shown.length > 0;
    shown.forEach((sheet, i) => { sheet.shade.inert = i < shown.length - 1; });
  }

  /**
   * `buttons` are `[words, what it does, kind]`, with the main one first. `back` is what Escape does, and without it one of the buttons has to be
   * pressed. A `kind` is "ghost" or "quiet" for the ones that matter less.
   */
  function open({ name, title, html = "", buttons = [], back = null }) {
    const shade = document.createElement("div"), was = document.activeElement;
    shade.className = "shade";
    shade.innerHTML = `<section class="sheet ${name}" role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2><div class="body">${html}</div><div class="doing">${buttons.map(([words, , kind = ""], i) => `<button class="big ${kind}" data-press="${i}">${words}</button>`).join("")}</div></section>`;
    const el = shade.firstElementChild, press = [...el.querySelectorAll("[data-press]")];
    press.forEach((button, i) => { button.onclick = () => buttons[i][1](); });
    root.append(shade);
    const sheet = {
      el, shade, back, press,
      focus: () => (press[0] ?? el.querySelector("button"))?.focus({ preventScroll: true }),
      close() {
        const at = shown.indexOf(sheet);
        if (at < 0) return;
        shown.splice(at, 1);
        shade.remove();
        sort();
        if (was?.isConnected) was.focus({ preventScroll: true });
      },
    };
    shown.push(sheet);
    sort();
    sheet.focus();
    return sheet;
  }
  return {
    open,
    get isOpen() { return shown.length > 0; },
    /** Whether Escape did anything. */
    back() {
      const top = shown.at(-1);
      top?.back?.();
      return !!top;
    },
    closeAll() { while (shown.length) shown.at(-1).close(); },
  };
}
