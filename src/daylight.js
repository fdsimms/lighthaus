// The island in daylight. The day draws it, and so does the night's picture (view.js) while it gets light or dark. That way one goes over into the other,
// and the only thing that changes is the light. They used to fade from one picture into the next while the window was already moving, so for half a second
// there were two lighthouses (the owner's point, 30 December 2026: no fades between night and day).
import { box, clamp } from "./brush.js";
import { drawFlag, drawGrass, drawLaundry, drawSmoke, grassOn } from "./breeze.js";
import { gull } from "./dayart.js";
import { drawDay, TINTS } from "./dayland.js";
import { boarded, drips } from "./decay.js";
import { islandFor, sailing } from "./dayplace.js";
import { frames } from "./details.js";
import { fine, finePaper } from "./fine.js";
import { drawKeepsakes, drawOnWall, lightKeepsakes, marksUntil } from "./keepsakeart.js";
import { isWarning } from "./lens.js";
import { pace } from "./pace.js";
import { boatPicture, catches, sizeOf } from "./pictures.js";
import { coastOf, glow } from "./sky.js";
import { traces } from "./traces.js";
import { has } from "./upgrades.js";
import { mirror, wavesOn } from "./water.js";

const GULLS = [[0.2, 0.32, 9], [0.42, 0.22, 7], [0.75, 0.5, 11]];

/** The color of the light at an hour of the day, from -1 (dawn) to 4 (when the sun has gone). */
function tintAt(hour) {
  const at = clamp(hour + 1, 0, TINTS.length - 1), i = Math.min(TINTS.length - 2, Math.floor(at));
  return `rgb(${TINTS[i].map((c, k) => Math.round(c + (TINTS[i + 1][k] - c) * (at - i))).join()})`;
}

let last = {};
/** The same one for as long as the window, the lighthouse's paint, what's broken (ruin.js) and its pattern (keepsakes.js) stay the same, because it takes a moment to draw. */
export function daylightFor(place, paint, broken, pattern = "bands") {
  const key = JSON.stringify([place, paint, broken, pattern]);
  return last.key === key ? last : (last = { key, ...makeDaylight(islandFor(place), paint, [...broken], pattern) });
}

