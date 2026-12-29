// What the wind moves on land: the grass, the flag, the laundry and the smoke. It blows in from the sea, or where the night's wind blows the boats.
// There are no gusts to see on the water: the owner didn't like how they looked (29 December 2026).
import { box, clamp, DARK, mix, same } from "./brush.js";
import { ground } from "./dayplace.js";

const LOOKS = {
  day: { grass: ["#5da554", "#86c966", "#a5dd76", "#4c9455"], flowers: ["#ff9db4", "#fff3d0", "#ffd257", "#c9a0ff"], pole: "#4d3d66", line: "#5f5479", smoke: ["#fff6e8", 0.75], dim: 0 },
  night: { grass: ["#3f7a55", "#5b9a62", "#6fae6a", "#336a4e"], flowers: ["#a86f8e", "#b3b3d0", "#b09a62", "#8a76c0"], pole: "#3a2c4e", line: "#5f5479", smoke: ["#8f9ac8", 0.45], dim: 0.42 },
};
/** Which way things lean, and how far: 1 is the usual breeze from the sea, and a night with wind has more, to one side or the other. */
export const blowing = ({ wind }) => (wind ? Math.sign(wind) * (1 + Math.min(0.5, Math.abs(wind) * 0.12)) : 1);
/** How hard it blows at x right now, from 0 to 1. Gusts come across the island one after the other. */
const gust = (x, t, way) => clamp(0.4 + Math.sin(t * 1.3 - x * 0.034 * Math.sign(way)) * 0.42 + Math.sin(t * 0.47 - x * 0.013 * Math.sign(way)) * 0.3, 0, 1);

/** Every blade of it. None grow in front of a door or of what stands on the island by day. */
export function grassOn(place) {
  const any = same(61), all = [], { tower, cottage, camp, garden, shed, sand } = place, end = sand ? sand - 9 : place.W;
  const bare = [[tower - 6, tower + 7], [cottage + 10, cottage + 20], ...(sand ? [[camp - 12, camp + 15], [garden - 31, garden + 32], [shed - 18, shed + 19]] : [])];
  for (let x = Math.round(place.topX); x < end; x++) {
    const r = any(), s = any(), color = Math.floor(any() * 4);
    if (r > 0.62 || bare.some(([from, to]) => x > from && x < to)) continue;
    all.push({ x, y: Math.round(sand ? ground(place, x) : place.top), high: 2 + Math.floor(s * 4), color, flower: r < 0.05 });
  }
  return all;
}
export function drawGrass(p, blades, name, t, way, left, right) {
  const { grass, flowers } = LOOKS[name];
  for (const { x, y, high, color, flower } of blades) {
    if (x < left - 6 || x > right + 6) continue;
    const lean = gust(x, t, way) * high * 0.75 * way;
    for (let j = 0; j < high; j++) box(p, grass[(color + (j > high - 2 ? 1 : 0)) % 4], x + lean * (j / high) ** 1.5, y - 3 - j, 1, 1);
    if (flower) box(p, flowers[color], x + lean, y - 4 - high, 2, 2);
  }
}

/** On top of the lighthouse. It hangs down while the wind turns. */
export function drawFlag(p, { tower, lamp }, name, t, way) {
  const { pole, dim } = LOOKS[name], g = gust(tower, t, way), out = clamp(way, -1, 1), slack = 1 - Math.abs(out);
  box(p, pole, tower, lamp - 22, 1, 4);
  for (let i = 0; i < 11; i++) {
    const high = 5 - Math.floor(i / 2.4), y = lamp - 21.5 + Math.sin(t * 7 - i * 0.75) * i * 0.13 * (1 - slack) + (1 - g) * i * 0.2 + slack * i * 0.8;
    box(p, mix(i % 5 < 3 ? "#ffd257" : "#f0b93f", "#22265c", dim), tower + (out < 0 ? 0 : 1) + Math.round(i * out) - (out < 0 ? 1 : 0), y + (5 - high) / 2, 1, high);
  }
}
/** On a line from the lighthouse to the cottage, where there's room for it. */
export function drawLaundry(p, { tower, cottage, top }, name, t, way) {
  const from = tower + 9, to = cottage - 1, long = to - from, { line, dim } = LOOKS[name];
  if (long < 15) return;
  const sag = (x) => top - 15 + Math.sin(((x - from) / long) * Math.PI) * 2;
  for (let x = from; x <= to; x++) box(p, mix(line, "#22265c", dim), x, sag(x), 1, 1);
  [["#ffc83d", 5, 7], ["#e8f1ff", 4, 5], ["#e0604f", 4, 6]].forEach(([color, wide, high], k) => {
    const x = from + 2 + k * (long / 3.1), much = gust(x, t, way) * way;
    if (x + wide > to) return;
    for (let j = 0; j < high; j++) {
      const at = x + much * j * 0.55 + Math.sin(t * 5 + j * 0.8 + k * 2) * 0.12 * j, y = sag(x + 2) + 1 + j;
      box(p, mix(color, "#22265c", dim), at, y, wide - (j > high - 2 ? 1 : 0), 1);
      box(p, DARK(0.18), at + wide - 1, y, 1, 1);
    }
  });
}
/** From the cottage's chimney. */
export function drawSmoke(p, { cottage, top }, name, t, way, much = 1) {
  const [color, strong] = LOOKS[name].smoke;
  for (let i = 0; i < 9; i++) {
    const up = (t * 0.17 + i / 9) % 1, size = 1 + Math.round(up * 4);
    p.globalAlpha = (1 - up) * strong * much;
    box(p, color, cottage + 24 + up * (16 + gust(cottage, t - up * 2, way) * 18) * way - size / 2, top - 40 - up * 15 + Math.sin(i * 2 + up * 5) * up * 2, size, Math.max(1, size - 1));
  }
  p.globalAlpha = 1;
}
