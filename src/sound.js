// Every sound is made here, so there are no sound files. Each one goes through one of three groups (music, sounds, and what the sea and the wind do),
// and some of it into an echo, like out over the water. music.js and ambience.js play through here too.
import { getSetting, onSettings, STEPS } from "./settings.js";

let audio = null, desk = null, quiet = false;
try { quiet = localStorage.getItem("tiny-lighthouse-quiet") === "1"; } catch {}

/** Softer steps for the ear: half as many of them isn't half as loud. */
const loudness = (steps) => (steps / STEPS) ** 1.7;

/** The echo: noise that dies away, and gets duller while it does. */
function hall(seconds) {
  const length = Math.round(audio.sampleRate * seconds), buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length, dull = 0.25 + t * 0.6;
      last += (Math.random() * 2 - 1 - last) * (1 - dull);
      data[i] = last * (1 - t) ** 2.6;
    }
  }
  return buffer;
}

function makeDesk() {
  const gain = (value, to) => {
    const node = audio.createGain();
    node.gain.value = value;
    return node.connect(to), node;
  };
  // Many sounds at once don't crackle.
  const press = audio.createDynamicsCompressor();
  Object.assign(press.threshold, { value: -16 });
  Object.assign(press.ratio, { value: 5 });
  press.connect(audio.destination);
  const all = gain(quiet ? 0 : 1, press), echo = audio.createConvolver(), back = gain(0.55, all);
  echo.buffer = hall(2.6);
  echo.connect(back);
  const groups = {};
  for (const name of ["music", "sounds", "nature"]) {
    const dry = gain(0, all), wet = gain(0, echo);
    groups[name] = { dry, wet };
  }
  const noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return { audio, all, groups, noise, ducked: 1 };
}
function setLevels(soon = 0.05) {
  if (!desk) return;
  const now = audio.currentTime, to = (node, value) => node.gain.setTargetAtTime(value, now, soon);
  to(desk.all, quiet ? 0 : 1);
  const levels = { music: loudness(getSetting("music")) * desk.ducked, sounds: loudness(getSetting("sounds")), nature: loudness(getSetting("sounds")) * (0.4 + desk.ducked * 0.6) };
  for (const [name, { dry, wet }] of Object.entries(desk.groups)) to(dry, levels[name]), to(wet, levels[name]);
}
onSettings(() => setLevels());

/** Browsers only let a page make a sound after a tap or a key. */
export function wakeSound() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (!desk) desk = makeDesk(), setLevels(0.0001);
    if (audio.state !== "running" && !document.hidden) audio.resume();
  } catch {}
}
/** What music.js and ambience.js play on, once there's been a tap or a key. */
export const soundDesk = () => desk;
/** The music steps back while the game is paused. */
export function duck(much) {
  if (!desk || desk.ducked === much) return;
  desk.ducked = much;
  setLevels(0.25);
}
// Nothing plays on while nobody is looking.
globalThis.document?.addEventListener("visibilitychange", () => audio && (document.hidden ? audio.suspend() : audio.resume()));

export const isQuiet = () => quiet;
export function setQuiet(on) {
  quiet = on;
  setLevels();
  try { localStorage.setItem("tiny-lighthouse-quiet", on ? "1" : "0"); } catch {}
}

// ===== What a sound is made of =====
/** Louder and softer over its length, in the group it's in, with `far` of it in the echo. */
function shape({ late = 0, attack = 0.004, seconds, loud, far = 0.25, group = "sounds", hold = 0 }) {
  const at = audio.currentTime + late, gain = audio.createGain(), { dry, wet } = desk.groups[group];
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), at + attack);
  if (hold) gain.gain.setValueAtTime(Math.max(0.0002, loud), at + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(seconds, attack + hold + 0.02));
  gain.connect(dry);
  if (far) {
    const send = audio.createGain();
    send.gain.value = far;
    gain.connect(send).connect(wet);
  }
  return { at, gain };
}
/** One note. `slide` is how far its pitch goes, and `under` lets only what's lower than that through. */
export function tone(pitch, seconds, wave, loud, slide = 0, more = {}) {
  if (quiet || !desk) return;
  const { at, gain } = shape({ seconds, loud, ...more }), source = audio.createOscillator();
  source.type = wave;
  source.frequency.setValueAtTime(pitch, at);
  if (more.detune) source.detune.value = more.detune;
  if (slide) source.frequency.exponentialRampToValueAtTime(Math.max(30, pitch + slide), at + seconds);
  if (more.under) {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(more.under, at);
    if (more.dull) filter.frequency.exponentialRampToValueAtTime(more.dull, at + seconds);
    source.connect(filter).connect(gain);
  } else source.connect(gain);
  source.start(at);
  source.stop(at + seconds + 0.05);
}
/** Water, wood and wind: noise around one pitch, that can move to another. */
function hiss(seconds, from, to, loud, more = {}) {
  if (quiet || !desk) return;
  const { at, gain } = shape({ seconds, loud, ...more }), source = audio.createBufferSource(), filter = audio.createBiquadFilter();
  source.buffer = desk.noise;
  source.loop = true;
  filter.type = more.kind ?? "bandpass";
  filter.Q.value = more.sharp ?? 0.8;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + seconds);
  source.connect(filter).connect(gain);
  source.start(at, Math.random() * 2);
  source.stop(at + seconds + 0.05);
}
/** Something small made of brass. */
function chime(pitch, seconds, loud, late = 0, far = 0.45) {
  tone(pitch, seconds, "sine", loud, 0, { late, far });
  tone(pitch * 2.01, seconds * 0.6, "sine", loud * 0.4, 0, { late, far });
  tone(pitch * 5.4, seconds * 0.18, "sine", loud * 0.16, 0, { late, far });
}
/** Something being hit: a short, low note that falls. */
const thud = (pitch, seconds, loud, late = 0) => tone(pitch, seconds, "sine", loud, -pitch * 0.6, { late, far: 0.2 });