function makeDaylight(isle, paint, broken, pattern) {
  const shut = boarded(broken);
  const { W, H, horizon } = isle, art = drawDay(isle, paint, broken, pattern), blades = grassOn(isle), waves = wavesOn(isle, isle.world), coasts = {}, p = finePaper(W, H), shape = finePaper(W, H);
  const coastAt = (name) => (coasts[name] ??= coastOf(isle, isle.world, name));

  /** What `draw` puts on the island, in the color of the hour. `much` is how much of it there is over what was drawn before. */
  function tinted(g, hour, cam, draw, much = 1) {
    if (much <= 0) return;
    p.globalAlpha = 1;
    p.globalCompositeOperation = "source-over";
    p.clearRect(0, 0, W, H);
    p.save();
    p.translate(-fine(cam), 0);
    draw(p);
    p.restore();
    // Only where something was drawn.
    shape.clearRect(0, 0, W, H);
    shape.drawImage(p.canvas, 0, 0, W, H);
    p.globalAlpha = 1;
    p.globalCompositeOperation = "multiply";
    p.fillStyle = tintAt(hour);
    p.fillRect(0, 0, W, H);
    p.globalCompositeOperation = "destination-in";
    p.drawImage(shape.canvas, 0, 0, W, H);
    g.globalAlpha = much;
    g.drawImage(p.canvas, 0, 0, W, H);
    g.globalAlpha = 1;
  }

  /** The land, and what's there day and night. */
  function drawIsland(p, game, cam = 0) {
    const { time, way } = pace, { tower, lamp } = isle;
    p.drawImage(art.land, 0, 0);
    drawOnWall(p, isle, game, "day", paint);
    traces.draw(p, isle, "day", marksUntil(game, isle));
    drawGrass(p, blades, "day", time, way, cam, cam + W);
    if (!shut.cottage) drawLaundry(p, isle, "day", time, way);
    // The flag goes up once everything is repaired.
    if (!broken.length) drawFlag(p, isle, "day", time, way);
    if (!shut.cottage) drawSmoke(p, isle, "day", time, way);
    if (broken.includes("tank")) drips(p, isle, "day", time);
    drawKeepsakes(p, isle, game, "day", paint);
    if (isWarning(game)) box(p, "#6fbcff", tower - 5, lamp - 5, 11, 11), box(p, "#d3edff", tower - 5, lamp - 5, 3, 11);
    if (has(game, "red")) box(p, "#e0604f", tower - 5, lamp - 5, 11, 11), box(p, "#ff9d8a", tower - 5, lamp - 5, 3, 11);
  }

  /** The windows and lamps light up as the sun goes down. They keep their own color, and whoever stands in front of one is drawn after it. */
  function drawLights(g, game, much) {
    if (much <= 0) return;
    const { cottage, top, tower, lamp, dock, shed } = isle;
    g.globalAlpha = much;
    if (!shut.cottage) for (const x of [4, 20]) box(g, "#ffd257", cottage + x, top - 16, 7, 7), box(g, "#8b5b52", cottage + x + 3, top - 16, 1, 7);
    for (const [i, y] of [22, 48].entries()) if (lamp + y < top - 12 && !shut.tower[i]) box(g, "#ffd257", tower - 2, lamp + y + 10, 4, 6);
    box(g, "#ffd257", dock.x, dock.y - 5, 2, 2);
    box(g, "#ffd257", shed + 7, top - 19, 3, 3);
    frames(g, isle, "day", shut);
    g.globalAlpha = 1;
    if (!shut.cottage) for (const x of [7, 23]) glow(g, cottage + x, top - 12, 13, "#ff9d3d", 0.45 * much);
    glow(g, dock.x + 1, dock.y - 4, 9, "#ff9d3d", 0.5 * much);
    glow(g, shed + 8, top - 18, 11, "#ff9d3d", 0.45 * much);
    lightKeepsakes(g, isle, game, "day", much, paint);
  }

  /** `off` is how far they've flown up and away, from 0 to 1. They come in the morning, and leave when the sun goes down. */
  function drawGulls(g, cam, off) {
    const t = pace.time;
    if (off < 1) for (const [x, y, speed] of GULLS) {
      const picture = gull[Math.floor(t * (3 + off * 4) + x * 9) % 2];
      g.drawImage(picture, fine(((x * W + t * speed - cam * 0.3) % (W + 20) + W + 20) % (W + 20) - 10 - picture.width / 2), fine(y * horizon + Math.sin(t + x * 9) * 3 - off * (y * horizon + 12) - picture.height));
    }
  }

  /** The sailboats a long way out, in the window's own place. They come and go with the light. */
  function drawSails(g, much) {
    if (much <= 0) return;
    for (const boat of sailing(isle, pace.time)) drawAfloat(g, boatPicture(boat, "far").lit, boat.x, boat.y, { left: boat.left, much });
  }
  /** A boat by day, with its feet in the water at `y`. */
  function drawAfloat(g, picture, x, y, { left = false, much = 1, pile = null } = {}) {
    const { width: w, height: h } = picture, at = fine(x - w / 2);
    mirror(g, picture, x, Math.round(y) - 1, pace.time, { left, strong: 0.45 * much });
    g.save();
    g.globalAlpha = much;
    g.translate(left ? at + w : at, fine(y - h));
    if (left) g.scale(-1, 1);
    g.drawImage(picture, 0, 0);
    if (pile) g.drawImage(pile, 0, 8 - pile.height);
    g.restore();
  }
  /** One that was there at night, as it was drawn then (view.js). */
  function drawMoored(g, boat, x = boat.x, left = boat.left) {
    const pile = boat.net > 0.08 ? catches[Math.min(catches.length, Math.ceil(boat.net * catches.length)) - 1].lit : null;
    drawAfloat(g, boatPicture(boat, sizeOf(isle, boat.y)).lit, x, boat.y + 3 + Math.sin(pace.time * 2 + boat.rocking) * 0.9, { left, pile });
  }

  return { isle, art, blades, waves, coastAt, tinted, drawIsland, drawLights, drawGulls, drawSails, drawMoored };
}
