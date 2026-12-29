// The instruments of the music, from Tinpan, the owner's songwriting app (fdsimms/songbook: src/core/struck.ts, synth.ts, noteSound.ts and drums.ts), so a tune sounds
// here the way it does on a Keys track there. Each note is worked out one sample at a time, once, and music.js plays it as often as it's needed.
// A change to a voice there has to be made here too.

/** How many samples a second. Half of what Tinpan makes, because a phone works these out while the game is running, and nothing here goes up that high. */
export const RATE = 24000;
/** Seconds a note takes to come up and to fall away, and where the whole voice is made duller, in Hz. */
export const SHAPES = {
  soft: { attack: 0.015, release: 0.15 }, organ: { attack: 0.005, release: 0.04 }, hollow: { attack: 0.005, release: 0.08, under: 5000 }, warm: { attack: 0.25, release: 0.6, under: 2500 },
  electricPiano: { attack: 0.0015, release: 0.18 }, piano: { attack: 0.0015, release: 0.18 },
};
/** These are hit once and fade, however long the key is held. */
export const isStruck = (voice) => voice === "piano" || voice === "electricPiano";
/** How loud one note at full velocity is. */
const LOUD = 0.3;
const velocityGain = (velocity) => (velocity / 127) ** 0.75;

/** Seconds until a struck note is at about a third: `base` at middle C, longer below it and shorter above, as strings ring. */
const ring = (pitch, base) => base * Math.sqrt(261.6 / pitch), fall = (seconds, rate) => Math.exp(-1 / (seconds * rate));
/** 1 for what can be heard, down to 0 near half the sample rate, where it would come back as a wrong note. */
const heard = (hz, rate) => { const scale = Math.min(1, rate / 44100); return Math.max(0, Math.min(1, (18000 * scale - hz) / (4000 * scale))); };
const QUIET = 0.00001, PARTIALS = [1, 0.62, 0.38, 0.27, 0.16, 0.12, 0.07, 0.055, 0.035, 0.025], STRETCH = 0.0004;

/** A sine that its own pitch bends, which mellows, and a short chime over it. */
function electricPiano(out, f, v, rate) {
  const d = ring(f, 1.9), bodyFall = fall(d, rate), bendFall = fall(d * 0.3, rate), chimeFall = fall(0.09, rate), step = f / rate;
  let phase = 0, body = 1.05, bend = (0.25 + 1.1 * v * v) * heard(6 * f, rate), chime = 0.22 * v * v * heard(7 * f, rate);
  for (let i = 0; i < out.length; i++) {
    const p = 2 * Math.PI * phase;
    out[i] = body * Math.sin(p + bend * Math.sin(p)) + (chime > QUIET ? chime * Math.sin(7 * p) : 0);
    body *= bodyFall, bend *= bendFall, chime *= chimeFall;
    if ((phase += step) >= 1) phase -= 1;
  }
}
/** Ten sines a little sharp of each other, as a stiff string has them. The higher ones fade sooner. */
function piano(out, f, v, rate) {
  const d = ring(f, 1.5);
  for (let n = 1; n <= PARTIALS.length; n++) {
    const hz = n * f * Math.sqrt(1 + STRETCH * n * n), h = heard(hz, rate);
    if (h <= 0) break;
    const dn = d / (1 + 0.32 * (n - 1)), level = 1.25 * PARTIALS[n - 1] * (0.35 + 0.65 * v) ** ((n - 1) * 0.45) * h, turn = (2 * Math.PI * hz) / rate, turnSin = Math.sin(turn), turnCos = Math.cos(turn);
    const fastFall = fall(dn * 0.45, rate), slowFall = fall(dn * 1.8, rate);
    let sin = 0, cos = 1, fast = 0.7 * level, slow = 0.3 * level;
    for (let i = 0; i < out.length && slow > QUIET; i++) {
      out[i] += (fast + slow) * sin;
      const next = sin * turnCos + cos * turnSin;
      cos = cos * turnCos - sin * turnSin;
      sin = next;
      fast *= fastFall, slow *= slowFall;
    }
  }
}

/** Takes the edge off a wave's jump, which would be heard as wrong notes. */
function smooth(t, dt) {
  if (t < dt) { const x = t / dt; return x + x - x * x - 1; }
  if (t > 1 - dt) { const x = (t - 1) / dt; return x * x + x + x + 1; }
  return 0;
}
const saw = (p, dt) => 2 * p - 1 - smooth(p, dt), ORGAN = [0.65, 0.52, 0.36, 0.23], APART = 8;
/** The voices that stay the same for as long as they're held. Warm is three saws a bit out of tune with each other. */
const WAVES = {
  soft(p) { const a = 2 * Math.PI * p[0]; return Math.sin(a) + 0.25 * Math.sin(2 * a) + 0.1 * Math.sin(3 * a); },
  organ(p, dt) { const a = 2 * Math.PI * p[0]; return ORGAN.reduce((sum, much, i) => ((i + 1) * dt[0] < 0.5 ? sum + much * Math.sin((i + 1) * a) : sum), 0); },
  hollow: (p, dt) => (p[0] < 0.5 ? 1 : -1) + smooth(p[0], dt[0]) - smooth(p[0] < 0.5 ? p[0] + 0.5 : p[0] - 0.5, dt[0]),
  warm: (p, dt) => (saw(p[0], dt[0]) + saw(p[1], dt[1]) + saw(p[2], dt[2])) / 3,
};
function held(out, voice, f, rate) {
  const dt = [f / rate, (f / rate) * 2 ** (-APART / 1200), (f / rate) * 2 ** (APART / 1200)], p = [0, 0.12, 0.31], wave = WAVES[voice], { under } = SHAPES[voice], much = under ? 1 - Math.exp((-2 * Math.PI * under) / rate) : 1;
  let y = 0;
  for (let i = 0; i < out.length; i++) {
    y += (wave(p, dt) - y) * much;
    out[i] = y;
    for (let k = 0; k < 3; k++) if ((p[k] += dt[k]) >= 1) p[k] -= 1;
  }
}

/** One note, `seconds` long, without its beginning and its end: whoever plays it brings it up and lets it go (`SHAPES`). `velocity` is from 1 to 127. */
export function makeNote(voice, pitch, seconds, velocity, rate = RATE) {
  const out = new Float32Array(Math.round(seconds * rate)), v = Math.min(127, Math.max(1, velocity)) / 127, loud = LOUD * velocityGain(v * 127);
  if (voice === "electricPiano") electricPiano(out, pitch, v, rate);
  else if (voice === "piano") piano(out, pitch, v, rate);
  else held(out, voice, pitch, rate);
  for (let i = 0; i < out.length; i++) out[i] *= loud;
  return out;
}

/** Its kick drum, without the click at the start: a sine whose pitch falls. */
export function makeKick(rate = RATE) {
  const out = new Float32Array(Math.round(rate * 0.5));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    phase += (2 * Math.PI * (48 + 112 * Math.exp(-t / 0.035))) / rate;
    out[i] = 0.9 * Math.sin(phase) * Math.exp(-t / 0.18) * Math.min(1, t / 0.001, (0.5 - t) / 0.008);
  }
  return out;
}
