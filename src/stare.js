// Before the fight, once: he and the kaiju look at each other, closer at every cut, out of the game's own big pixels. Then it cuts to his face, in far too many small ones (the owner's idea,
// 31 December 2026: "like one of those spongebob images", and "extremely detailed pixel art"). The way there is what makes it funny: everything gets quiet, the cuts get faster, and he's
// at his simplest and it's at its quietest right before it.
import { calm } from "./settings.js";
import { sounds } from "./sound.js";

/** Who, how many of the game's pixels fit in the shorter side of the picture, for how many seconds, and how far below their eyes the middle of it is. */
const LOOKS = [["both", 0, 0.9], ["kaiju", 72, 1.2, 17], ["keeper", 48, 1.1, 6], ["kaiju", 33, 0.85, 4], ["keeper", 26, 0.8, 2], ["kaiju", 15, 0.6], ["keeper", 11, 1.25]];
/** The pictures in face/, and for how long each: his head, in his hat, then his face, and then his eyes, with what he sees in them. One of them twitches, and then he has seen enough. */
const FACES = [["head", 1.3], ["face1", 0.95], ["face2", 0.85], ["eyes1", 1], ["eyes2", 0.08], ["eyes1", 0.1], ["eyes2", 0.09], ["eyes1", 0.3], ["eyes3", 0.8]];
const kindOf = (name) => name.replace(/\d/, "");
/** Where the middle of it is in each picture, and how many of its pixels should fit. There's room for one eye on a phone that's upright. His head has the night around it, so that may end somewhere. */
const SHOTS = { head: { x: 352, y: 172, tall: 284, across: 228, floats: true }, face: { x: 238, y: 214, tall: 228, across: 161 }, eyes: { x: 220, y: 174, tall: 209, across: 264 }, eye: { x: 140, y: 174, tall: 280, across: 128 } };
/** How a drop of sweat goes down his face, in seconds and in the picture's pixels: from between his brows to the end of his nose. It hangs there, and falls. */
const DROP = [[0.2, 235, 135], [0.45, 233, 173], [0.6, 234, 184], [0.85, 231, 232], [1.05, 229, 254], [1.45, 229, 257], [1.8, 229, 345]];

function drawDrop(stage, at, since) {
  const next = DROP.findIndex(([when]) => when > since), [was, to] = [DROP[next - 1], DROP[next]];
  if (!was || !to) return;
  const part = (since - was[0]) / (to[0] - was[0]), falls = to === DROP.at(-1), way = falls ? part ** 2 : part, dx = Math.round(was[1] + (to[1] - was[1]) * way), dy = Math.round(was[2] + (to[2] - was[2]) * way);
  for (const [color, a, b, long, high] of [["#4a1c34", -2, 0, 4, 3], ["#4a1c34", -1, -2, 2, 6], ["#8fb8d8", -1, 0, 2, 2], ["#d8f0ff", 0, 1, 1, 1], ["#ffffff", -1, -1, 1, 2]]) stage.dot(at, color, dx + a, dy + b, long, high);
}

export const stare = {
  names: [...new Set(FACES.map(([name]) => `face/${name}`))],
  /** With less motion there are fewer cuts, and nothing twitches. */
  plan(still) {
    const plan = [];
    let at = 0;
    const add = (one) => (plan.push(one), (at += one.long));
    for (const [i, [who, across, long, low]] of LOOKS.entries()) if (!still || i < 3 || i === 6) add({ who, across, long, low, nth: i });
    for (const [name, long] of FACES) if (!still || long > 0.5) {
      const last = plan.at(-1), same = last.name && kindOf(last.name) === kindOf(name);
      add({ name, long, from: same ? last.from : at });
    }
    return plan;
  },
  paint(stage, one) {
    if (one.who) return stage.look(one);
    const kind = kindOf(one.name), since = stage.t - one.from, [jx, jy] = stage.jolt(since, 4), shakes = calm.matches || one.name !== "eyes3" ? 0 : Math.floor(stage.t * 24) % 2;
    const at = stage.put(SHOTS[kind === "eyes" && !stage.wide ? "eye" : kind], [`face/${one.name}`], [jx + shakes, jy]);
    if (kind === "face" && !calm.matches) drawDrop(stage, at, since);
  },
  hear(one, plan) {
    if (one.who) return sounds.look(one.who, one.nth, one.long);
    const nth = ["head", "face1", "eyes1"].indexOf(one.name), long = plan.filter(({ from }) => from === one.from).reduce((sum, { long }) => sum + long, 0);
    if (nth >= 0 && one.at === one.from) sounds.face(long, nth);
  },
};
