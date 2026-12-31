// Starts the game with files that belong together. A browser may keep each file for 10 minutes (GitHub Pages says so), so for a while after a change it could have a new one and an old one side by side: the test page
// had buttons for two new scenes, and nothing happened when they were pressed. So it asks about each file first. One that hasn't changed isn't sent again.

/** How long it asks, in seconds. After that the game starts with what's there. */
const WAITS = 6;
/** The addresses of the files that `code` at `url` takes something from. */
export const importsIn = (code, url) => [...code.matchAll(/^(?:import|export)\s(?:[\w\s{},*$]*\sfrom\s)?"(\.\/[\w-]+\.js)"/gm)].map(([, path]) => new URL(path, url).href);
/** Asks about the file at `url` and everything it needs, each of them once. `get` answers with a file's text. */
export async function freshen(url, get, asked = new Set()) {
  if (asked.has(url)) return asked;
  asked.add(url);
  await Promise.all(importsIn(await get(url), url).map((next) => freshen(next, get, asked)));
  return asked;
}

/** It's a function because an iPhone from before iOS 15 can't read a file with an `await` outside of one, and then nothing starts at all. */
async function start() {
  const ask = async (url, cache = "no-cache") => (await fetch(url, { cache })).text(), game = new URL("main.js", import.meta.url).href;
  // A style sheet is on the page already, so one that has changed is put there again.
  const styles = [...document.querySelectorAll("link[rel=stylesheet]")].map(async (link) => {
    const was = await ask(link.href, "force-cache");
    if ((await ask(link.href)) !== was) link.href += `?${Date.now()}`;
  });
  // With no connection, it's whatever the browser still has.
  await Promise.race([Promise.allSettled([freshen(game, (url) => ask(url)), ...styles]), new Promise((ok) => setTimeout(ok, WAITS * 1000))]);
  await import(game);
}
if (globalThis.document) start();