const E5 = 659.26, G5 = 783.99, A5 = 880, B5 = 987.77, D5 = 587.33;
const SONG = [E5, G5, A5, G5, B5, A5, G5, E5, D5, E5, G5, D5];
/** The ones a night's boats ring on their way in: up the same scale as the music, so that each one that makes it sounds better than the one before. */
const IN = [D5, E5, 739.99, A5, B5, 1174.66, 1318.5];
let sung = 0;

export const sounds = {
  ding: () => chime(E5, 0.7, 0.09),
  /** A boat is in: `nth` is which one it is tonight. */
  bell(nth = 1) {
    const pitch = IN[Math.min(nth, IN.length) - 1];
    [1, 1.25, 1.5].forEach((up, i) => chime(pitch * up, 1.5, 0.09, i * 0.1));
    hiss(0.5, 900, 300, 0.05, { late: 0.05 });
    thud(120, 0.2, 0.12, 0.02);
  },
  cheer: () => [392, 523.25, 783.99].forEach((pitch, i) => tone(pitch, 0.3, "triangle", 0.075, 0, { late: 0.25 + i * 0.09, far: 0.35 })),
  crash() {
    thud(150, 0.5, 0.32);
    hiss(0.5, 1500, 180, 0.3, { attack: 0.002 });
    // Planks, and then the water that comes back down.
    [0.05, 0.12, 0.2, 0.31].forEach((late, i) => hiss(0.07, 900 - i * 130, 500 - i * 60, 0.22, { late, sharp: 4, attack: 0.001 }));
    hiss(1, 2600, 700, 0.07, { late: 0.18, attack: 0.12, far: 0.5 });
  },
  /** The run is over. */
  over: () => [293.66, 246.94, 220, 146.83].forEach((pitch, i) => {
    const last = i === 3;
    tone(pitch, last ? 3.4 : 1.1, "triangle", 0.13, 0, { late: i * 0.42, attack: 0.03, far: 0.7 });
    if (last) tone(73.42, 3.6, "sine", 0.16, 0, { late: i * 0.42, attack: 0.05, far: 0.4 });
  }),
  blast(big) {
    thud(big ? 82 : 110, big ? 1.8 : 1.2, 0.45);
    hiss(big ? 1.9 : 1.3, 2200, big ? 60 : 90, 0.42, { attack: 0.002, far: 0.6, kind: "lowpass" });
    hiss(1.4, 3200, 900, 0.09, { late: 0.25, attack: 0.15, far: 0.5 });
    // Bits of rock that come back down.
    if (big) [0.45, 0.62, 0.7, 0.88, 1.05].forEach((late, i) => hiss(0.16, 1500 - i * 170, 420, 0.1, { late, attack: 0.004, far: 0.4 }));
  },
  /** The next note of the sirens' song. */
  note() {
    const pitch = SONG[sung++ % SONG.length];
    tone(pitch, 1.5, "sine", 0.075, 0, { attack: 0.12, far: 1 });
    tone(pitch, 1.5, "sine", 0.045, 0, { attack: 0.16, far: 1, detune: 9 });
    tone(pitch * 1.5, 1.2, "sine", 0.018, 0, { attack: 0.2, far: 1 });
  },
  /** Ice. */
  crack() {
    hiss(0.06, 5200, 2400, 0.2, { sharp: 3, attack: 0.001 });
    hiss(0.09, 3600, 1300, 0.2, { late: 0.07, sharp: 3, attack: 0.001 });
    tone(240, 0.4, "triangle", 0.1, -120, { late: 0.12 });
  },
  /** Far away, and under water. */
  whale() {
    tone(620, 0.9, "sine", 0.075, -330, { attack: 0.08, far: 0.9 });
    tone(290, 1.2, "sine", 0.065, 240, { late: 0.52, attack: 0.1, far: 0.9 });
  },
  /** Into the side of a boat. */
  ram() {
    thud(120, 0.4, 0.34);
    hiss(0.25, 700, 200, 0.24, { attack: 0.002 });
  },
  /** Down, and then the last few bubbles. */
  drown() {
    tone(300, 0.8, "triangle", 0.08, -210, { under: 900, dull: 200 });
    [0.5, 0.75, 1.05, 1.25].forEach((late, i) => tone(190 - i * 22, 0.12, "sine", 0.08, 130, { late, attack: 0.02 }));
  },
  splash() {
    hiss(0.5, 1300, 500, 0.2, { attack: 0.01 });
    hiss(0.7, 4200, 1800, 0.05, { late: 0.08, attack: 0.05 });
  },
  /** The big ship's, twice. */
  horn: () => [0, 0.95].forEach((late, i) => [73.42, 110, 146.83].forEach((pitch) => tone(pitch, 0.8 + i * 0.9, "sawtooth", 0.075, 0, { late, attack: 0.09, hold: 0.45 + i * 0.6, under: 420, far: 0.7 }))),
  home: () => [293.66, 440, 587.33, 739.99, 587.33, 739.99, 880, 1174.66].forEach((pitch, i) => chime(pitch, i === 7 ? 3 : 1.1, 0.1, i * 0.17)),
  roar() {
    tone(92, 0.8, "sawtooth", 0.24, -45, { under: 520, dull: 160, attack: 0.03, far: 0.4 });
    tone(97, 0.8, "sawtooth", 0.16, -50, { under: 700, dull: 160, attack: 0.03, far: 0.4 });
    hiss(0.8, 700, 250, 0.16, { attack: 0.03 });
  },
  bubble: () => tone(170 + Math.random() * 130, 0.1, "sine", 0.1, 170, { attack: 0.012 }),
  /** The big one, that everyone at sea hears. bell() is the small one on the dock. */
  toll: () => [0, 0.8].forEach((late) => [196, 392.6, 466, 587, 785].forEach((pitch, i) => tone(pitch, 3 - i * 0.4, "sine", 0.12 / (1 + i * 0.6), 0, { late, far: 0.7 }))),
  /** The light is thrown wide for a moment, to look for rocks. */
  look: () => (thud(200, 0.12, 0.1), hiss(0.4, 500, 2100, 0.07, { attack: 0.03, far: 0.5 })),
  polish: () => tone(520, 0.09, "triangle", 0.07, 170),
  oil: () => [0, 0.07, 0.15].forEach((late, i) => tone(260 + i * 70, 0.12, "sine", 0.1, 120, { late, attack: 0.012 })),
  rope() {
    hiss(0.3, 500, 1700, 0.13, { attack: 0.08 });
    tone(196, 0.2, "triangle", 0.1, 110, { late: 0.2 });
  },
  latch: () => [0, 0.09].forEach((late, i) => (hiss(0.03, 3200 + i * 700, 2600, 0.2, { late, sharp: 6, attack: 0.001 }), tone(520 + i * 130, 0.09, "triangle", 0.06, 0, { late }))),
  // ===== The page's own =====
  /** A button. */
  press: () => (thud(260, 0.09, 0.13), hiss(0.03, 2400, 1800, 0.07, { sharp: 3, attack: 0.001 })),
  /** The next line of a list that's counted out: `up` is how far along it is. */
  count: (up = 0) => chime(587.33 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, up)] / 12), 0.45, 0.055),
  /** One that didn't make it. */
  dull: () => thud(170, 0.25, 0.16),
  /** Supplies that land on the pile. */
  crate: () => (thud(190, 0.12, 0.2), hiss(0.05, 900, 500, 0.12, { sharp: 2, attack: 0.001 })),
  /** A boat sees the light. */
  spots: () => chime(1174.66, 0.35, 0.03),
  /** A feat. */
  medal: () => [587.33, 739.99, 880, 1174.66].forEach((pitch, i) => chime(pitch, 1.2, 0.075, i * 0.07)),
  page: () => hiss(0.18, 2600, 1100, 0.09, { attack: 0.03, sharp: 0.6 }),
};
