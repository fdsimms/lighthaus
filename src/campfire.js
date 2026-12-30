// What the fire at the camp sounds like, worked out as plain numbers, so the tests can look at it. It was noise that got loud for a moment now and then, which
// sounded like a bad radio (the owner's point, 30 December 2026). A real fire is a soft roar that flickers, and snaps in it: most of them faint and a few
// loud, one setting off the next, with quiet in between. Now and then something bursts, deeper than the rest.

const TAU = Math.PI * 2;
const from = (random, low, high) => low * (high / low) ** random();

/** Air going up through the flames. It's low, so there's a little hiss in it that a phone can play. It ends the way it starts. */
export function flames(rate, seconds, random) {
  const long = Math.round(rate * seconds), meet = Math.round(rate * 0.4), all = new Float32Array(long + meet), out = new Float32Array(long);
  let low = 0, lower = 0, mid = 0, slow = 0.5, to = 0.5, next = 0;
  const soft = (hz) => 1 - Math.exp((-TAU * hz) / rate), [a, b, c, d] = [420, 70, 1500, 5].map(soft);
  for (let i = 0; i < all.length; i++) {
    if (i >= next) {
      // The flames jump, a few times a second, and never evenly.
      to = random() ** 1.6;
      next = i + rate * from(random, 0.05, 0.4);
    }
    const n = random() * 2 - 1;
    low += (n - low) * a;
    lower += (low - lower) * b;
    mid += (n - mid) * c;
    slow += (to - slow) * d;
    all[i] = (low - lower) * (0.5 + 1.1 * slow) + (mid - low) * 0.12 * slow ** 3;
  }
  for (let i = 0; i < long; i++) {
    const part = i < meet ? i / meet : 1;
    out[i] = all[i] * Math.sqrt(part) + (part < 1 ? all[long + i] * Math.sqrt(1 - part) : 0);
  }
  return out;
}

/** One piece of wood that splits: a few thousandths of a second, around one pitch. What doesn't fit goes on at the start, because it plays in a circle. */
function snap(out, rate, random, at, loud, pitch, fades) {
  const w = (TAU * pitch) / rate, turn = random() * TAU, long = Math.min(out.length, Math.round(rate * fades * 7)), start = Math.round(at * rate);
  let rough = 0;
  for (let i = 0; i < long; i++) {
    rough += (random() * 2 - 1 - rough) * 0.7;
    out[(start + i) % out.length] += loud * Math.exp(-i / (rate * fades)) * Math.min(1, i / 4) * (0.55 * Math.sin(w * i + turn) + 0.75 * rough);
  }
}
/** Something wet that bursts. It gets lower as it does, and sparks fly. */
function burst(out, rate, random, at, loud) {
  const high = from(random, 420, 800), start = Math.round(at * rate), long = Math.round(rate * 0.09);
  let turn = 0;
  for (let i = 0; i < long; i++) {
    turn += (TAU * high * (0.65 + 0.35 * Math.exp(-i / (rate * 0.008)))) / rate;
    out[(start + i) % out.length] += loud * Math.exp(-i / (rate * 0.014)) * Math.min(1, i / 8) * Math.sin(turn);
  }
  snap(out, rate, random, at, loud * 0.8, from(random, 1200, 2600), 0.003);
}

/** All the snaps, for `seconds`. They come in runs, and how loud one is says nothing about the next. */
export function snaps(rate, seconds, random) {
  const out = new Float32Array(Math.round(rate * seconds)), when = [];
  const one = (at, much = 1) => {
    // Most are faint: about one in ten is loud enough to notice by itself.
    const loud = Math.min(0.75, 0.035 / (random() + 0.03) ** 0.95) * much;
    when.push(at % seconds);
    snap(out, rate, random, at % seconds, loud, from(random, 1100, 6500), from(random, 0.0004, 0.0032));
  };
  for (let at = 0; at < seconds; at += -Math.log(1 - random()) * 0.42) {
    let then = at;
    do one(then); while ((then += -Math.log(1 - random()) * 0.045) && random() < 0.72);
  }
  for (let at = from(random, 0.6, 3); at < seconds; at += from(random, 1.8, 7)) {
    burst(out, rate, random, at, 0.45 + random() * 0.4);
    for (let i = 0; i < 4 + random() * 7; i++) one(at + 0.02 + random() ** 2 * 0.5, 0.6);
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i]);
  return Object.assign(out, { when: when.sort((a, b) => a - b) });
}
