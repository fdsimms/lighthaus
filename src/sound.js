// Every sound is made here, so there are no sound files.
let audio = null, quiet = false;
try { quiet = localStorage.getItem("tiny-lighthouse-quiet") === "1"; } catch {}

/** Browsers only let a page make a sound after a tap or a key. */
export function wakeSound() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch {}
}
export const isQuiet = () => quiet;
export function setQuiet(on) {
  quiet = on;
  try { localStorage.setItem("tiny-lighthouse-quiet", on ? "1" : "0"); } catch {}
}

function tone(pitch, seconds, shape, loud, slide = 0) {
  if (quiet || !audio) return;
  const now = audio.currentTime, wave = audio.createOscillator(), volume = audio.createGain();
  wave.type = shape;
  wave.frequency.setValueAtTime(pitch, now);
  if (slide) wave.frequency.linearRampToValueAtTime(Math.max(30, pitch + slide), now + seconds);
  volume.gain.setValueAtTime(loud, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  wave.connect(volume).connect(audio.destination);
  wave.start(now);
  wave.stop(now + seconds);
}

const SONG = [659, 784, 880, 784, 988, 880, 784, 659, 587, 659, 784, 587];
let sung = 0;

export const sounds = {
  ding: () => tone(660, 0.3, "triangle", 0.1),
  bell: () => [660, 880, 1320].forEach((pitch, i) => setTimeout(() => tone(pitch, 0.7, "triangle", 0.1), i * 110)),
  cheer: () => [392, 523, 784].forEach((pitch, i) => setTimeout(() => tone(pitch, 0.18, "square", 0.04), 250 + i * 90)),
  crash() {
    tone(140, 0.35, "sawtooth", 0.09, -90);
    tone(70, 0.5, "square", 0.06, -30);
  },
  /** The run is over. */
  over: () => [392, 330, 262, 196].forEach((pitch, i) => setTimeout(() => tone(pitch, i === 3 ? 1.4 : 0.4, "triangle", 0.1, i === 3 ? -20 : 0), i * 260)),
  /** A slow yawn. */
  yawn() {
    tone(330, 0.9, "sine", 0.07, -150);
    tone(495, 0.7, "sine", 0.03, -220);
  },
  awake() {
    [440, 660].forEach((pitch, i) => setTimeout(() => tone(pitch, 0.14, "square", 0.04), i * 80));
  },
  blast() {
    tone(90, 0.8, "sawtooth", 0.13, -60);
    tone(55, 1.1, "square", 0.09, -25);
    tone(260, 0.25, "square", 0.05, -200);
  },
  /** The next note of the sirens' song. */
  note() {
    const pitch = SONG[sung++ % SONG.length];
    tone(pitch, 0.9, "sine", 0.05, 12);
    tone(pitch * 1.5, 0.9, "sine", 0.02, -8);
  },
  /** Ice. */
  crack() {
    tone(1250, 0.06, "square", 0.04, -700);
    setTimeout(() => tone(820, 0.09, "square", 0.04, -500), 70);
    setTimeout(() => tone(240, 0.3, "triangle", 0.06, -120), 120);
  },
  /** Far away, and under water. */
  whale() {
    tone(620, 0.7, "sine", 0.06, -330);
    setTimeout(() => tone(290, 0.9, "sine", 0.05, 240), 520);
  },
  /** Into the side of a boat. */
  ram() {
    tone(105, 0.35, "sawtooth", 0.1, -60);
    tone(62, 0.3, "square", 0.07, -20);
  },
  /** Down, and then the last few bubbles. */
  drown() {
    tone(300, 0.7, "triangle", 0.06, -210);
    [500, 750, 1050, 1250].forEach((late, i) => setTimeout(() => tone(190 - i * 22, 0.1, "sine", 0.05, 130), late));
  },
  splash: () => tone(420, 0.3, "triangle", 0.07, -300),
  /** The big ship's, twice. */
  horn: () => [0, 900].forEach((late) => setTimeout(() => [98, 147, 196].forEach((pitch) => tone(pitch, 0.8 + late / 900, "triangle", 0.08)), late)),
  home: () => [392, 523, 659, 784, 659, 784, 1047].forEach((pitch, i) => setTimeout(() => tone(pitch, i === 6 ? 1.4 : 0.35, "triangle", 0.09), i * 190)),
  roar: () => tone(95, 0.55, "sawtooth", 0.08, -45),
  bubble: () => tone(170 + Math.random() * 130, 0.09, "sine", 0.05, 160),
  /** The big one, that everyone at sea hears. bell() is the small one on the dock. */
  toll: () => [0, 700].forEach((late) => setTimeout(() => [330, 495, 830].forEach((pitch) => tone(pitch, 1.6, "triangle", 0.07)), late)),
  narrow: () => tone(520, 0.07, "square", 0.03, 160),
  wide: () => tone(520, 0.07, "square", 0.03, -160),
  oil: () => tone(300, 0.12, "square", 0.04, 200),
  rope: () => tone(220, 0.25, "triangle", 0.08, 180),
  key() {
    tone(500, 0.08, "square", 0.04);
    setTimeout(() => tone(640, 0.1, "square", 0.04), 90);
  },
};
