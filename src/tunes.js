// The music, written out: every tune, its chords and what plays them. All of it is in D, so any of it can follow any other, and the sirens' song and the bells on
// the dock fit in with it. This never makes a sound: music.js plays what `barOf` answers, one bar at a time.
//
// A bar is six short beats, like a boat rocking. A tune is written as `note:beats`, and `-` is a rest.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F#5" as a pitch. */
export function pitchOf(name) {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  return 440 * 2 ** ((STEPS[letter] + (sharp ? 1 : 0) + (Number(octave) - 4) * 12 - 9) / 12);
}
export const BEATS = 6;
const read = (bars) => bars.split("|").map((bar) => {
  let at = 0;
  return bar.trim().split(/\s+/).map((one) => {
    const [note, beats] = one.split(":"), was = at;
    at += Number(beats);
    return { note, beats: Number(beats), at: was };
  });
});

/** From the bottom up, in the middle of the keyboard. In a tune's chords, `G>A` is a bar with two of them. */
export const CHORDS = {
  D: ["D3", "A3", "D4", "F#4"], Bm: ["B2", "F#3", "B3", "D4"], G: ["G2", "D3", "G3", "B3"], A: ["A2", "E3", "A3", "C#4"],
  Em: ["E3", "B3", "E4", "G4"], "F#m": ["F#2", "C#3", "F#3", "A3"], "D/F#": ["F#2", "D3", "A3", "D4"],
};

/** The one that everything goes back to: a light, and somebody on their way to it. */
const LIGHT = {
  a: { chords: "D Bm G A D/F# G G>A D", tune: read("A4:2 D5:1 F#5:2 E5:1 | D5:3 B4:3 | B4:2 D5:1 G5:2 F#5:1 | E5:6 | F#5:2 A5:1 F#5:2 E5:1 | D5:2 E5:1 F#5:2 D5:1 | B4:2 D5:1 C#5:2 E5:1 | D5:6") },
  b: { chords: "G D Em A G D/F# Em>A D", tune: read("G5:3 B5:2 A5:1 | F#5:3 D5:3 | E5:2 F#5:1 G5:2 E5:1 | C#5:3 A4:3 | B4:2 D5:1 G5:2 B5:1 | A5:3 F#5:3 | E5:2 G5:1 E5:2 C#5:1 | D5:6") },
};
/** By day: the same few notes, with a spring in their step. */
const DAY = {
  a: { chords: "D G D A D G A D", tune: read("F#5:1 A5:1 F#5:1 D5:2 A4:1 | B4:2 D5:1 G5:2 D5:1 | F#5:2 E5:1 F#5:2 A5:1 | E5:5 -:1 | F#5:1 A5:1 F#5:1 D5:2 A4:1 | B4:2 D5:1 G5:2 B5:1 | A5:2 G5:1 E5:2 C#5:1 | D5:5 -:1") },
  b: { chords: "Bm G D A Bm G A D", tune: read("D5:2 F#5:1 B5:3 | B5:2 G5:1 D5:3 | F#5:1 G5:1 A5:1 F#5:2 D5:1 | E5:5 -:1 | D5:2 F#5:1 B5:2 A5:1 | G5:2 B5:1 D5:2 G5:1 | E5:1 F#5:1 G5:1 A5:2 C#5:1 | D5:5 -:1") },
  c: { chords: "G D Em D G D A D", tune: read("-:3 B4:1 D5:1 G5:1 | F#5:2 D5:1 A4:3 | -:3 E5:1 G5:1 B5:1 | A5:2 F#5:1 D5:3 | -:3 B4:1 D5:1 G5:1 | F#5:2 A5:1 D5:3 | C#5:1 D5:1 E5:1 G5:2 E5:1 | D5:5 -:1") },
};
/** At night there's hardly any of it, so that what's out there can be heard. */
const NIGHT = {
  a: { chords: "Bm G D A Bm G Em F#m", tune: read("F#4:2 B4:1 D5:2 C#5:1 | B4:6 | A4:2 D5:1 F#5:2 E5:1 | C#5:6 | D5:2 F#5:1 D5:2 C#5:1 | B4:2 C#5:1 D5:2 B4:1 | G4:2 B4:1 E5:2 D5:1 | C#5:6") },
  b: { chords: "Bm A G D Em Bm G A", tune: read("B4:3 F#5:3 | E5:5 -:1 | D5:2 B4:1 G4:3 | A4:5 -:1 | G4:2 B4:1 E5:3 | D5:2 C#5:1 B4:3 | B4:2 D5:1 G5:3 | E5:6") },
};
/** For the fight with the kaiju: low, in B minor, and on the way up in its second part. */
const KAIJU = {
  a: { chords: "Bm Bm G F#m Bm Bm Em F#m", tune: read("B3:3 F#4:3 | D4:2 C#4:1 B3:3 | G4:3 D4:3 | C#4:6 | B3:3 F#4:3 | B4:2 A4:1 F#4:3 | G4:2 F#4:1 E4:3 | F#4:6") },
  b: { chords: "Bm A G F#m Bm A G F#m", tune: read("B4:1 -:1 B4:1 D5:3 | C#5:1 -:1 C#5:1 E5:3 | D5:1 -:1 D5:1 G5:3 | F#5:6 | F#5:2 E5:1 D5:3 | E5:2 D5:1 C#5:3 | D5:2 C#5:1 B4:3 | A4:2 B4:1 C#5:3") },
};
/**
 * Somebody rowing, for the opening and the goodbye (the owner's choice, 1 January 2027, over the title's tune, a lonely piano and a grand arrival with a horn). It's in B minor until the lamp
 * catches in the opening, which is the fifth bar, and in D from there.
 */
