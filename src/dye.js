// The keeper's coat and the lighthouse's paint in the pictures that were made of them (film/, face/), in whichever color they have in the game (coats.js, paint.js). Nothing else in those pictures
// has the colors that are listed in filmparts.js, so each of them can be changed for the same shade of another coat. A new coat needs nothing here.
import { DYES } from "./filmparts.js";

const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
/** The shades of `color` in a picture, as `[[from, to], ...]`, or nothing when it isn't one of these. The ones with a number after their name are pictures of the same thing, and what comes after the number is how the lighthouse is painted in it. */
export function shadesIn(name, color) {
  const dye = DYES[name.replace(/^.*\//, "").replace(/\d+(-[a-z]+)?$/, "")];
  if (!dye) return null;
  const paint = linear(color);
  return Object.entries(dye.shades).map(([was, light]) => {
    // The same as what was done with the light in the rest of the picture. White was 0.8 there.
    const seen = light.map((much, i) => {
      const lit = ((much * paint[i]) / 0.8) * dye.exp;
      return Math.min(1, ((lit * (1 + lit / 6)) / (1 + lit)) * 1.18) ** (1 / 2.2);
    }), gray = (seen[0] + seen[1] + seen[2]) / 3;
    return [[0, 2, 4].map((i) => parseInt(was.slice(i, i + 2), 16)), seen.map((v) => Math.round(255 * Math.max(0, Math.min(1, gray + (v - gray) * dye.sat))))];
  });
}

const done = new WeakMap();
/** The picture in that color, as it's drawn. It's worked out once. */
export function dyed(picture, name, color) {
  if (!done.has(picture)) done.set(picture, {});
  return (done.get(picture)[color] ??= dye(picture, shadesIn(name, color)));
}
function dye(picture, shades) {
  if (!shades || shades.every(([was, now]) => was.every((v, i) => Math.abs(v - now[i]) < 9))) return picture;
  const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height }), g = canvas.getContext("2d"), to = new Map();
  // Some browsers change what a page reads by 1, so that it can't tell who's there.
  for (const [[red, green, blue], now] of shades) for (let i = 0; i < 27; i++) to.set(((red + (i % 3) - 1) << 16) | ((green + (Math.floor(i / 3) % 3) - 1) << 8) | (blue + Math.floor(i / 9) - 1), now);
  g.drawImage(picture, 0, 0);
  try {
    const all = g.getImageData(0, 0, canvas.width, canvas.height), { data } = all;
    for (let i = 0; i < data.length; i += 4) {
      const now = data[i + 3] && to.get((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
      if (now) [data[i], data[i + 1], data[i + 2]] = now;
    }
    g.putImageData(all, 0, 0);
    return canvas;
  } catch {
    return picture;
  }
}
