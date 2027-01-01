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
export function duck(much, soon = 0.25) {
  if (!desk || desk.ducked === much) return;
  desk.ducked = much;
  setLevels(soon);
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
export function hiss(seconds, from, to, loud, more = {}) {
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
export function chime(pitch, seconds, loud, late = 0, far = 0.45) {
  tone(pitch, seconds, "sine", loud, 0, { late, far });
  tone(pitch * 2.01, seconds * 0.6, "sine", loud * 0.4, 0, { late, far });
  tone(pitch * 5.4, seconds * 0.18, "sine", loud * 0.16, 0, { late, far });
}
/** Something being hit: a short, low note that falls. */
export const thud = (pitch, seconds, loud, late = 0) => tone(pitch, seconds, "sine", loud, -pitch * 0.6, { late, far: 0.2 });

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
  /** Squid that flash under the water: two low notes that throb, and once they're up, closer together. */
  squid(up = false) {
    for (const late of up ? [0, 0.16, 0.32] : [0, 0.42]) for (const [pitch, loud] of [[73.42, 0.2], [110, 0.09], [174.61, 0.05]]) tone(pitch, up ? 0.22 : 0.5, "sawtooth", loud, 0, { late, under: up ? 620 : 380, dull: 120, attack: 0.03, far: 0.7 });
  },
  /** Something small that's thrown. */
  toss: () => hiss(0.13, 900, 2600, 0.09, { sharp: 1.6, attack: 0.02 }),
  /** What a puffin really sounds like: a small engine that won't start. Each has a voice of its own. */
  growl(nth = 0, loud = 1) {
    const pitch = [146.83, 130.81, 164.81, 123.47, 155.56][nth % 5];
    for (const [i, long] of [0.09, 0.09, 0.26].entries()) tone(pitch * (1 + i * 0.06), long, "sawtooth", 0.085 * loud, i === 2 ? -34 : 12, { late: i * 0.11, under: 1100, dull: 420, attack: 0.012, far: 0.3 });
  },
  /** Two of them, out on the sea. Quieter than anything that's dangerous. */
  puffins: () => [0, 0.42].forEach((late, i) => tone(i ? 174.61 : 146.83, 0.3, "sawtooth", 0.05, -30, { late, under: 900, dull: 380, attack: 0.02, far: 0.7 })),
  /** Arms that get hold of a boat. */
  grab() {
    [0, 0.09, 0.2].forEach((late, i) => (hiss(0.14, 480 + i * 90, 1500, 0.2, { late, sharp: 2.5, attack: 0.015 }), tone(110, 0.16, "sine", 0.17, 90, { late, attack: 0.015 })));
    [900, 700].forEach((pitch, i) => hiss(0.08, pitch, pitch / 2, 0.16, { late: 0.24 + i * 0.12, sharp: 4, attack: 0.001 }));
  },
  /** The whale that eats squid: she breathes out, and it's a lot of air. */
  breath() {
    hiss(1.15, 1500, 420, 0.24, { attack: 0.06, sharp: 0.8, far: 0.5 });
    hiss(0.7, 4200, 1800, 0.06, { attack: 0.03, late: 0.04, far: 0.6 });
    tone(73.42, 0.9, "sine", 0.16, -16, { attack: 0.08, far: 0.4 });
  },
  /** She has found some: five clicks, as sperm whales really do it, two slow ones and three quick ones. */
  clicks: () => [0, 0.26, 0.52, 0.63, 0.74].forEach((late) => (hiss(0.03, 3400, 1900, 0.34, { late, sharp: 5, attack: 0.001, far: 0.7 }), tone(1174.66, 0.035, "square", 0.035, -500, { late, attack: 0.001, far: 0.8 }))),
  /** One of them goes down. Each is a note higher than the one before. */
  gulp(nth) {
    const pitch = [146.83, 185, 220, 293.66, 369.99, 440][nth % 6];
    tone(pitch * 0.62, 0.17, "sine", 0.26, pitch * 0.62, { attack: 0.012 });
    tone(pitch * 2, 0.09, "triangle", 0.05, 0, { late: 0.11, attack: 0.004, far: 0.4 });
    hiss(0.07, 700, 1500, 0.14, { sharp: 2, attack: 0.004 });
  },
  /** All of them did. */
  burp() {
    for (const [pitch, loud] of [[73.42, 0.15], [110, 0.09], [77.8, 0.08]]) tone(pitch, 0.55, "sawtooth", loud, 14, { late: 0.5, under: 700, dull: 240, attack: 0.03, far: 0.4 });
    for (const [i, late] of [0.62, 0.72, 0.82, 0.92].entries()) tone(196 - i * 9, 0.05, "square", 0.03, 30, { late, under: 900, attack: 0.006 });
  },
  /** Her tail goes under. */
  tail() {
    hiss(1.1, 900, 260, 0.2, { late: 1.7, attack: 0.12, far: 0.5 });
    thud(73, 0.5, 0.2, 1.75);
    tone(293.66, 1.6, "sine", 0.05, -146, { late: 0.3, attack: 0.3, far: 0.9 });
  },
  splash() {
    hiss(0.5, 1300, 500, 0.2, { attack: 0.01 });
    hiss(0.7, 4200, 1800, 0.05, { late: 0.08, attack: 0.05 });
  },
  /** The big ship's, twice. */
  horn: () => [0, 0.95].forEach((late, i) => [73.42, 110, 146.83].forEach((pitch) => tone(pitch, 0.8 + i * 0.9, "sawtooth", 0.075, 0, { late, attack: 0.09, hold: 0.45 + i * 0.6, under: 420, far: 0.7 }))),
  home: () => [293.66, 440, 587.33, 739.99, 587.33, 739.99, 880, 1174.66].forEach((pitch, i) => chime(pitch, i === 7 ? 3 : 1.1, 0.1, i * 0.17)),
  /** A big sea monster's is lower and longer. */
  roar(big = false) {
    const low = big ? 0.68 : 1, long = big ? 1.25 : 0.8;
    tone(92 * low, long, "sawtooth", 0.24, -45 * low, { under: 520, dull: 160, attack: 0.03, far: 0.4 });
    tone(97 * low, long, "sawtooth", 0.16, -50 * low, { under: 700, dull: 160, attack: 0.03, far: 0.4 });
    hiss(long, 700, 250, 0.16, { attack: 0.03 });
  },
  bubble: () => tone(170 + Math.random() * 130, 0.1, "sine", 0.1, 170, { attack: 0.012 }),
  /** The big one, that everyone at sea hears. bell() is the small one on the dock. */
  toll: () => [0, 0.8].forEach((late) => [196, 392.6, 466, 587, 785].forEach((pitch, i) => tone(pitch, 3 - i * 0.4, "sine", 0.12 / (1 + i * 0.6), 0, { late, far: 0.7 }))),
  polish: () => tone(520, 0.09, "triangle", 0.07, 170),
  oil: () => [0, 0.07, 0.15].forEach((late, i) => tone(260 + i * 70, 0.12, "sine", 0.1, 120, { late, attack: 0.012 })),
  rope() {
    hiss(0.3, 500, 1700, 0.13, { attack: 0.08 });
    tone(196, 0.2, "triangle", 0.1, 110, { late: 0.2 });
  },
  /** Something that's thrown a long way. */
  huck() {
    hiss(0.42, 420, 2600, 0.16, { late: 0.24, attack: 0.16 });
    tone(150, 0.16, "triangle", 0.12, 90, { late: 0.22 });
  },
  /** Three bites out of a pie. */
  munch: () => [0, 0.17, 0.34].forEach((late, i) => (hiss(0.09, 1900 - i * 250, 700, 0.24, { late, sharp: 2, attack: 0.003 }), tone(150 - i * 12, 0.08, "triangle", 0.12, -40, { late }))),
  /** A second less until something blows up, higher each time. */
  tick: (left) => tone(587.33 * [2, 1.5, 1.25, 1][Math.min(3, left)], 0.07, "square", 0.045, 0, { attack: 0.002, under: 2600 }),
  latch: () => [0, 0.09].forEach((late, i) => (hiss(0.03, 3200 + i * 700, 2600, 0.2, { late, sharp: 6, attack: 0.001 }), tone(520 + i * 130, 0.09, "triangle", 0.06, 0, { late }))),
  // ===== The fight with the kaiju =====
  /** Something under the water, on its way up. */
  rumble() {
    tone(36.71, 2.9, "sawtooth", 0.26, 8, { under: 130, attack: 1.3, far: 0.4 });
    tone(38.9, 2.9, "sawtooth", 0.18, 8, { under: 150, attack: 1.6, far: 0.4 });
    hiss(2.8, 160, 420, 0.2, { attack: 1.6, kind: "lowpass" });
  },
  /** A lot of water that comes down off something, or closes over it. */
  surge() {
    hiss(1.6, 900, 260, 0.3, { attack: 0.12, far: 0.5 });
    hiss(2, 3400, 1200, 0.1, { late: 0.15, attack: 0.3, far: 0.6 });
    thud(70, 0.9, 0.3);
  },
  /** Somebody rings the bell on the dock as fast as they can. */
  alarm: () => [0, 0.16, 0.32, 0.6, 0.76, 0.92].forEach((late, i) => (chime(i % 3 === 1 ? 1108.73 : 1174.66, 0.5, 0.06, late), chime(587.33, 0.35, 0.05, late))),
  /** Its roar: low, with something torn on top. Shorter and higher when it hurts. */
  kaiju(hurt = false) {
    const up = hurt ? 1.45 : 1, long = hurt ? 1.3 : 2.5;
    for (const [pitch, loud] of [[55, 0.26], [58.3, 0.2], [82.4, 0.12]]) tone(pitch * up, long, "sawtooth", loud, -20 * up, { under: 760, dull: 170, attack: 0.07, far: 0.7 });
    for (const [pitch, off] of [[311, 0], [329.6, 14], [466, -9]]) tone(pitch * up, long * 0.8, "sawtooth", 0.045, -170 * up, { late: 0.05, under: 2400, dull: 500, attack: 0.12, far: 0.8, detune: off });
    hiss(long, 1300 * up, 260, 0.2, { attack: 0.08, far: 0.6 });
  },
  /** `much` is how close it is, from 0 to 1. */
  stomp(much) {
    thud(62, 0.55, 0.12 + much * 0.26);
    hiss(0.5, 420, 160, 0.05 + much * 0.1, { attack: 0.02, kind: "lowpass" });
  },
  /** The battleship's horn, shorter and higher than a passenger ship's. */
  hoot: () => [0, 0.42].forEach((late, i) => [146.83, 220].forEach((pitch) => tone(pitch, 0.3 + i * 0.5, "sawtooth", 0.075, 0, { late, attack: 0.03, hold: 0.18 + i * 0.4, under: 700, far: 0.7 }))),
  // ===== The battleship turns up (shipintro.js), all of it in D =====
  /** The same horn, so far away that it's mostly echo. */
  farHorn: () => [0, 0.5].forEach((late, i) => [73.42, 146.83, 220].forEach((pitch) => tone(pitch, 0.4 + i * 0.7, "sawtooth", 0.034, 0, { late, attack: 0.09, hold: 0.2 + i * 0.5, under: 420, far: 1.2 }))),
  /** All of it goes past: engines far down, and low brass that waits for something. */
  passes(long) {
    thud(58, 1.2, 0.4);
    for (let at = 0; at < long - 0.1; at += 0.21) thud(48, 0.17, 0.16, at);
    for (const [pitch, loud] of [[36.71, 0.17], [73.42, 0.1], [110, 0.06], [146.83, 0.035]]) tone(pitch, long, "sawtooth", loud, 0, { under: 300, attack: 0.3, hold: long - 0.5, far: 0.4 });
    hiss(long, 340, 520, 0.09, { attack: 0.4, far: 0.4 });
  },
  /** Its bow comes at you. The brass goes up to F, the water breaks on it, and the lamps clank on. */
  bow(long) {
    thud(64, 1, 0.5);
    for (const [pitch, loud] of [[43.65, 0.17], [87.31, 0.11], [130.81, 0.07], [174.61, 0.05], [220, 0.03]]) tone(pitch, long, "sawtooth", loud, 0, { under: 520, attack: 0.08, hold: long - 0.3, far: 0.4 });
    for (const late of [0.05, 1.2]) hiss(1.1, 1500, 380, 0.24, { late, attack: 0.09, far: 0.5 });
    for (const late of [0.55, 0.83]) hiss(0.05, 2600, 1900, 0.22, { late, sharp: 4, attack: 0.001 }), tone(1174.66, 0.6, "triangle", 0.03, 0, { late });
  },
  /** The guns turn, in steps: iron on iron at every one, and a motor that gets higher in between. */
  turret(steps, long) {
    thud(70, 0.7, 0.45);
    tone(55, steps.at(-1) ?? 0.4, "sawtooth", 0.1, 55, { under: 480, attack: 0.05, hold: (steps.at(-1) ?? 0.4) - 0.1 });
    for (const [i, late] of (steps.length ? steps : [0]).entries()) {
      const last = i === steps.length - 1;
      thud(last ? 70 : 105, last ? 0.9 : 0.25, last ? 0.6 : 0.42, late);
      hiss(0.06, 1700 - i * 130, 700, last ? 0.4 : 0.26, { late, sharp: 3, attack: 0.001 });
      tone([293.66, 277.18, 220, 174.61, 146.83][i] ?? 146.83, last ? 0.9 : 0.12, "square", 0.02, 0, { late, under: 1500, far: 0.5 });
    }
    for (const pitch of [55, 110, 164.81]) tone(pitch, long, "sawtooth", 0.07, 0, { under: 330, attack: 0.4, hold: long - 0.6, far: 0.3 });
  },
  /** They look into the camera. There's only the wind, and something that drips. */
  muzzles(long) {
    thud(52, 1.2, 0.5);
    hiss(long, 560, 430, 0.045, { attack: 0.3, sharp: 5, far: 0.3 });
    tone(1174.66, 0.09, "sine", 0.05, 500, { late: long * 0.6, far: 0.7 });
  },
  /** Its name: all of the brass at once, D with an A in it. */
  brass() {
    thud(60, 1.6, 0.6), thud(140, 0.4, 0.5);
    hiss(0.9, 5200, 2600, 0.13, { attack: 0.002, far: 0.6 });
    for (const [late, notes, long] of [[0, [73.42, 146.83, 220, 293.66], 0.2], [0.2, [73.42, 146.83, 220, 293.66], 0.16], [0.36, [73.42, 146.83, 220, 293.66, 369.99, 440, 587.33], 1.7]]) for (const pitch of notes) for (const off of [-5, 5]) tone(pitch, long, "sawtooth", 0.034, 0, { late, attack: 0.018, hold: long * 0.55, under: 2100, dull: 700, far: 0.5, detune: off });
  },
  /** The guns lock on: a beep, higher and shorter the further along they are. It ends on an A, which wants to go up to the D of `locked`. */
  aim: (much) => (hiss(0.03, 2100, 1500, 0.1, { sharp: 5, attack: 0.001 }), tone([293.66, 349.23, 440, 587.33, 880][Math.min(4, Math.floor(much * 5))], 0.11 - much * 0.05, "square", 0.045, 0, { under: 2600, hold: 0.03 })),
  /** They're locked on. */
  locked() {
    for (const [pitch, loud] of [[1174.66, 0.045], [587.33, 0.04]]) tone(pitch, 0.8, "square", loud, 0, { under: 3200, hold: 0.7, far: 0.1 });
    thud(180, 0.25, 0.25);
  },
  /** One of the three shots: a crack, and then a boom that goes on out over the water. The last one is the biggest. */
  gun(nth) {
    const much = [0.8, 0.85, 1.1][nth];
    hiss(0.07, 5200, 2200, 0.34 * much, { attack: 0.001 });
    thud(150, 0.7, 0.55 * much);
    thud(64, 1.2, 0.4 * much);
    hiss(1.1, 1500, 110, 0.34 * much, { attack: 0.002, kind: "lowpass", far: 0.9 });
  },
  shell() {
    thud(110, 0.4, 0.4);
    hiss(0.45, 2600, 260, 0.26, { attack: 0.002, far: 0.5 });
  },
  /** The water under the ship. It gets higher until the tail comes up. */
  churn() {
    tone(73.42, 2.6, "triangle", 0.16, 60, { attack: 0.5, under: 700 });
    for (let i = 0; i < 12; i++) tone(150 + i * 13 + Math.random() * 50, 0.1, "sine", 0.1, 150, { late: i * 0.21, attack: 0.012 });
  },
  slam() {
    thud(95, 0.9, 0.42);
    hiss(1.1, 1700, 240, 0.34, { attack: 0.004, far: 0.5 });
    hiss(1.5, 3600, 1300, 0.1, { late: 0.15, attack: 0.1, far: 0.6 });
  },
  /** Steps, far away and on the ground. Every one is louder. */
  thuds(much) {
    thud(46, 1.3, 0.2 + much * 0.35);
    hiss(1.1, 190, 60, 0.1 + much * 0.16, { attack: 0.03, kind: "lowpass", far: 0.8 });
  },
  /**
   * They look at each other (closeup.js): a drum for every cut. The kaiju gets something low that goes up from D to F to A, and he gets a high string that shakes. The last one
   * of him is only the wind.
   */
  look(who, nth, long) {
    if (nth === 6) return hiss(long, 620, 480, 0.05, { attack: 0.35, sharp: 5, far: 0.3 });
    const much = 0.5 + nth * 0.1;
    thud(who === "keeper" ? 120 : 72, 0.6, 0.62 * much);
    hiss(0.12, 1400, 500, 0.16 * much, { attack: 0.001, kind: "lowpass" });
    const hold = Math.max(0.05, long - 0.14);
    if (who === "keeper") for (let at = 0; at < long - 0.06; at += 0.075) for (const pitch of [[587.33, 622.25], [698.46, 739.99]][nth > 3 ? 1 : 0]) tone(pitch, 0.075, "sawtooth", 0.012 + at * 0.012, 0, { late: at, attack: 0.02, under: 2400, far: 0.5 });
    else for (const [part, loud] of [[1, 0.2], [1.006, 0.16], [2, 0.07], [3.01, 0.03]]) tone([36.71, 36.71, 0, 43.65, 0, 55][nth] * part, long, "sawtooth", loud * much, 0, { under: 320, attack: 0.05, hold, far: 0.1 });
  },
  /** The cuts to the keeper's head, his face and his eyes: `closer` is 0, 1 or 2. D with an E flat against it, and his heart. */
  face(long, closer) {
    const much = [1, 0.75, 0.6][closer], hold = Math.max(0.05, long - 0.12);
    thud(150, 1.1, 0.5 * much);
    hiss(0.18, 1800, 900, 0.3 * much, { attack: 0.001, kind: "lowpass" });
    for (const pitch of [73.42, 103.8, 146.83, 155.56]) tone(pitch, 1.3, "sawtooth", 0.09 * much, 0, { under: 900, dull: 130 });
    for (const [pitch, loud] of [[36.71, 0.16], [36.95, 0.16], [73.42, 0.1], [146.83, 0.04], [155.56, 0.035]]) tone(pitch, long, "sawtooth", loud, 0, { under: 420, hold, far: 0 });
    if (closer === 2) for (const pitch of [1174.66, 1244.5, 1251]) tone(pitch, long, "sine", 0.012, 0, { attack: 0.5, hold: long - 0.6, far: 0 });
    for (let at = 0.45; at < long - 0.2; at += 0.62) for (const [late, loud] of [[0, 0.4], [0.2, 0.26]]) tone(82, 0.2, "sine", loud, -42, { late: at + late, far: 0 });
  },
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