const ROWING = {
  a: { chords: "Bm A Bm G D G A D", tune: read("F#4:2 B4:1 B4:2 C#5:1 | E5:2 C#5:1 A4:3 | B4:2 C#5:1 D5:2 C#5:1 | D5:2 B4:1 G4:3 | F#5:2 D5:1 A5:3 | B5:2 A5:1 G5:2 D5:1 | E5:2 F#5:1 E5:3 | D5:6") },
};

/**
 * One for each part of the game. `order` is which part comes when, with `-` for the chords alone and `_` for hardly anything, so that nothing is heard twice in a row.
 * `beat` is how long a short beat is, in seconds. One with a number of `bars` ends after them, and starts at once instead of coming up from under the one before. `slower` is how long a beat is in
 * some of its bars, `faster` is how much shorter one gets when what it's about is right there, `end` is what else there is in the last one, as `[at, beats, note, who, loud]`,
 * and `enters` is the bar that somebody starts to play in, for whoever isn't there from the beginning.
 */
export const SCENES = {
  title: { parts: LIGHT, order: "-aab_ab-", beat: 0.25, lead: "box", under: ["pad", "harp"], bass: true },
  day: { parts: DAY, order: "aba-cab_", beat: 0.185, lead: "reed", under: ["strum"], bass: true },
  night: { parts: NIGHT, order: "_-a_-b_", beat: 0.27, lead: "far", under: ["pad", "drops"], bass: false },
  /** The ship home is out there. */
  ship: { parts: LIGHT, order: "aba-", beat: 0.25, lead: "far", under: ["pad", "harp"], bass: true },
  dawn: { parts: LIGHT, order: "a-b_", beat: 0.26, lead: "box", under: ["pad", "harp"], bass: false },
  home: { parts: LIGHT, order: "abab", beat: 0.22, lead: "reed", second: "box", under: ["pad", "strum", "harp"], bass: true },
  /** The fight (kaiju.js; the owner's idea, 31 December 2026: "there needs to be kaiju music"). The closer it is to the lighthouse, the more there is of it and the faster it goes. */
  kaiju: { parts: KAIJU, order: "-abab", beat: 0.2, faster: 0.3, lead: "horn", under: ["steps"], bass: false },
  /** After a run that was lost. */
  over: { parts: LIGHT, order: "_-a_", beat: 0.34, lead: "box", under: ["pad"], bass: false },
  /** In the opening, the last bar never comes. It does in the goodbye, years later. */
  opening: { parts: ROWING, order: "a", beat: 0.25, lead: "reed", second: "box", under: ["strum", "pad", "harp"], bass: true, bars: 7, enters: { pad: 4, harp: 4, box: 4 } },
  goodbye: {
    parts: ROWING, order: "a", beat: 0.27, lead: "reed", second: "box", under: ["pad", "harp"], bass: true, bars: 8, slower: { 6: 2.9 / 6, 7: 0.5 },
    end: [[0, 8, "D2", "bass", 1.1], ...["D3", "A3", "D4", "F#4", "A4", "D5"].map((note, i) => [0.2 + i * 0.32, 4, note, "box", 0.9]), ...["F#5", "A5", "D6"].map((note, i) => [6.4 + i * 0.8, 4, note, "box", 0.75])],
  },
};

