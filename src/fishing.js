// Fishing at the dock, step by step: the float goes out, it goes under, and three fish are fed to the sea monster. `close` is for how it looks up close (fishingart.js), which has a few steps
// more in it. When to pull is the same in both. It never touches the page. What it says and sounds like is in daypage.js.

/** When the sea monster gets each of its three fish, in seconds. */
export const BITES = [1.4, 2, 2.6];
export const CATCH = 3;
/** How long he has to pull once the float is under. */
export const UNDER = 1.3;
/** How long the steps are that only it up close has: his face when he pulled too early, the pull itself, and the monster under the water, asleep and awake. */
export const CLOSE = { early: 1.15, yank: 0.32, asleep: 0.9, awake: 0.95 };
/** How long a fish is shown, and the last one up close. */
const LANDS = 0.8, SHOWS = 1.5, SHOWS_LAST = 1.9, FED = 5;

/** `between(a, b)` is a number between those two. */
const waits = (between, first) => (first ? between(1.2, 2.4) : between(1, 2.2));
export const startFishing = (between, { big = false, close = false } = {}) => ({ id: "dock", t: 0, state: "cast", since: 0, caught: 0, big, close, wait: waits(between, true) });
const to = (scene, state) => Object.assign(scene, { state, since: 0 });

/** He pulls. Answers with "early", "caught", or nothing when there's nothing to pull. */
export function pullIn(scene, between) {
  if (scene.state === "wait") {
    scene.wait = waits(between, true);
    to(scene, scene.close ? "early" : "cast");
    return "early";
  }
  if (scene.state !== "bite") return null;
  scene.caught++;
  to(scene, scene.close ? "yank" : scene.caught < CATCH ? "land" : "feed");
  return "caught";
}

/** Goes on for `dt` seconds, and answers with what happened. */
export function fishOn(scene, dt, between) {
  scene.since += dt;
  const { state, since, caught, close } = scene, now = (t) => since >= t && since - dt < t, last = caught === CATCH;
  if (state === "cast" && since > 0.6) return to(scene, "wait"), ["bubble"];
  if (state === "wait" && since > scene.wait) return to(scene, "bite"), ["bubble"];
  if (state === "bite" && since > UNDER) return to(scene, "wait"), ["away"];
  if (state === "early" && since > CLOSE.early) return to(scene, "cast"), [];
  if (state === "yank" && since > CLOSE.yank) return to(scene, "land"), ["shown"];
  if (state === "land" && since > (!close ? LANDS : last ? SHOWS_LAST : SHOWS)) {
    if (last) return to(scene, "asleep"), ["asleep"];
    scene.wait = waits(between);
    return to(scene, "cast"), ["again"];
  }
  if (state === "asleep" && since > CLOSE.asleep) return to(scene, "awake"), ["awake"];
  if (state === "awake" && since > CLOSE.awake) return to(scene, "feed"), [];
  if (state !== "feed") return [];
  return [...(now(close ? 0.15 : 0.9) ? ["roar"] : []), ...(BITES.some(now) ? ["bites"] : []), ...(now(3) ? ["happy"] : []), ...(since > FED ? ["fed"] : [])];
}
