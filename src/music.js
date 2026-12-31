// Plays the music in tunes.js: which tune, one bar after the other, and which of Tinpan's voices (keys.js) each part is played on.
import { isStruck, makeKick, makeNote, RATE, SHAPES } from "./keys.js";
import { soundDesk } from "./sound.js";
import { barLength, barOf, beatIn, SCENES } from "./tunes.js";

/** How long one tune takes to go under the next, and under one that starts at once. */
const OVER = 1.8, SOON = 0.4;

/**
 * Who plays what in tunes.js, on which of Tinpan's voices (keys.js). `up` is in octaves, `velocity` is how hard it's hit, and `loud` is how much of it there is.
 * `long` is how long a note goes on, for as many seconds as it's written. A voice that fades by itself is left to ring.
 */
const PLAYERS = {
  /** What the title and the morning are played on. */
  box: { voice: "electricPiano", velocity: 78, loud: 0.31, long: () => 2.2 },
  /** The same, a long way off. */
  far: { voice: "electricPiano", velocity: 36, loud: 0.3, long: (seconds) => Math.max(1.8, seconds * 1.4) },
  harp: { voice: "piano", up: 1, velocity: 46, loud: 0.13, long: () => 1.3 },
  strum: { voice: "piano", up: 1, velocity: 62, loud: 0.065, long: () => 0.34 },
  bass: { voice: "soft", velocity: 80, loud: 0.24, long: (seconds) => seconds * 0.9 },
  /** Something like a harmonium. */
  reed: { voice: "organ", velocity: 80, loud: 0.26, attack: 0.03, long: (seconds) => seconds * 0.9 },
  pad: { voice: "warm", velocity: 80, loud: 0.3, under: 900, long: (seconds) => seconds },
  heart: { voice: "kick", loud: 0.22, long: () => 0.5 },
  /** The fight with the kaiju: its tune, the chords that are hit under it, what growls all the way through, and the alarm. */
  horn: { voice: "warm", velocity: 110, loud: 0.5, attack: 0.04, under: 1700, long: (seconds) => seconds * 0.95 },
  brass: { voice: "warm", velocity: 100, loud: 0.3, attack: 0.02, under: 1100, long: (seconds) => seconds * 0.8 },
  growl: { voice: "hollow", velocity: 90, loud: 0.15, under: 520, long: (seconds) => seconds * 0.7 },
  alarm: { voice: "hollow", velocity: 70, loud: 0.035, under: 2400, long: (seconds) => seconds * 0.6 },
  low: { voice: "hollow", velocity: 80, loud: 0.05, under: 420, long: () => 0.26 },
};
/** The longest note there is, and how long the ones that ring are made. */
const LONGEST = 3.2;

// Every note is worked out once and kept: about 70 of them, for all the tunes.
const made = new Map(), waiting = [];
const keyOf = (who, pitch) => (who === "heart" ? who : `${who} ${Math.round(pitch)}`);
function make(who, pitch) {
  const { voice, up = 0, velocity } = PLAYERS[who], key = keyOf(who, pitch);
  if (!made.has(key)) made.set(key, voice === "kick" ? makeKick() : makeNote(voice, pitch * 2 ** up, who === "pad" ? LONGEST : Math.min(LONGEST, PLAYERS[who].long(1.2) + SHAPES[voice].release + 0.05) * (isStruck(voice) ? 1 : 1.3), velocity));
  return key;
}
/** Everything that's played in one tune, then in the others, so that none has to be worked out while something is going on. */
function plan(first) {
  for (const name of [first, ...Object.keys(SCENES)]) for (let bar = 0; bar < SCENES[name].order.length * 8; bar++) for (const { with: who, pitch } of barOf(name, bar, 1)) waiting.push([who, pitch]);
}
let planned = false;
/** Works out one more note, at most, each time it's asked. */
function getReady(name) {
  if (!planned) plan(name ?? "title"), (planned = true);
  while (waiting.length) {
    const [who, pitch] = waiting.shift();
    if (made.has(keyOf(who, pitch))) continue;
    return make(who, pitch);
  }
}
/** The same notes, the way the browser wants them. */
const buffers = new WeakMap();
function bufferOf(audio, who, pitch) {
  if (!buffers.has(audio)) buffers.set(audio, new Map());
  const mine = buffers.get(audio), key = make(who, pitch);
  if (!mine.has(key)) {
    const samples = made.get(key), buffer = audio.createBuffer(1, samples.length, RATE);
    buffer.copyToChannel(samples, 0);
    mine.set(key, buffer);
  }
  return mine.get(key);
}
function playNote(audio, to, who, pitch, at, seconds, loud) {
  const one = PLAYERS[who], { attack = 0.001, release = 0.03 } = SHAPES[one.voice] ?? {}, source = audio.createBufferSource(), gain = audio.createGain();
  source.buffer = bufferOf(audio, who, pitch);
  const up = Math.min(one.attack ?? attack, seconds), end = at + Math.min(source.buffer.duration - release, Math.max(up, one.long(seconds)));
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(loud * one.loud, at + up);
  gain.gain.setValueAtTime(loud * one.loud, end);
  gain.gain.linearRampToValueAtTime(0, end + release);
  if (one.under) {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = one.under;
    source.connect(filter).connect(gain);
  } else source.connect(gain);
  gain.connect(to);
  source.start(at);
  source.stop(end + release + 0.01);
}

/** One bar, onto whatever `to` is. test/ and the page both use it. */
function playBar(audio, to, name, bar, at, danger = 0) {
  const beat = beatIn(name, bar, danger);
  for (const note of barOf(name, bar, danger)) playNote(audio, to, note.with, note.pitch, at + note.at * beat, note.beats * beat, note.loud);
}

let now = null, danger = 0;
/** What should be playing from now on. The same one goes on where it was, and `null` is silence. */
export function playMusic(name, much = 0) {
  danger = much;
  getReady(name);
  const desk = soundDesk();
  if (!desk || desk.audio.state !== "running") return;
  const { audio, groups: { music } } = desk, t = audio.currentTime;
  if (now?.name !== name) {
    if (now) {
      const { gain, send } = now;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, (SCENES[name]?.bars ? SOON : OVER) / 4);
      setTimeout(() => (gain.disconnect(), send.disconnect()), OVER * 1000 + 6000);
    }
    now = name && start(name);
  }
  if (!now) return;
  // After a page was away for a while, it doesn't try to catch up.
  if (now.next < t) now.next = t + 0.05;
  while (now.next < t + 0.35) {
    playBar(audio, now.gain, name, now.bar, now.next, danger);
    now.next += barLength(name, now.bar++, danger);
  }
  function start(name) {
    const gain = audio.createGain(), send = audio.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(1, t + (SCENES[name].bars ? 0.02 : OVER));
    send.gain.value = 0.35;
    gain.connect(music.dry);
    gain.connect(send).connect(music.wet);
    return { name, gain, send, bar: 0, next: t + 0.12 };
  }
}