/** The one or two chords of each bar. */
export const chordsIn = ({ chords }) => chords.split(" ").map((bar) => bar.split(">"));
/** What growls under the fight, and the two notes right next to each other that ring over it like an alarm once the kaiju is almost there. */
const GROWL = [0, 0, 1, 0, 0, 2], ALARM = ["F#5", "G5"];
const HARP = [0, 1, 2, 3, 2, 1], DROPS = [2, null, 3, null, null, 1];
/**
 * What's played in one bar: `at` and `beats` in short beats, `pitch`, `with` what, and how `loud`. `danger` is from 0 to 1, and adds a heartbeat under it that gets
 * closer. Pure, and the same every time.
 */
export function barOf(name, bar, danger = 0) {
  const scene = SCENES[name];
  if (bar >= scene.bars) return [];
  const turn = Math.floor(bar / 8), i = bar % 8, id = scene.order[turn % scene.order.length], notes = [];
  const add = (at, beats, note, who, loud = 1) => note && bar >= (scene.enters?.[who] ?? 0) && notes.push({ at, beats, pitch: pitchOf(note), with: who, loud });
  // A part with no tune goes over the chords of the first one, or of the second one every other time.
  const part = scene.parts[id] ?? Object.values(scene.parts)[turn % 2], halves = chordsIn(part)[i], chordAt = (at) => CHORDS[halves[at < BEATS / 2 ? 0 : halves.length - 1]], thin = id === "_";
  if (scene.under.includes("pad")) halves.forEach((name, half) => { for (const note of CHORDS[name].slice(0, 3)) add((half * BEATS) / 2, BEATS / halves.length + 1, note, "pad", thin ? 0.7 : 1); });
  if (scene.under.includes("harp") && !thin) HARP.forEach((k, at) => add(at, 2, chordAt(at)[k], "harp", at ? 0.7 : 1));
  if (scene.under.includes("drops")) DROPS.forEach((k, at) => k !== null && (bar + at) % (thin ? 3 : 2) === 0 && add(at, 3, chordAt(at)[k], "harp", 0.55));
  if (scene.under.includes("strum") && !(thin && i % 2)) for (const [at, loud] of [[0, 1], [2, 0.55], [3, 0.85], [5, 0.55]]) for (const k of at % 3 ? [2, 3] : [1, 2, 3]) add(at + k * 0.04, 1.4, chordAt(at)[k], "strum", loud);
  if (scene.bass && !thin) add(0, 2.6, chordAt(0)[0], "bass"), add(3, 2, chordAt(3)[0], "bass", 0.7);
  if (id in scene.parts) for (const { note, beats, at } of part.tune[i]) if (note !== "-") add(at, beats, note, scene.lead), scene.second && add(at, beats, note, scene.second, 0.6);
  if (bar === scene.bars - 1) for (const one of scene.end ?? []) add(...one);
  if (scene.under.includes("steps")) {
    // Its own steps, two in a bar, then three, and running at the end.
    for (const [at, loud] of [[0, 1.5], [3, 1.1], ...(danger > 0.35 ? [[5, 0.8]] : []), ...(danger > 0.7 ? [[2, 0.9]] : [])]) add(at, 0.8, "B2", "heart", loud);
    GROWL.forEach((k, at) => add(at, 0.8, chordAt(at)[k], "growl", (at % 3 ? 0.7 : 1) * (0.8 + danger * 0.4)));
    for (const note of CHORDS[halves[0]].slice(1)) add(0, danger > 0.35 ? 1 : 2.5, note, "brass", 0.9), danger > 0.35 && add(3, 1, note, "brass", 0.7);
    if (danger > 0.7) for (let at = 0; at < BEATS; at++) add(at, 0.7, ALARM[at % 2], "alarm", at % 3 ? 0.8 : 1);
    return notes;
  }
  if (danger > 0.15) for (const at of danger > 0.6 ? [0, 1, 3, 4] : [0, 1]) add(at, 0.8, "B2", "heart", danger * (at % 3 ? 0.6 : 1));
  if (danger > 0.6) for (const at of [0, 1.5, 3, 4.5]) add(at, 1, i % 2 ? "C#4" : "B3", "low", danger);
  return notes;
}
/** How long a short beat is in that bar, and how long all of the bar is, in seconds. */
export const beatIn = (name, bar = 0, danger = 0) => SCENES[name].slower?.[bar] ?? SCENES[name].beat * (1 - (SCENES[name].faster ?? 0) * danger);
export const barLength = (name, bar, danger) => beatIn(name, bar, danger) * BEATS;
