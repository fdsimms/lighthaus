// What's always there: the waves, the wind, gulls by day, crickets at night, and the fire at the camp. All of it is noise and a few waves, made here.
import { flames, snaps } from "./campfire.js";
import { soundDesk } from "./sound.js";

let parts = null, nextGull = 4, nextCricket = 2, clock = 0;

/** Noise that never stops, and only what's around one pitch of it. */
function always(desk, kind, pitch, sharp = 0.7, far = 0) {
  const { audio, noise, groups: { nature } } = desk, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = noise;
  source.loop = true;
  filter.type = kind;
  filter.frequency.value = pitch;
  filter.Q.value = sharp;
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(nature.dry);
  if (far) {
    const send = audio.createGain();
    send.gain.value = far;
    gain.connect(send).connect(nature.wet);
  }
  source.start(0, Math.random() * 2);
  return { filter, gain, to: (value, soon = 0.4) => gain.gain.setTargetAtTime(value, audio.currentTime, soon), at: (hz) => filter.frequency.setTargetAtTime(hz, audio.currentTime, 0.6) };
}

/** The fire: its flames, and two circles of snaps that aren't the same length, so together they don't repeat. It's made once somebody lives at the camp. */
function burning({ audio, groups: { nature } }) {
  const rate = audio.sampleRate;
  return [[flames(rate, 5.3, Math.random), 0.06], [snaps(rate, 11.7, Math.random), 0.34], [snaps(rate, 7.9, Math.random), 0.24]].map(([sound, loud]) => {
    const source = audio.createBufferSource(), gain = audio.createGain(), send = audio.createGain();
    source.buffer = audio.createBuffer(1, sound.length, rate);
    source.buffer.getChannelData(0).set(sound);
    source.loop = true;
    gain.gain.value = 0;
    send.gain.value = 0.06;
    source.connect(gain).connect(nature.dry);
    gain.connect(send).connect(nature.wet);
    source.start();
    return [gain, loud];
  });
}

/** `day` is how light it is, `wind` how strong, and `fire` how close he is to it, each from 0 to 1. `shore` is whether he's down by the water. */
export function playAmbience(dt, { day, wind, fire = 0, shore = false }) {
  const desk = soundDesk();
  if (!desk || desk.audio.state !== "running") return;
  parts ??= { deep: always(desk, "lowpass", 340), wash: always(desk, "bandpass", 900, 0.5, 0.2), foam: always(desk, "highpass", 3400), wind: always(desk, "bandpass", 420, 1.6, 0.3) };
  clock += dt;
  // Two waves that aren't the same length, so they never come in the same way twice.
  const swell = 0.5 + 0.5 * Math.sin(clock * 0.62), other = 0.5 + 0.5 * Math.sin(clock * 0.41 + 1.3), roll = swell ** 2 * 0.65 + other ** 2 * 0.35, close = shore ? 1.7 : 1;
  parts.deep.to(0.1 + roll * 0.1);
  parts.wash.to((0.012 + roll * 0.034) * close);
  parts.wash.at(620 + roll * 560);
  parts.foam.to((0.0015 + Math.max(0, roll - 0.35) * 0.016) * close);
  parts.wind.to(0.012 + wind * 0.1 * (0.7 + 0.3 * Math.sin(clock * 0.9)));
  parts.wind.at(330 + wind * 260 + Math.sin(clock * 0.37) * 90);
  if (fire) parts.fire ??= burning(desk);
  if (parts.fire) for (const [one, loud] of parts.fire) one.gain.setTargetAtTime(fire * loud, desk.audio.currentTime, 0.25);
  if ((nextGull -= dt) < 0) nextGull = 7 + Math.random() * 16, day > 0.5 && gulls(desk);
  if ((nextCricket -= dt) < 0) nextCricket = 1.1 + Math.random() * 2.4, day < 0.4 && cricket(desk);
}

function voice({ audio, groups: { nature } }, wave, far) {
  const source = audio.createOscillator(), gain = audio.createGain(), send = audio.createGain();
  source.type = wave;
  gain.gain.value = 0;
  send.gain.value = far;
  source.connect(gain).connect(nature.dry);
  gain.connect(send).connect(nature.wet);
  return { source, gain: gain.gain };
}
/** One of them calls, a few times, each time a little lower. */
function gulls(desk) {
  const many = 2 + Math.floor(Math.random() * 3), pitch = 1050 + Math.random() * 260, loud = 0.008 + Math.random() * 0.012;
  for (let i = 0; i < many; i++) {
    const at = desk.audio.currentTime + 0.05 + i * (0.27 + Math.random() * 0.06), { source, gain } = voice(desk, "triangle", 1), from = pitch * (1 - i * 0.05);
    source.frequency.setValueAtTime(from * 0.8, at);
    source.frequency.linearRampToValueAtTime(from * 1.12, at + 0.06);
    source.frequency.linearRampToValueAtTime(from * 0.74, at + 0.24);
    gain.setValueAtTime(0, at);
    gain.linearRampToValueAtTime(loud, at + 0.05);
    gain.linearRampToValueAtTime(0, at + 0.25);
    source.start(at);
    source.stop(at + 0.27);
  }
}
function cricket(desk) {
  const at = desk.audio.currentTime + 0.05, { source, gain } = voice(desk, "sine", 0.5), many = 3 + Math.floor(Math.random() * 3), loud = 0.003 + Math.random() * 0.003;
  source.frequency.value = 4100 + Math.random() * 500;
  gain.setValueAtTime(0, at);
  for (let i = 0; i < many; i++) for (const [after, much] of [[0, 0], [0.012, loud], [0.034, 0]]) gain.linearRampToValueAtTime(much, at + i * 0.062 + after);
  source.start(at);
  source.stop(at + many * 0.062 + 0.05);
}
