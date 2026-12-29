// Draws the game, thirty to sixty times a second. It only looks at the game, and never changes it.
import { blowing, drawFlag, drawGrass, drawLaundry, drawSmoke, grassOn } from "./breeze.js";
import { LEAVING, shipIsIn } from "./home.js";
import { inFog } from "./fog.js";
import { drawNorthernLights, drawSnow, makeFrost } from "./frost.js";
import { drawWhale } from "./whales.js";
import { CLIMB, isAt, onPath } from "./island.js";
import { adriftOn, blinded, boatPicture, cargoes, catches, keeperOf, leaping, monster, notes, paper, rockPicture, siren } from "./pictures.js";
import { shore } from "./place.js";
import { drawScenery, MOON, moonAt, sunsetAt } from "./scenery.js";
import { ADRIFT, BOARDING, DOCK_LAMP, DUSK, GRIP, hasRoom, HOLDS_ON, isCalled, isGiant, isHidden, isUp, LIGHTSHIP, pool, REACH, seenFrom, singing, SINKING, STAYS, UNDER } from "./sea.js";
import { calm } from "./settings.js";
import { cloudsOf, coastOf, drawClouds, glow as shine, milkyWay } from "./sky.js";
import { makeTraces } from "./traces.js";
import { has } from "./upgrades.js";
import { drawPath, drawSurf, drawWaves, mirror, seaLook, wavesOn } from "./water.js";

const between = (a, b) => a + Math.random() * (b - a);
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
/** 0 until `from`, 1 from `to`, and gently from one to the other. */
const ease = (t, from, to) => {
  const k = clamp((t - from) / (to - from), 0, 1);
  return k * k * (3 - 2 * k);
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const SPLASHES = {
  wreck: { count: 14, colors: ["#7a4630", "#c98a55", "#dfe8ff"], wide: 0, x: 16, up: [4, 24], long: [0.6, 1.3] },
  cheer: { count: 12, colors: ["#ffd257", "#fff7d0", "#ff8a3d"], wide: 0, x: 14, up: [8, 30], long: [0.6, 1.2] },
  spots: { count: 5, colors: ["#fff7d0", "#ffd257"], wide: 5, x: 7, up: [8, 20], long: [0.3, 0.6] },
  blast: { count: 60, colors: ["#fff7d0", "#ffd257", "#ff8a3d", "#e0604f", "#8d86a8"], wide: 8, x: 42, up: [12, 62], long: [0.5, 1.3] },
  boarded: { count: 8, colors: ["#ffd257", "#fff7d0", "#ffffff"], wide: 6, x: 9, up: [10, 26], long: [0.4, 0.8] },
  splash: { count: 18, colors: ["#dff1ff", "#8fc4e8", "#ffffff"], wide: 10, x: 20, up: [10, 38], long: [0.5, 1] },
};

/** How much of the moon's path on the water is bright. The rest is where the boats are, and nothing should get lost in it. */
const MOON_PATH = 0.2;
/** How long the keeper takes to go in or out at the bottom of the lighthouse, and to come up through the hatch at the top. */
const STEPS_IN = 0.45, RISE = 1;
/** How long one scene takes to go into the next, in seconds. */
const FADE = 0.7;

/** `icy` is the icy sea (ice.js), which frost.js and whales.js draw. */
export function makeView(canvas, icy = false) {
  const g = canvas.getContext("2d");
  let scenery, lit, frost = null, before, fading = null, wasInside = 0, stepsOut = 0, waves, clouds, coasts, milky, blades = [], stars = [], bits = [], glow = 0, wave = 0, size = null, falling = null, flash = null, drift = 0, time = 0, way = 1, nextFalling = between(8, 25);
  const traces = makeTraces();

  /** `paint` is what the lighthouse is painted in (paint.js). */
  function fit(place, paint) {
    const { W, H, size, horizon } = place;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * size}px`;
    canvas.style.height = `${H * size}px`;
    scenery = drawScenery(place, icy, paint);
    if (icy) frost = makeFrost(place);
    lit = paper(W, H);
    before = null;
    waves = wavesOn(place, W);
    [clouds, coasts] = [cloudsOf, (name) => coastOf(place, W, name)].map((drawn) => Object.fromEntries(["sunset", "twilight", "night", "dawn"].map((name) => [name, drawn(name)])));
    milky = milkyWay(place);
    blades = icy ? [] : grassOn(place);
    stars = Array.from({ length: Math.round((W * horizon) / 260) }, () => ({ x: Math.floor(between(0, W)), y: Math.floor(between(0, horizon * 0.8)), at: between(0, 9), big: Math.random() < 0.08 }));
    const moon = moonAt(place);
    stars = stars.filter((s) => Math.hypot(s.x - moon.x, s.y - moon.y) > MOON + 2);
  }

  function burst(kind, x, y) {
    const { count, colors, wide, x: side, up, long } = SPLASHES[kind];
    if (kind === "blast" && !calm.matches) flash = { x, y, t: 0 };
    for (let i = 0; i < count; i++) bits.push({ x: x + between(-wide, wide), y, vx: between(-side, side), vy: -between(...up), color: pick(colors), left: between(...long) });
  }

  /** What moves without being part of the rules: the light coming on, what flies about, the keeper's arms. */
  function move(game, dt) {
    glow += (game.lit - glow) * Math.min(1, dt * 14);
    wave = Math.max(0, wave - dt);
    // The light gets narrower and wider instead of jumping.
    const now = { pool: pool(game), seen: seenFrom(game) }, part = Math.min(1, dt * 12);
    size ??= now;
    for (const which of ["pool", "seen"]) for (const of of ["x", "y"]) size[which][of] += (now[which][of] - size[which][of]) * part;
    // The clouds go where the wind blows, and so does everything on land.
    if (!calm.matches) time += dt, drift += dt * (game.wind ? game.wind * 0.7 : 0.8);
    way += (blowing(game) - way) * Math.min(1, dt * 1.2);
    traces.move(game, dt, game.mode === "play" || !!game.dawn);
    moveFalling(game, dt);
    if (flash && (flash.t += dt) > 0.4) flash = null;
    if (fading && (fading.t += dt) > FADE) fading = null;
    // Out of the door in the morning. A run that's started all over isn't that.
    stepsOut = wasInside && !game.keeper.inside && isAt(game) === "lighthouse" && !calm.matches ? STEPS_IN : Math.max(0, stepsOut - dt);
    wasInside = game.keeper.inside;
    for (const bit of bits) {
      bit.left -= dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 60 * dt;
    }
    bits = bits.filter((bit) => bit.left > 0);
  }

  /** A shooting star, two or three times a night. */
  function moveFalling({ place, dusk, dawn, mode }, dt) {
    const dark = !dusk && !dawn && mode !== "ashore";
    if (falling && (falling.t += dt) > falling.long) falling = null;
    if (!dark || calm.matches || falling || (nextFalling -= dt) > 0) return;
    nextFalling = between(18, 40);
    const side = Math.random() < 0.5 ? 1 : -1, W = place.edge;
    falling = { t: 0, long: between(0.7, 1), side, x: side > 0 ? between(0.05, 0.45) * W : between(0.55, 0.95) * W, y: between(0.06, 0.4) * place.horizon, speed: between(75, 105), steep: between(0.3, 0.5) };
  }

  function drawFalling(place) {
    if (!falling) return;
    const { t, long, side, x, y, speed, steep } = falling, moon = moonAt(place);
    for (let i = 0; i < 16; i++) {
      const far = t * speed - i;
      if (far < 0) break;
      const px = Math.round(x + side * far), py = Math.round(y + far * steep);
      if (Math.hypot(px - moon.x, py - moon.y) < MOON + 1 || py > place.horizon - 8) continue;
      g.globalAlpha = (1 - i / 16) * Math.min(1, (long - t) * 4);
      g.fillStyle = i < 2 ? "#ffffff" : i < 7 ? "#dfe8ff" : "#8f9cd6";
      g.fillRect(px, py, i < 2 ? 2 : 1, 1);
    }
    g.globalAlpha = 1;
  }

  const farOut = (place, y) => y < place.horizon + (place.H - place.horizon) * 0.3;
  const sizeOf = (place, y) => (y < place.horizon + 12 ? "speck" : farOut(place, y) ? "far" : "near");

  // ===== What's on the water =====
  function things(p, game, isLit, list = [...game.rocks, ...game.boats, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift, ...game.drift, ...game.under, ...game.boarding, ...game.whales]) {
    const deep = (o) => (o.grabbed ? o.grabbed.y + 1 : o.boat ? o.boat.y + 0.5 : o.y);
    for (const thing of list.sort((a, b) => deep(a) - deep(b))) {
      if (thing.rise) drawMonster(p, game, thing, isLit);
      else if (thing.r) drawRock(p, game, thing, isLit);
      else if (thing.boat) drawBoarding(p, game, thing, isLit);
      else if (thing.whale) drawWhale(p, game, thing, isLit);
      else if (thing.to) drawDrifter(p, game, thing, isLit);
      else if (thing.drowning) drawDrowning(p, game, thing, isLit);
      else if (thing.crews) drawSailors(p, game, thing, isLit);
      else if (thing.grabbed) drawGrabbed(p, game, thing, isLit);
      else drawBoat(p, game, thing, isLit);
    }
  }

  /** Rocks and boats in the water under them. All of them are drawn before anything that stands on it, so none covers a boat. There are none on the ice. */
  function mirrors(p, game, isLit) {
    if (icy) return;
    for (const rock of game.rocks) if (!isHidden(game, rock)) mirror(p, rockPicture(rock)[isLit ? "lit" : "dark"], rock.x, Math.round(rock.y + rock.r * 0.5), time, ROCK_MIRROR);
    for (const boat of [...game.boats, ...game.specials, ...game.pirates]) {
      if (boat.sunk) continue;
      const { picture, h, y, under } = standing(game, boat, isLit);
      mirror(p, picture, boat.x, y + h - under, time, { left: boat.left, strong: (isLit ? 0.45 : 0.6) * leavingAlpha(boat.leaving), tall: h - under });
    }
  }
  /** Less of a rock than of a boat, so it doesn't look any bigger than it is. */
  const ROCK_MIRROR = { strong: 0.32, most: 8 };

  /** They come up one after the other while it gets dark, and push the water aside. `t` is how far along the evening is, from 0 to 1. Backward, they go under. */
  function drawRising({ rocks }, t, clock, isLit = false) {
    const order = rocks.map((rock, i) => ({ rock, up: ease(t, 0.42 + (0.32 * i) / rocks.length, 0.62 + (0.32 * i) / rocks.length) }));
    for (const { rock, up } of order.sort((a, b) => a.rock.y - b.rock.y)) {
      if (up <= 0) continue;
      const picture = rockPicture(rock, icy)[isLit ? "lit" : "dark"], { width: w, height: h } = picture, foot = Math.round(rock.y + rock.r * 0.5), x = Math.round(rock.x - w / 2);
      if (calm.matches) {
        g.globalAlpha = up;
        g.drawImage(picture, x, foot - h);
        g.globalAlpha = 1;
        continue;
      }
      const tall = Math.round(h * up), busy = Math.sin(up * Math.PI), foam = Math.round((rock.r * 2 + 4) * (0.5 + up * 0.5) + busy * 5), shake = busy > 0.3 ? Math.round(Math.sin(clock * 34 + rock.x) * 0.6) : 0;
      if (tall && !icy) mirror(g, picture, rock.x, foot, time, { ...ROCK_MIRROR, strong: ROCK_MIRROR.strong * up, tall });
      if (tall) g.drawImage(picture, 0, 0, w, tall, x + shake, foot - tall, w, tall);
      g.fillStyle = busy > 0.25 ? "#a9c4ee" : "#3f5c9c";
      g.fillRect(Math.round(rock.x - foam / 2), foot, foam, 1);
      if (rock.lantern && up === 1) drawLantern(g, { clock }, rock, foot - h);
      g.fillStyle = "#6f8cc6";
      if (busy > 0.2) g.fillRect(Math.round(rock.x - foam / 2) - 2, foot + 2, foam + 4, 1);
      // Drops, on both sides.
      g.fillStyle = "#dff1ff";
      for (let i = 0; i < 6 && busy > 0.2; i++) {
        const at = (up * 2.2 + i / 6) % 1, side = i % 2 ? 1 : -1;
        g.fillRect(Math.round(rock.x + side * (rock.r * 0.7 + at * 7 + (i % 3))), Math.round(foot - Math.sin(at * Math.PI) * (5 + (i % 3) * 2)), 1, 1);
      }
    }
  }

  function drawRock(p, game, rock, isLit) {
    const picture = rockPicture(rock, icy)[isLit ? "lit" : "dark"], foot = Math.round(rock.y + rock.r * 0.5);
    p.drawImage(picture, Math.round(rock.x - picture.width / 2), Math.round(rock.y - picture.height + rock.r * 0.5));
    const foam = rock.r * 2 + 4 + Math.round(Math.sin(game.clock * 1.6 + rock.x) * 1.5), x = Math.round(rock.x - foam / 2);
    p.fillStyle = isLit ? "#eaf6ff" : "#3f5c9c";
    p.fillRect(x, foot, foam, 1);
    if (isLit) p.fillRect(x + 3, foot + 2, foam - 7, 1);
    // Ripples, away from it on both sides.
    if (!icy) for (let i = 0; i < 3; i++) {
      const out = (time * 0.45 + i / 3 + rock.x * 0.1) % 1, long = Math.round(3 - out * 2);
      p.fillStyle = isLit ? "#bfe0f0" : out < 0.5 ? "#4f6fb0" : "#33508c";
      for (const side of [-1, 1]) p.fillRect(Math.round(rock.x + side * (rock.r * 0.9 + out * 6) - long / 2), Math.round(foot + 1 + out * 2), long, 1);
    }
    drawOnRock(p, game, rock, isLit);
  }

  /** What's on a rock is there in the fog, too. */
  function drawOnRock(p, game, rock, isLit) {
    if (rock.lantern) drawLantern(p, game, rock, Math.round(rock.y + rock.r * 0.5) - rockPicture(rock, icy).dark.height);
    if (game.sirens?.rock === rock) drawSirens(p, game, isLit);
  }

  /** A lamp's light on the water under it: short lines that come and go, shorter the farther down they are. */
  function drawGlow(p, { clock }, x, y) {
    const t = calm.matches ? 0 : clock;
    for (let i = 0; i < 6; i++) {
      const long = Math.round(7 - i + Math.sin(t * 2.6 + i * 2.1 + x) * 1.6);
      if (long < 1) continue;
      p.globalAlpha = 0.95 - i * 0.13;
      p.fillStyle = i % 2 ? "#ff9d4a" : "#ffd257";
      p.fillRect(Math.round(x - long / 2 + Math.sin(t * 1.9 + i * 1.7) * 1.2), Math.round(y) + i * 2, long, 1);
    }
    p.globalAlpha = 1;
  }

  /** The balloonist's, on a pole that he has put up on the rock. */
  function drawLantern(p, game, { x, y, r }, top) {
    const at = Math.round(x), swings = calm.matches ? 0 : Math.round(Math.sin(game.clock * 1.7 + x) * 0.7);
    drawGlow(p, game, x + 3, y + r * 0.5 + 2);
    p.fillStyle = "#8a5a3c";
    p.fillRect(at, top - 8, 1, 10);
    p.fillRect(at, top - 8, 4, 1);
    p.fillStyle = "#e0604f";
    p.fillRect(at + 2 + swings, top - 7, 3, 1);
    p.fillRect(at + 2 + swings, top - 3, 3, 1);
    p.fillStyle = "#ffd257";
    p.fillRect(at + 2 + swings, top - 6, 3, 3);
    p.fillStyle = "#fff7d0";
    p.fillRect(at + 3 + swings, top - 5, 1, 1);
  }

  /** Somebody who could move in, on what they're holding on to. They wave faster, and their lamp blinks, when the current is about to take them away. */
  function drawDrifter(p, game, { who, x, y, t }, isLit) {
    const { clock } = game;
    const { arm: [ax, ay], lamp, ...pictures } = adriftOn[who], picture = pictures[isLit ? "lit" : "dark"], { width: w, height: h } = picture, soon = t > HOLDS_ON - 7;
    const bob = calm.matches ? 0 : Math.round(Math.sin(clock * 1.9 + x) * 0.9), left = Math.round(x - w / 2), top = Math.round(y - h + 3) + bob, foot = top + h;
    if (!(soon && !calm.matches && Math.sin(clock * 9) > 0.35)) drawGlow(p, game, left + lamp, foot + 1);
    p.drawImage(picture, left, top);
    p.fillStyle = isLit ? "#dff1ff" : "#6f94d0";
    p.fillRect(left - 1, foot - 1, w + 2, 1);
    const up = calm.matches || Math.sin(clock * (soon ? 13 : 7)) > 0;
    p.fillStyle = isLit ? "#f0b48a" : "#b98d80";
    p.fillRect(left + ax, top + ay - (up ? 3 : 0), 1, 3);
  }

  /** Two of them, one on each side of the rock. They come up out of the water, and go back down into it. */
  function drawSirens(p, { sirens: { rock, t, lit: blind, gone }, clock }, isLit) {
    const picture = (blind > 0.15 || gone ? blinded : siren)[isLit ? "lit" : "dark"], { width: w, height: h } = picture;
    const up = gone ? 1 - ease(gone, 0.15, 0.6) : ease(t, 0, 1.4), tall = Math.round(h * up), foot = Math.round(rock.y + rock.r * 0.5) + 1;
    const hop = gone ? Math.round(Math.sin(Math.min(1, gone / 0.5) * Math.PI) * 6) : 0, shake = blind > 0.15 && !gone ? Math.round(Math.sin(clock * 30) * 0.7) : 0;
    if (tall > 0) for (const side of [-1, 1]) {
      p.save();
      p.translate(Math.round(rock.x + side * (rock.r + 2 + hop)) + shake, foot - tall - hop);
      if (side < 0) p.scale(-1, 1);
      p.drawImage(picture, 0, 0, w, tall, -4, singing({ sirens: { t, gone } }) && !blind ? Math.round(Math.sin(clock * 3 + side) * 0.7) : 0, w, tall);
      p.restore();
    }
  }

  function drawNotes({ sirens, clock }) {
    if (!singing({ sirens }) || sirens.lit > 0.15) return;
    const { rock } = sirens;
    for (let i = 0; i < 6; i++) {
      const t = (clock * 0.32 + i / 6) % 1, side = i % 2 ? 1 : -1;
      g.globalAlpha = Math.min(1, (1 - t) * 2.2);
      g.drawImage(notes[i % 3 ? 0 : 1], Math.round(rock.x + side * (6 + t * 16) + Math.sin(t * 9 + i) * 3), Math.round(rock.y - 20 - t * 22));
    }
    g.globalAlpha = 1;
  }

  /** Sailors holding on to a ring, waving. They blink when there isn't much time left. */
  function drawSailors(p, game, { x, y, crews, t }, isLit) {
    const { clock } = game;
    if (ADRIFT - t < 7 && Math.sin(clock * 9) > 0.35) return;
    const many = Math.min(3, crews + 1), at = Math.round(x - many * 3), water = Math.round(y) + Math.round(Math.sin(clock * 2 + x) * 0.8);
    for (let i = 0; i < many; i++) {
      const hx = at + i * 6 + 1, waves = Math.sin(clock * 7 + i * 2.4) > 0;
      p.fillStyle = isLit ? "#ffd9b8" : "#c9a79c";
      p.fillRect(hx, water - 4, 3, 3);
      p.fillRect(hx + (i % 2 ? 4 : -2), water - (waves ? 6 : 4), 1, 3);
      p.fillStyle = isLit ? "#5a3a30" : "#3a2a3a";
      p.fillRect(hx, water - 5, 3, 1);
    }
    drawRing(p, at, water, many, isLit);
  }

  /** Every other part of it is white. */
  function drawRing(p, at, water, many, isLit) {
    for (let i = 0; i < many * 3; i++) {
      p.fillStyle = i % 2 ? "#fff3e0" : "#ff7a4a";
      p.fillRect(at - 1 + i * 2, water - 1, 2, 2);
    }
    p.fillStyle = isLit ? "#dff1ff" : "#6f94d0";
    p.fillRect(at - 3, water + 2, many * 6 + 4, 1);
  }

  /** One of them, from the waist up. `up` is where their arm is, and 0 is down. */
  function drawSailor(p, x, y, isLit, up = 0) {
    p.fillStyle = isLit ? "#ffd9b8" : "#c9a79c";
    p.fillRect(x, y - 3, 3, 3);
    if (up) p.fillRect(x + (up > 0 ? 3 : -1), y - 5, 1, 3);
    p.fillStyle = isLit ? "#5a3a30" : "#3a2a3a";
    p.fillRect(x, y - 4, 3, 1);
  }

  /** Where they sit on a boat, from the middle of it. */
  const SEATS = [-7, 4, -2];

  /** Where somebody who could move in sits on a boat, from the middle of it. */
  const PLACES = [2, -9, -4];
  function drawGuest(p, who, x, y, isLit) {
    const picture = adriftOn[who].person[isLit ? "lit" : "dark"];
    p.drawImage(picture, x, y - picture.height + 1);
  }
  /** They're pulled over to the boat on what they're holding on to, and jump. What's left of it floats away. */
  function drawFetched(p, { clock }, { x, y, who, boat, t }, isLit) {
    const { body: [bx, by], raft, person } = adriftOn[who], picture = raft[isLit ? "lit" : "dark"], still = calm.matches, side = x < boat.x ? -1 : 1;
    const thrown = still ? 1 : ease(t, 0, 0.25), pulled = still ? 0 : ease(t, 0.25, 0.8), jump = still ? (t > BOARDING / 2 ? 1 : 0) : ease(t, 0.8, 1.3), gone = ease(t, BOARDING - 0.5, BOARDING);
    const cx = x + (boat.x + side * 17 - x) * pulled, cy = y + (boat.y + 3 - y) * pulled, left = Math.round(cx - picture.width / 2), top = Math.round(cy - picture.height + 3 + Math.sin(clock * 1.9 + x) * 0.9);
    if (gone < 1) for (let k = 0; k <= 24 * thrown; k++) {
      const u = k / 24, rx = boat.x + side * 5 + (cx - boat.x - side * 5) * u, ry = boat.y - 2 + (cy - boat.y + 1) * u + Math.sin(u * Math.PI) * 3 * (1 - pulled);
      p.fillStyle = isLit ? "#fff3c4" : "#d9bd84";
      p.fillRect(Math.round(rx), Math.round(ry), 1, 1);
    }
    p.globalAlpha = 1 - gone;
    p.drawImage(picture, left, top);
    p.globalAlpha = 1;
    const from = { x: left + bx, y: top + by + person.lit.height - 1 }, to = { x: Math.round(boat.x) + PLACES[Math.max(0, boat.guests.indexOf(who))], y: Math.round(boat.y - 1) };
    drawGuest(p, who, Math.round(from.x + (to.x - from.x) * jump), Math.round(from.y + (to.y - from.y) * jump - (still ? 0 : Math.sin(jump * Math.PI) * 10)), isLit);
  }

  /** The boat throws a rope, pulls them over to its side, and they jump up onto it one after the other. */
  function drawBoarding(p, game, one, isLit) {
    if (one.who) return drawFetched(p, game, one, isLit);
    const { clock } = game, { x, y, crews, boat, t } = one;
    const many = Math.min(3, crews + 1), side = x < boat.x ? -1 : 1, thrown = calm.matches ? 1 : ease(t, 0, 0.25), pulled = calm.matches ? 0 : ease(t, 0.25, 0.8);
    const cx = x + (boat.x + side * 13 - x) * pulled, water = Math.round(y + (boat.y + 3 - y) * pulled + Math.sin(clock * 2 + x) * 0.8), at = Math.round(cx - many * 3), deck = Math.round(boat.y - 1);
    const gone = ease(t, BOARDING - (calm.matches ? 1.4 : 0.4), BOARDING);
    // The rope, a little slack in the middle.
    if (gone < 1) for (let k = 0; k <= 24 * thrown; k++) {
      const u = k / 24, rx = boat.x + side * 5 + (cx - boat.x - side * 5) * u, ry = boat.y - 2 + (water - boat.y + 1) * u + Math.sin(u * Math.PI) * 3 * (1 - pulled);
      p.fillStyle = isLit ? "#fff3c4" : "#d9bd84";
      p.fillRect(Math.round(rx), Math.round(ry), 1, 1);
    }
    p.globalAlpha = 1 - gone;
    drawRing(p, at, water, many, isLit);
    p.globalAlpha = 1;
    for (let i = 0; i < many; i++) {
      const from = at + i * 6 + 1, to = Math.round(boat.x) + SEATS[i], jump = calm.matches ? 0 : ease(t, 0.75 + i * 0.25, 1.15 + i * 0.25);
      if (calm.matches) {
        // They fade out of the water and onto the boat.
        for (const [sx, sy, much] of [[from, water - 1, 1 - gone], [to, deck, gone]]) {
          p.globalAlpha = much;
          drawSailor(p, sx, sy, isLit);
        }
        p.globalAlpha = 1;
      } else drawSailor(p, Math.round(from + (to - from) * jump), Math.round(water - 1 + (deck - water + 1) * jump - Math.sin(jump * Math.PI) * 9), isLit, jump < 1 ? 1 : Math.sin(clock * 12 + i * 2) > 0 ? 1 : 0);
      // What they splash up as they leave the water.
      if (jump > 0 && jump < 0.7) {
        p.fillStyle = "#dff1ff";
        for (const way of [-1, 1]) p.fillRect(from + 1 + way * Math.round(2 + jump * 5), water - Math.round(Math.sin(jump * 4) * 4), 1, 1);
      }
    }
  }

  /** They let go and slip under one after the other, an arm last. The ring floats on without them, and drifts out of sight. */
  function drawDrowning(p, { clock }, { x, y, crews, t }, isLit) {
    const many = Math.min(3, crews + 1), at = Math.round(x - many * 3), water = Math.round(y) + Math.round(Math.sin(clock * 2 + x) * 0.8);
    p.globalAlpha = 1 - (calm.matches ? ease(t, 0, UNDER) : ease(t, UNDER - 0.7, UNDER));
    for (let i = 0; i < many; i++) {
      const hx = at + i * 6 + 1, down = calm.matches ? 0 : Math.round(ease(t, 0.2 + i * 0.3, 1 + i * 0.3) * 5), arm = calm.matches ? 0 : Math.round(ease(t, 0.7 + i * 0.3, 1.5 + i * 0.3) * 6);
      // Only what's still above the water.
      p.fillStyle = isLit ? "#ffd9b8" : "#c9a79c";
      if (down < 3) p.fillRect(hx, water - 4 + down, 3, 3 - down);
      if (arm < 6) p.fillRect(hx + (i % 2 ? 4 : -2), water - 7 + arm, 1, 6 - arm);
      p.fillStyle = isLit ? "#5a3a30" : "#3a2a3a";
      if (down < 4) p.fillRect(hx, water - 5 + down, 3, 1);
      const since = t - 1 - i * 0.3;
      if (calm.matches || since < 0 || since > 1) continue;
      p.fillStyle = isLit ? "#dff1ff" : "#a9c4ee";
      for (let k = 0; k < 3; k++) if ((since * 3 + k / 3) % 1 < 0.6) p.fillRect(hx + ((k * 2 + Math.floor(since * 3)) % 4), water - 3 - k, 1, 1);
    }
    drawRing(p, at, water, many, isLit);
    p.globalAlpha = 1;
  }

  /** Fish jump where the fishing boat wants to go, until its nets are full, and where the whales can be led. */
  function drawFish({ fish, shoal, boats, whales, dueWhales, clock }) {
    const spot = fish && boats.some((b) => b.fishing && !b.sunk && !b.docked && b.net < 1) ? fish : whales.length || dueWhales.length ? shoal : null;
    if (!spot) return;
    for (let i = 0; i < 3; i++) {
      const at = clock * 0.55 + i / 3, t = (at % 1) * 2.2, turn = Math.floor(at), from = spot.x - 9 + ((turn * 5 + i * 7) % 11), y = Math.round(spot.y + ((turn * 3 + i * 4) % 7) - 3);
      if (t < 1) {
        const x = Math.round(from + t * 9), high = Math.round(Math.sin(t * Math.PI) * 9);
        g.save();
        g.translate(x, y - high);
        if (t > 0.55) {
          // On its way down.
          g.translate(0, 0);
          g.scale(1, -1);
        }
        g.drawImage(leaping, -3, -3);
        g.restore();
      } else if (t < 1.6) {
        g.fillStyle = "#bfe4ff";
        const wide = Math.round(3 + (t - 1) * 10);
        g.fillRect(Math.round(from + 9 - wide / 2), y + 2, wide, 1);
      }
    }
    g.fillStyle = "#7fb4e0";
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + clock * 0.4;
      if (i % 2) g.fillRect(Math.round(spot.x + Math.cos(a) * 13), Math.round(spot.y + 2 + Math.sin(a) * 7), 2, 1);
    }
  }

  /** Where its crates stand: how far from its back, and how far down in its picture the deck is. */
  const cargoOn = (boat, how) => (boat.fishing ? [8, 4] : boat.steam ? [2, 4] : how === "near" ? [1, 11] : [1, 6]);
  /** Its picture, where that goes, and how much of it is under water. */
  function standing(game, boat, isLit) {
    const picture = boatPicture(boat, sizeOf(game.place, boat.y))[isLit ? "lit" : "dark"], { width: w, height: h } = picture;
    // One that a whale rammed is low in the water, and so is one with full holds.
    const under = boat.sunk ? Math.min(h, Math.round(boat.sunk * 9)) : (boat.leaks || boat.heavy) && !boat.docked ? 2 : 0;
    return { picture, w, h, under, x: Math.round(boat.x - w / 2), y: Math.round(boat.y - h + 3) + Math.round(Math.sin(game.clock * 2 + boat.rocking) * 0.9) + under };
  }

  function drawBoat(p, game, boat, isLit) {
    const { picture, w, h, under, x, y } = standing(game, boat, isLit);
    p.globalAlpha = leavingAlpha(boat.leaving);
    if (h > under) {
      p.save();
      if (boat.left) {
        p.translate(x + w, 0);
        p.scale(-1, 1);
      } else p.translate(x, 0);
      p.drawImage(picture, 0, 0, w, h - under, 0, y, w, h - under);
      const pile = !boat.sunk && boat.net > 0.08 && catches[Math.min(catches.length, Math.ceil(boat.net * catches.length)) - 1][isLit ? "lit" : "dark"];
      if (pile) p.drawImage(pile, 0, y + 8 - pile.height);
      if (boat.heavy && !boat.docked && boat.sunk < 0.2) {
        const [from, floor] = cargoOn(boat, sizeOf(game.place, boat.y)), crates = cargoes[w > 15 && !boat.fishing ? "near" : "far"][isLit ? "lit" : "dark"];
        p.drawImage(crates, from, y + floor - crates.height);
      }
      p.restore();
    }
    if (boat.sunk) return;
    p.fillStyle = isLit ? "#dff1ff" : "#4d6fb0";
    p.fillRect(x + 1, y + h - under, w - 2, 1);
    if (!boat.docked && !boat.tied && !boat.down && !game.stopped && w > 9) {
      // What it leaves behind it on the water.
      p.fillStyle = isLit ? "#bfe0f0" : "#3f5c9c";
      for (let i = 0; i < 3; i++) {
        const long = 3 - i, far = w / 2 + 1 + i * 4 + (Math.floor(time * 5) % 2);
        p.fillRect(Math.round(boat.x + (boat.left ? far : -far - long)), y + h - under + (i % 2), long, 1);
      }
    }
    if (under && boat.leaks) {
      // The crew throws the water back out.
      p.fillStyle = "#8fe0ff";
      for (let i = 0; i < 6; i++) {
        const t = (game.clock * 1.3 + (i >> 1) * 0.12) % 1, side = i % 2 ? 1 : -1;
        if (t < 0.7) p.fillRect(Math.round(boat.x + side * (4 + t * 11)), Math.round(y + h - 5 - Math.sin((t / 0.7) * Math.PI) * 6), 1, 1);
      }
    }
    if (boat.ferry) drawOnShip(p, game, boat, isLit, { x, y, w });
    p.globalAlpha = 1;
    if (boat.kind === "dynamite") {
      // The spark on its fuse, which shows in the dark.
      const sx = boat.left ? x + w - 13 : x + 12, on = Math.sin(game.clock * 17) > 0;
      p.fillStyle = on ? "#fff7d0" : "#ffb03d";
      p.fillRect(sx - 1, y, 3, 1);
      p.fillRect(sx, y - 1, 1, 3);
      if (on) for (const [dx, dy] of [[-2, -2], [2, -2], [2, 2]]) p.fillRect(sx + dx, y + dy, 1, 1);
    }
    const back = (n, long) => (boat.left ? x + w - n - long : x + n);
    if (boat.net >= 1) {
      // Gulls, after the fish.
      p.fillStyle = isLit ? "#ffffff" : "#a9b8e6";
      for (const [i, of] of [0, 2.4].entries()) {
        const a = game.clock * (1.3 + i * 0.3) + of, gx = back(4, 1) + Math.round(Math.cos(a) * 8), gy = y - 3 - i * 3 + Math.round(Math.sin(a) * 2), up = Math.sin(game.clock * 9 + i) > 0 ? 1 : 0;
        p.fillRect(gx, gy, 1, 1);
        p.fillRect(gx - 2, gy - up, 2, 1);
        p.fillRect(gx + 1, gy - up, 2, 1);
      }
    }
    // Somebody who could move in, once they're on it. The ones with a boat of their own are in its picture.
    boat.guests?.forEach((who, i) => {
      if (who === boat.who || game.boarding.some((one) => one.who === who)) return;
      drawGuest(p, who, Math.round(boat.x) + PLACES[i % 3], Math.round(boat.y - 1 + Math.sin(game.clock * 2 + boat.rocking) * 0.9), isLit);
    });
    // Sailors it picked up, once they're all on it.
    const crews = (boat.aboard ?? 0) - game.boarding.reduce((sum, crew) => sum + (crew.boat === boat ? crew.crews : 0), 0);
    if (crews > 0) {
      const sway = Math.round(Math.sin(game.clock * 2 + boat.rocking) * 0.9);
      for (let i = 0; i < Math.min(3, crews + 1); i++) drawSailor(p, Math.round(boat.x) + SEATS[i], Math.round(boat.y - 1) + sway, isLit, !boat.docked && Math.sin(game.clock * 3 + i * 2.6) > 0.8 ? 1 : 0);
      p.fillStyle = "#ff7a4a";
      p.fillRect(back(w - 6, 4), y + h - 3, 4, 2);
      p.fillStyle = "#fff3e0";
      p.fillRect(back(w - 5, 2), y + h - 3, 2, 2);
    }
    if (boat.down) {
      // The floats that hold the net up, in a half circle behind it.
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.55 + i * 0.15), wide = 9;
        p.fillStyle = i % 2 ? "#ff7a4a" : "#fff3e0";
        p.fillRect(back(Math.round(2 + Math.cos(a) * wide), 1), y + h + 1 + Math.round(Math.sin(a) * 4 + 1), 1, 1);
      }
    }
  }

  /** The smoke of the ship that's here for the keeper, and on the way home the keeper himself, waving at the back of it. */
  function drawOnShip(p, game, { left, y: at, leaving }, isLit, { x, y, w }) {
    const { mode, clock } = game, near = w > 20, back = (n, long) => (left ? x + w - n - long : x + n);
    p.fillStyle = isLit ? "#fff3e0" : "#5b6ba6";
    for (let i = 0; i < 3 && !calm.matches; i++) {
      const t = (clock * 0.45 + i / 3) % 1, big = near ? 1 + Math.round(t * 2) : 1, high = near ? 14 : w > 9 ? 7 : 4;
      p.globalAlpha = 0.6 * (1 - t) * leavingAlpha(leaving);
      p.fillRect(back(Math.round(w * 0.45 - t * (near ? 9 : 4)), big), Math.round(y - 1 - t * high), big, big);
    }
    p.globalAlpha = leavingAlpha(leaving);
    if (mode !== "sailing" || !leaving || w < 9) return;
    const { still, waving } = keeperOf(game, 1), waves = Math.floor(clock * 4) % 2 === 0;
    if (near) return p.drawImage(waves ? waving : still, 0, 0, 12, 11, back(-1, 12), y - 1, 12, 11);
    p.drawImage(waving, 5, 2, 1, 1, back(1, 2), y + 2, 2, 1);
    p.fillStyle = "#f0b48a";
    p.fillRect(back(1, 2), y + 3, 2, 1);
  }
  /** It fades into the light at the very end. */
  const leavingAlpha = (leaving) => (leaving ? clamp((LEAVING - leaving) / 1.2, 0, 1) : 1);

  /** A sea monster throws two tentacles over the boat next to it, tips it over, and pulls it under. */
  function drawGrabbed(p, game, boat, isLit) {
    const m = boat.grabbed, t = boat.sunk, side = boat.x < m.x ? -1 : 1;
    const picture = boatPicture(boat, "near")[isLit ? "lit" : "dark"], { width: w, height: h } = picture;
    const pull = ease(t, 0, 0.45), down = ease(t, 0.65, 1.6), water = Math.round(boat.y + 3 + (m.y + 5 - boat.y - 3) * pull);
    const x = Math.round(boat.x + (m.x + side * (12 + w / 2) - boat.x) * pull + (t > 0.4 && t < 1.4 ? Math.sin(game.clock * 26) * 0.8 : 0));
    // It tips toward the monster, one column at a time, and what's under the water isn't drawn.
    const lean = -side * pull * (0.12 + Math.sin(t * 9) * 0.06 + down * 0.8);
    const under = (i) => Math.round((i - w / 2) * lean + down * (h + 5));
    for (let i = 0; i < w; i++) {
      const tall = Math.min(h, h - under(i));
      if (tall > 0) p.drawImage(picture, boat.left ? w - 1 - i : i, 0, 1, tall, Math.round(x - w / 2) + i, water - tall, 1, tall);
    }
    // Each goes up from the monster, over, and down onto the boat, and follows it under.
    const out = 1 - ease(m.t, m.rise + m.stay, m.rise + m.stay + SINKING * 0.6);
    for (const [on, high, late] of [[0.18, 13, 0], [0.62, 19, 0.12]]) {
      const reach = ease(t, 0.08 + late, 0.42 + late) * out, i = side < 0 ? w * (1 - on) : w * on;
      const from = { x: m.x + side * 7, y: m.y - 1 }, to = { x: x - w / 2 + i, y: water - 3 + under(i) };
      const top = { x: (from.x + to.x) / 2 + side * 3, y: Math.min(from.y, water) - high * 1.6 * (1 - down * 0.75) };
      if (reach > 0) for (let k = 0; k <= 40 * reach; k++) {
        const u = k / 40, v = 1 - u, ax = Math.round(v * v * from.x + 2 * v * u * top.x + u * u * to.x), ay = Math.round(v * v * from.y + 2 * v * u * top.y + u * u * to.y);
        if (ay >= water + 1) continue;
        const thick = u < 0.55 ? 3 : 2;
        p.fillStyle = isLit ? "#5b3789" : "#3f2b6e";
        p.fillRect(ax, ay + 1, thick, thick);
        p.fillStyle = isLit ? (k % 5 ? "#b27be0" : "#f0d8ff") : k % 5 ? "#7d59b5" : "#b39ad8";
        p.fillRect(ax, ay, thick, thick - 1);
      }
    }
    // The water goes round and round, and closes over it.
    const wide = (w / 2 + 5) * pull * (1 - ease(t, 1.5, 2));
    if (wide > 1) for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + game.clock * 6;
      if (Math.sin(a) < -0.1) continue;
      p.fillStyle = isLit ? (i % 3 ? "#bfe4ff" : "#ffffff") : i % 3 ? "#6f94d0" : "#a9c6ee";
      p.fillRect(Math.round(x + Math.cos(a) * wide), Math.round(water + 1 + Math.sin(a) * 3), 1 + (i % 2), 1);
    }
  }

  function drawMonster(p, game, m, isLit) {
    const picture = monster[isLit ? "lit" : "dark"], w = picture.width, x = Math.round(m.x - w / 2), y = Math.round(m.y + 4);
    const out = clamp(Math.min((m.t - m.rise) / 0.25, (m.rise + m.stay + SINKING - m.t) / SINKING), 0, 1), h = Math.round(picture.height * out);
    if (h > 0) {
      p.drawImage(picture, 0, 0, w, h, x + Math.round(Math.sin(game.clock * 5)), y - h, w, h);
      p.fillStyle = isLit ? "#eaf6ff" : "#6f94d0";
      p.fillRect(x - 3, y, w + 6, 1);
      p.fillRect(x + 2, y + 2, w - 4, 1);
    } else if (isLit && m.t < m.rise) {
      // Still under the water: the light shows its shape and its eyes.
      const much = 0.35 + (0.65 * m.t) / m.rise, tall = REACH.y * much;
      p.fillStyle = "#1b4569";
      for (let j = -Math.floor(tall); j <= tall; j++) {
        const half = Math.round(REACH.x * much * Math.sqrt(1 - (j / (tall + 0.5)) ** 2));
        p.fillRect(Math.round(m.x - half), Math.round(m.y + j), half * 2, 1);
      }
      p.fillStyle = "#ffd257";
      for (const eye of [-5, 3]) p.fillRect(Math.round(m.x + eye), Math.round(m.y - 1), 3, 2);
    }
  }

  function drawBubbles(m, tamed) {
    const part = m.t / m.rise;
    if (part >= 1) return;
    for (let i = 0; i < 5 + part * 13; i++) {
      // Each bubble comes up, pops, and starts again somewhere else.
      const at = m.t * (0.7 + (i % 4) * 0.15) + i * 0.37, step = at % 1, any = Math.sin((Math.floor(at) + 1) * 12.9 + i * 78.2) * 43758.5;
      const a = (any - Math.floor(any)) * Math.PI * 2, far = (0.25 + part * 0.75) * Math.sqrt((i * 0.618) % 1);
      const x = Math.round(m.x + Math.cos(a) * REACH.x * far), y = Math.round(m.y + Math.sin(a) * REACH.y * far - step * 5);
      const n = step > 0.85 ? 1 : i % 3 === 0 && part > 0.3 ? 4 : i % 2 ? 2 : 3;
      g.fillStyle = "#bfe4ff";
      if (n < 3) g.fillRect(x, y, n, n);
      else for (const [dx, dy, w, h] of [[1, 0, n - 2, 1], [1, n - 1, n - 2, 1], [0, 1, 1, n - 2], [n - 1, 1, 1, n - 2]]) g.fillRect(x + dx, y + dy, w, h);
      g.fillStyle = "#ffffff";
      g.fillRect(x + (n > 2 ? 1 : 0), y + (n > 2 ? 1 : 0), 1, 1);
    }
    // How far it will reach, just before it comes up.
    if (part > 0.45 && !tamed) for (let i = 0; i < 26; i++) {
      if ((i + Math.floor(m.t * 5)) % 2 === 0) continue;
      const a = (i / 26) * Math.PI * 2;
      g.fillStyle = part > 0.8 ? "#ffffff" : "#86b4e6";
      g.fillRect(Math.round(m.x + Math.cos(a) * REACH.x), Math.round(m.y + Math.sin(a) * REACH.y), 2, 1);
    }
  }

  // ===== The light =====
  function drawLight(game) {
    const { aim, clock, place } = game, { tower, lamp, W, horizon } = place, { pool: { x: rx, y: ry }, seen } = size;
    const pushes = has(game, "warning"), beam = pushes ? "#a9dcff" : isGiant(game) ? "#fff6d8" : "#ffe896", bright = isGiant(game) ? 1.5 : 1;
    const far = Math.hypot(aim.x - tower, aim.y - lamp) || 1, px = -(aim.y - lamp) / far, py = (aim.x - tower) / far;
    g.fillStyle = beam;
    for (const wide of [1, 0.55]) {
      const r = wide / Math.sqrt((px / rx) ** 2 + (py / ry) ** 2);
      g.globalAlpha = glow * 0.15 * bright;
      g.beginPath();
      g.moveTo(tower + px * 3, lamp + py * 3);
      g.lineTo(aim.x + px * r, aim.y + py * r);
      g.lineTo(aim.x - px * r, aim.y - py * r);
      g.lineTo(tower - px * 3, lamp - py * 3);
      g.fill();
    }
    // How far away boats see it.
    g.fillStyle = beam;
    const dots = Math.round((seen.x + seen.y) / 1.7);
    const ring = (part, much) => {
      g.globalAlpha = glow * much;
      for (let i = 0; i < dots; i++) {
        const a = (i / dots) * Math.PI * 2 + clock * 0.06, x = Math.round(aim.x + Math.cos(a) * seen.x * part), y = Math.round(aim.y + Math.sin(a) * seen.y * part);
        if (y > horizon + 1) g.fillRect(x, y, 1, 1);
      }
    };
    ring(1, 0.35);
    // A warning light sends rings out, because it pushes.
    if (pushes) for (const late of [0, 0.5]) {
      const t = calm.matches ? 0.3 + late * 0.7 : (clock * 0.55 + late) % 1;
      ring(0.42 + t * 0.56, 0.85 * Math.sin(Math.PI * t));
    }
    // The whole sea as it is in the light, of which only what's in the pool is shown.
    lit.drawImage(scenery.lit, 0, 0);
    drawWaves(lit, waves, seaLook("lit"), time, aim.x - rx * 1.2, aim.x + rx * 1.2);
    drawPath(lit, place, seaLook("lit"), moonAt(place).x, time);
    drawSurf(lit, place, seaLook("lit"), time);
    if (has(game, "red") || pushes) {
      lit.globalAlpha = has(game, "red") ? 0.34 : 0.22;
      lit.fillStyle = has(game, "red") ? "#ff3048" : "#7cc8ff";
      lit.fillRect(0, 0, W, place.H);
      lit.globalAlpha = 1;
    }
    frost?.draw(lit, true);
    mirrors(lit, game, true);
    things(lit, game, true);
    drawFog(lit, game, true);
    for (const [much, strong] of [[1.18, 0.45], [1, 1]]) {
      g.globalAlpha = glow * strong;
      const tall = ry * much;
      for (let j = -Math.floor(tall); j <= tall; j++) {
        const y = Math.round(aim.y + j), half = Math.round(rx * much * Math.sqrt(Math.max(0, 1 - (j / tall) ** 2)));
        const x = Math.max(0, Math.round(aim.x - half)), long = Math.min(W - x, half * 2);
        if (y >= horizon && half > 0 && long > 0) g.drawImage(lit.canvas, x, y, long, 1, x, y, long, 1);
      }
    }
    // What stands in the light is lit to its top, which sticks up past the edge of it.
    g.globalAlpha = glow;
    things(g, game, true, [...game.rocks.filter((rock) => !isHidden(game, rock)), ...game.boats, ...game.specials, ...game.pirates, ...game.monsters.filter(isUp), ...game.boarding, ...game.drift, ...game.whales].filter((o) => (!o.sunk || o.grabbed) && ((o.x - aim.x) / rx) ** 2 + ((o.y - aim.y) / ry) ** 2 < 1));
    g.globalAlpha = 1;
  }

  /** What's drawn once for each time of day, with the next one coming up over it. `t` is how far along the evening is, from 0 to 1, and 1 all night. */
  function overTime(t, dawn, paint) {
    for (const [name, much] of [["sunset", t < 1 ? 1 : 0], ["twilight", t < 1 ? ease(t, 0.18, 0.55) : 0], ["night", ease(t, 0.5, 0.92)], ["dawn", dawn]]) {
      if (much <= 0) continue;
      g.globalAlpha = much;
      paint(name);
    }
    g.globalAlpha = 1;
  }
  /** The colors of the waves then. */
  const lookAt = (t, dawn) => (dawn ? seaLook("night", "dawn", dawn) : t < 0.52 ? seaLook("sunset", "twilight", ease(t, 0.18, 0.55)) : seaLook("twilight", "night", ease(t, 0.5, 0.92)));

  // ===== The evening =====
  /** The sun goes down, the sky goes from orange to dark blue, and the moon comes up. `t` goes from 0 to 1. */
  function drawEvening(place, t) {
    const { horizon } = place, [sunset, twilight, dark] = scenery.evening;
    const paint = (picture, much) => {
      g.globalAlpha = much;
      if (much > 0) g.drawImage(picture, 0, 0);
    };
    paint(sunset, 1);
    paint(twilight, ease(t, 0.18, 0.55));
    paint(dark, ease(t, 0.5, 0.92));
    g.globalAlpha = 1;
    drawStars(t * 9, ease(t, 0.5, 0.95));

    // The sun gets redder and wider as it goes.
    const low = ease(t, 0, 0.5), r = 13, { x: sx, y: from } = sunsetAt(place), sy = Math.round(from + low * 28);
    for (let y = -r; y <= r; y++) {
      if (sy + y >= horizon) break;
      const half = Math.round(Math.sqrt(r * r - y * y + 4) * (1 + low * 0.15));
      g.fillStyle = y < -4 ? "#fff3c4" : y < 4 ? "#ffe08a" : "#ffb765";
      g.fillRect(sx - half, sy + y, half * 2 + 1, 1);
    }
    // The moon, big and orange at first. Only what's over the horizon is drawn.
    drawMoon(place, t);
  }
  function drawMoon(place, t, much = 1) {
    const { horizon } = place, moon = moonAt(place), up = ease(t, 0.42, 0.94), y = Math.round(horizon + MOON + 2 + (moon.y - horizon - MOON - 2) * up), tall = Math.min(MOON * 2 + 1, horizon - (y - MOON));
    for (const [picture, part] of [[scenery.moons[0], 1], [scenery.moons[1], ease(t, 0.6, 0.94)]]) {
      g.globalAlpha = part * much;
      if (tall > 0 && part > 0) g.drawImage(picture, 0, 0, MOON * 2 + 1, tall, moon.x - MOON, y - MOON, MOON * 2 + 1, tall);
    }
    g.globalAlpha = 1;
  }

  function drawStars(clock, much = 1) {
    if (much <= 0) return;
    g.globalAlpha = much;
    // The northern lights have the icy sky to themselves.
    if (!icy) g.drawImage(milky, 0, 0);
    for (const s of stars) {
      const t = Math.sin(clock * 0.8 + s.at);
      if (s.big) {
        g.fillStyle = "#8f9cd6";
        g.fillRect(s.x - 1, s.y, 3, 1);
        g.fillRect(s.x, s.y - 1, 1, 3);
      }
      g.fillStyle = t > 0.75 ? "#ffffff" : t > -0.3 ? "#aab6ea" : "#6b78b5";
      g.fillRect(s.x, s.y, 1, 1);
    }
    g.globalAlpha = 1;
  }

  /** A color for every other pixel. */
  const patterns = {};
  function dotted(color) {
    if (!patterns[color]) {
      const p = paper(2, 2);
      p.fillStyle = color;
      p.fillRect(0, 0, 1, 1);
      p.fillRect(1, 1, 1, 1);
      patterns[color] = g.createPattern(p.canvas, "repeat");
    }
    return patterns[color];
  }
  /**
   * It covers the rocks, and everything else that's in it is drawn again on top. In the light it's bright, and hides them just as well, unless the lens
   * is clean. Then there's only a little of it left there.
   */
  function drawFog(p, game, isLit = false) {
    const { fog, clock, dawn, place } = game, t = calm.matches ? 0 : clock, clear = isLit && !!game.eased.fog;
    if (!fog.length) return;
    // In strips two pixels high, with round ends that hardly move. It's light on top and dark underneath, and `from` and `to` say which part gets a color.
    const strips = (bank, wide, color, from = -1, to = 1, some = () => true) => {
      p.fillStyle = color;
      const { x, y, rx, ry, seed } = bank;
      for (let j = -Math.floor((ry * wide) / 2); j <= (ry * wide) / 2; j++) {
        const at = Math.round(y / 2 + j) * 2, half = rx * wide * Math.sqrt(Math.max(0, 1 - ((j * 2) / (ry * wide)) ** 2));
        if (at <= place.horizon || half < 3 || (j * 2) / ry < from || (j * 2) / ry > to || !some(j)) continue;
        const [left, right] = [0.62, 0.83].map((k, i) => half + Math.sin(j * k + seed * (i + 2)) * 3 + Math.sin(j * 1.9 + seed) + Math.sin(t * 0.5 + j * 0.5 + seed) * 1.2);
        p.fillRect(Math.round(x - left), at, Math.round(left + right), 2);
      }
    };
    const [thin, body, streak] = isLit ? ["#8fa9bd", "#b7c0c4", "#d9dacb"] : ["#46568c", "#5a6a9f", "#6b7bb0"], much = 1 - dawn;
    p.globalAlpha = 0.5 * much;
    for (const bank of fog) strips(bank, 1.14, thin, -1.2, 1.2);
    p.globalAlpha = (clear ? 0 : 1) * much;
    for (const bank of fog) strips(bank, 1, body);
    for (const bank of fog) {
      strips(bank, 0.98, dotted(streak), -1, -0.3);
      strips(bank, 0.94, streak, -1, -0.62);
      strips(bank, 0.98, dotted(thin), 0.42);
      strips(bank, 0.96, thin, 0.78);
      strips(bank, 0.66, streak, -0.3, 0.6, (j) => (j + Math.floor(bank.seed)) % 5 === 0);
    }
    p.globalAlpha = 1;
    const near = ({ x, y }) => [[0, 0], [0, -10], [-9, 0], [9, 0]].some(([dx, dy]) => inFog(game, x + dx, y + dy, 1.14));
    if (!clear) for (const rock of game.rocks) if (near(rock)) drawOnRock(p, game, rock, isLit);
    things(p, game, isLit || dawn > 0.5, [...game.boats, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift, ...game.drift, ...game.under, ...game.boarding].filter((o) => near(o.boat ?? o.grabbed ?? o)));
  }

  function railing(tower, lamp) {
    g.fillStyle = "#3a2c4e";
    g.fillRect(tower - 14, lamp + 10, 11, 1);
    g.fillStyle = "#6b5a86";
    g.fillRect(tower - 14, lamp + 6, 11, 1);
    for (const x of [-14, -10, -6]) g.fillRect(tower + x, lamp + 6, 1, 4);
  }
  /**
   * On the balcony by the lamp, behind its rail. He goes in through the door, past the windows and up through a hatch in the balcony's floor (the owner's
   * idea, 29 December 2026: he used to be up there all at once), and in the morning the same way back.
   */
  function drawUpThere(game, who) {
    const { place: { tower, lamp, top }, keeper: { inside }, ending } = game;
    // How far out of the hatch he is, from 0 to 1.
    const out = calm.matches ? 1 : inside < CLIMB + RISE ? ease(inside, CLIMB, CLIMB + RISE) : 1 - ease(ending, 1, 1 + RISE);
    if (out < 1 && inside < STEPS_IN) return drawInDoor(tower, top, who, 1 - inside / STEPS_IN);
    if (out < 1 && inside < CLIMB) return passWindows(tower, lamp, top, (inside - STEPS_IN) / (CLIMB - STEPS_IN));
    if (!out) return;
    // One stair at a time. He looks out at the sea.
    const down = Math.ceil((1 - out) * 6) * 3, picture = down ? who.walking[(down / 3) % 2] : wave > 0 && Math.floor(wave * 5) % 2 ? who.waving : who.still;
    g.save();
    g.beginPath();
    g.rect(0, 0, tower, lamp + 10);
    g.clip();
    if (down) {
      // The hatch is open, against the lamp's room.
      g.fillStyle = "#24152e";
      g.fillRect(tower - 14, lamp + 9, 11, 1);
      g.fillStyle = "#8a5a35";
      g.fillRect(tower - 4, lamp + 3, 2, 7);
      g.fillStyle = "#b07a45";
      g.fillRect(tower - 4, lamp + 3, 1, 7);
    }
    g.translate(tower - 15 + picture.width, lamp - 5 + down);
    g.scale(-1, 1);
    g.drawImage(picture, 0, 0);
    g.restore();
    railing(tower, lamp);
  }
  /** In the door at the bottom, from in front of it (1) to inside (0). */
  function drawInDoor(tower, top, who, out) {
    const h = 15, there = Math.max(0, Math.round(out * 4) / 4), picture = who.walking[Math.round(out * 4) % 2];
    g.fillStyle = "#ffc46b";
    g.fillRect(tower - 2, top - 10, 5, 9);
    g.globalAlpha = there;
    // Every step in takes him a little farther back.
    g.drawImage(picture, tower - 6, Math.round(top - h - (1 - there) * 2));
    g.globalAlpha = 1;
  }
  /** His shadow goes by in the windows on the way up. */
  function passWindows(tower, lamp, top, up) {
    const y = top - up * (top - lamp);
    g.fillStyle = "#4a2a20";
    for (const at of [32, 58]) if (lamp + at - 10 < top - 12) for (let j = 0; j < 6; j++) {
      const row = lamp + at + j - Math.round(y);
      if (row >= 0 && row < 12) g.fillRect(tower - (row < 1 ? 1 : 2), lamp + at + j, row < 1 ? 2 : 4, 1);
    }
  }

  function drawKeeper(game) {
    const { place, keeper: { far, to, left, walked, inside, away } } = game, who = keeperOf(game);
    if (inside) return drawUpThere(game, who);
    if (stepsOut > 0) return drawInDoor(place.tower, place.top, who, 1 - stepsOut / STEPS_IN);
    if (walked && Math.abs(to - far) > 6) {
      const end = onPath(place, to);
      g.fillStyle = "#ffd257";
      for (const [x, wide] of [[0, 5], [1, 3], [2, 1]]) g.fillRect(Math.round(end.x) - 2 + x, Math.round(end.y) - 7 + x, wide, 1);
    }
    const { x, y } = onPath(place, far), picture = walked ? who.walking[Math.floor(walked / 4) % 2] : away ? who.away : wave > 0 && Math.floor(wave * 5) % 2 ? who.waving : who.still;
    g.save();
    g.translate(Math.round(x), Math.round(y) - 15);
    if (left) g.scale(-1, 1);
    g.drawImage(picture, -6, 0);
    g.restore();
  }

  // ===== Marks =====
  function drawMarks(game) {
    const { place, boats, clock, night } = game, { dock } = place;
    if (Math.floor(clock * 2) % 2 && night < 3 && !boats.some((b) => b.docked)) {
      const x = dock.x - 4, y = dock.y - 17;
      g.fillStyle = "#ffd257";
      g.fillRect(x, y, 5, 2);
      g.fillRect(x + 1, y + 2, 3, 1);
      g.fillRect(x + 2, y + 3, 1, 1);
    }
    if (game.stopped) for (const ship of [...boats, ...game.pirates]) {
      // Its anchor is out.
      if (ship.sunk || ship.docked || ship.towed || ship.x < 6) continue;
      g.fillStyle = "#f3e6b8";
      const x = Math.round(ship.x), y = Math.round(ship.y) + 6;
      for (const [dx, dy, w, h] of [[-1, 0, 3, 1], [0, 0, 1, 7], [-3, 4, 1, 2], [3, 4, 1, 2], [-2, 6, 5, 1]]) g.fillRect(x + dx, y + dy, w, h);
    }
    // One that's on the keeper's side says so before it comes up, so nobody steers away from it.
    if (game.tamed) for (const m of game.monsters) if (m.t < m.rise + m.stay) drawHeart(Math.round(m.x), Math.round(m.y) - (m.t > m.rise ? 16 : 8), Math.sin(clock * 5) > 0);
    for (const boat of [...boats, ...game.specials]) {
      const x = Math.round(boat.x), y = Math.round(boat.y - (farOut(place, boat.y) ? 17 : 23));
      if (boat.warn && !boat.kind && isCalled(game, boat)) drawHeart(x, y + 3, Math.sin(clock * 7 + boat.rocking) > 0);
      else if (boat.warn && Math.floor(clock * 6) % 3) {
        g.fillStyle = "#2b1c33";
        g.fillRect(x - 2, y - 1, 5, 9);
        g.fillStyle = "#ff6b5b";
        g.fillRect(x - 1, y, 3, 4);
        g.fillRect(x - 1, y + 5, 3, 2);
      }
      if (boat.down) {
        // How full the nets are.
        const x = Math.round(boat.x) - 9, y = Math.round(boat.y) + 9;
        g.fillStyle = "#f3e6b8";
        g.fillRect(x, y, 18, 4);
        g.fillStyle = "#161236";
        g.fillRect(x + 1, y + 1, 16, 2);
        g.fillStyle = "#8fe0ff";
        g.fillRect(x + 1, y + 1, Math.round(boat.net * 16), 2);
      }
      if (boat.towed) {
        g.strokeStyle = "#d2a56b";
        g.beginPath();
        g.moveTo(boat.x, boat.y - 3);
        g.quadraticCurveTo((boat.x + dock.x) / 2, Math.max(boat.y, dock.y) + 4, dock.x + 2, dock.y - 3);
        g.stroke();
      }
    }
  }

  /** Over a boat that sirens have. It beats. */
  function drawHeart(x, y, big) {
    const rows = big ? [[-3, 2], [1, 2], [-4, 9], [-4, 9], [-3, 7], [-2, 5], [-1, 3], [0, 1]] : [[-2, 2], [1, 2], [-3, 7], [-3, 7], [-2, 5], [-1, 3], [0, 1]];
    const top = y - (big ? 5 : 4), at = (i) => top + Math.max(0, i - 1);
    for (const [color, room] of [["#2b1c33", 1], ["#ff7fae", 0]]) {
      g.fillStyle = color;
      rows.forEach(([from, long], i) => g.fillRect(x + from - room, at(i) - room, long + room * 2, 1 + room * 2));
    }
    g.fillStyle = "#ffd3e2";
    g.fillRect(x - 2, top + 1, 1, 1);
  }

  /** The lamp on the dock, and how far away a boat can see it. */
  function drawDockLamp(game) {
    const { place: { dock }, clock } = game;
    if (!has(game, "dock")) return;
    g.fillStyle = "#ffd257";
    for (const [r, much] of [[9, 0.12], [5, 0.25]]) {
      g.globalAlpha = much + Math.sin(clock * 2.3) * 0.03;
      for (let j = -r; j <= r; j++) {
        const half = Math.floor(Math.sqrt(r * r - j * j));
        g.fillRect(dock.x + 1 - half, dock.y - 4 + j, half * 2 + 1, 1);
      }
    }
    drawReach(game.place, dock, DOCK_LAMP);
  }
  /** A ring of dots as far as a lamp shines. */
  function drawReach(place, at, far) {
    g.globalAlpha = 0.5;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, x = Math.round(at.x + Math.cos(a) * far), y = Math.round(at.y + (Math.sin(a) * far) / 1.3);
      if (y > place.horizon + 2 && x < shore(place, Math.max(place.top, y)) - 4) g.fillRect(x, y, 2, 1);
    }
    g.globalAlpha = 1;
  }
  /** How close to press on one that was just sent out, and the way to the light from one that's being taken along. */
  function drawLed({ place, specials, aim, clock }) {
    g.fillStyle = "#ffe27a";
    for (const own of specials) {
      if (!STAYS.includes(own.kind) || own.sunk || own.takenBy) continue;
      if (!own.placed) drawReach(place, own, GRIP + (calm.matches ? 0 : Math.round(Math.sin(clock * 5) * 1.5)));
      const dx = aim.x - own.x, dy = aim.y - own.y, far = Math.hypot(dx, dy);
      if (own.led) for (let d = 12 + ((calm.matches ? 0 : clock * 14) % 6); d < far; d += 6) g.fillRect(Math.round(own.x + (dx / far) * d), Math.round(own.y + (dy / far) * d), 2, 1);
    }
  }
  /** Its lamp, how far that shines while there's room at it, and the ropes of the boats that are there. */
  function drawLightship(game) {
    const { place, specials, clock } = game;
    const ship = specials.find((s) => s.kind === "lightship" && !s.sunk);
    if (!ship) return;
    g.fillStyle = "#ffe27a";
    const x = Math.round(ship.x), y = Math.round(ship.y) - 9;
    for (const [r, much] of [[8, 0.14], [5, 0.25]]) {
      g.globalAlpha = much + Math.sin(clock * 2.3) * 0.03;
      for (let j = -r; j <= r; j++) {
        const half = Math.floor(Math.sqrt(r * r - j * j));
        g.fillRect(x - half, y + j, half * 2 + 1, 1);
      }
    }
    if (hasRoom(game)) drawReach(place, ship, LIGHTSHIP);
    g.fillStyle = "#d2a56b";
    for (const boat of game.boats) if (boat.tied && !boat.sunk) {
      const side = Math.sign(boat.tied), from = Math.round(ship.x + side * 6), to = Math.round(boat.x - side * 5);
      if ((to - from) * side > 0) g.fillRect(Math.min(from, to), Math.round(ship.y) - 1, Math.abs(to - from), 1);
    }
  }

  /** An arrow over the lighthouse's door, while the keeper is somewhere else and could start the night there. With a ship in, it's over the dock. */
  function drawWayIn(game, clock) {
    const { tower, top, dock } = game.place, ship = shipIsIn(game);
    if ((game.mode !== "ashore" && game.mode !== "over") || game.offer.length || isAt(game) === (ship ? "dock" : "lighthouse")) return;
    const ax = (ship ? dock.x + 6 : tower) - 3, ay = (ship ? dock.y - 13 : top - 20) + Math.round(Math.sin(clock * 4) * 1.5);
    g.fillStyle = "#24152e";
    for (const [dy, inset] of [[-1, -1], [0, -1], [1, -1], [2, -1], [3, 0], [4, 1], [5, 2]]) g.fillRect(ax + inset, ay + dy, 7 - inset * 2, 1);
    g.fillStyle = "#ffd257";
    for (const [dy, inset] of [[0, 0], [1, 0], [2, 1], [3, 2], [4, 3]]) g.fillRect(ax + inset, ay + dy, 7 - inset * 2, 1);
  }

  /** What the wind moves there, and what the run left behind. */
  function drawOnLand(game) {
    const { place, dawn } = game;
    traces.draw(g, place, icy ? "icy" : "night");
    drawGrass(g, blades, "night", time, way, 0, place.W);
    if (!icy) drawLaundry(g, place, "night", time, way);
    drawFlag(g, place, "night", time, way);
    drawSmoke(g, place, "night", time, way);
    // Somebody's home.
    for (const x of [7, 23]) shine(g, place.cottage + x, place.top - 12, 13, "#ff9d3d", 0.32 * (1 - dawn));
    shine(g, place.dock.x + 1, place.dock.y - 4, 9, "#ff9d3d", 0.4 * (1 - dawn));
  }

  function drawLamp(game) {
    const { mode, place: { tower, lamp } } = game, pushes = has(game, "warning"), giant = isGiant(game);
    if (mode === "over") return;
    g.fillStyle = glow > 0.4 ? pushes ? "#e6f6ff" : "#fffbe0" : "#c98f4a";
    g.fillRect(tower - 3, lamp - 3, 7, 8);
    if (glow <= 0.1) return;
    shine(g, tower, lamp, giant ? 34 : 21, pushes ? "#6fbcff" : giant ? "#ffd98a" : "#ffb84d", 0.75 * glow);
  }

  function draw(game, hint = null) {
    const { place, dawn } = game, start = game.mode === "ashore" && !dawn, evening = start || game.dusk > 0, passed = start ? 0 : 1 - game.dusk / DUSK, clock = game.clock + (evening ? passed * DUSK : 0);
    if (game.dusk > 0 && !before) {
      // What was there until now, to fade from.
      before = paper(place.W, place.H);
      before.drawImage(canvas, 0, 0);
    }
    if (!game.dusk) before = null;
    g.globalAlpha = 1;
    if (frost) frost.move(game, evening ? passed : 1, dawn);
    if (evening) drawEvening(place, passed);
    else {
      g.drawImage(scenery.night, 0, 0);
      drawStars(clock);
      drawFalling(place);
    }
    if (dawn) {
      g.globalAlpha = dawn;
      g.drawImage(scenery.dawn, 0, 0);
      g.globalAlpha = 1;
    }
    if (frost) {
      const much = evening ? ease(passed, 0.94, 1) : 1 - dawn, moon = moonAt(place);
      drawNorthernLights(g, place, calm.matches ? 0 : clock, much);
      // The moon is in front of them.
      if (much === 1) g.drawImage(scenery.moons[1], moon.x - MOON, moon.y - MOON);
    }
    const now = evening ? passed : 1, look = lookAt(now, dawn), leaving = game.boats.find((b) => b.leaving);
    overTime(now, dawn, (name) => drawClouds(g, clouds[name], place, drift));
    overTime(now, dawn, (name) => g.drawImage(coasts[name], 0, 0));
    drawWaves(g, waves, look, time, 0, place.W);
    // Under the sun until it's gone, and then under the moon, which isn't there in the morning on a tall window (scenery.js).
    if (evening) drawPath(g, place, look, sunsetAt(place).x, time, 1 - ease(passed, 0.3, 0.6));
    drawPath(g, place, look, moonAt(place).x, time, ease(now, 0.62, 1) * (place.wide ? 1 : 1 - dawn), MOON_PATH);
    drawSurf(g, place, look, time);
    frost?.draw(g, false);
    if (evening) {
      drawRising(game, passed, clock);
      things(g, game, passed < 0.5, [...game.specials]);
    } else if (leaving) {
      drawRising(game, 1 - leaving.leaving / 3, clock, true);
      things(g, game, true, [...game.boats, ...game.specials, ...game.pirates]);
    } else {
      mirrors(g, game, dawn > 0.5);
      things(g, game, dawn > 0.5);
    }
    if (dawn < 1 && !evening) drawFog(g, game);
    if (glow > 0.02) drawLight(game);
    for (const m of game.monsters) drawBubbles(m, game.tamed);
    if (!evening && !dawn) {
      drawFish(game);
      drawNotes(game);
    }

    g.drawImage(scenery.land, 0, 0);
    drawOnLand(game);
    drawLamp(game);
    if (!evening && !dawn) drawDockLamp(game);
    if (!evening && !dawn) drawLightship(game);
    if (!evening && !dawn) drawLed(game);
    drawWayIn(game, clock);
    drawKeeper(game);
    if (frost && !calm.matches) drawSnow(g, place, clock);
    if (game.mode === "play" && !evening) drawMarks(game);
    if (flash) {
      // A ball of fire that grows and thins out.
      const r = 6 + flash.t * 48;
      for (const [part, color] of [[1, "#ff8a3d"], [0.7, "#ffd257"], [0.4, "#fff7d0"]]) {
        g.globalAlpha = (1 - flash.t / 0.4) * 0.8;
        g.fillStyle = color;
        for (let j = -Math.floor(r * part); j <= r * part; j++) {
          const half = Math.round(Math.sqrt(Math.max(0, (r * part) ** 2 - j * j)));
          g.fillRect(Math.round(flash.x) - half, Math.round(flash.y - 3 + j * 0.8), half * 2, 1);
        }
      }
      g.globalAlpha = 1;
    }
    for (const bit of bits) {
      g.fillStyle = bit.color;
      g.fillRect(Math.round(bit.x), Math.round(bit.y), 2, 2);
    }
    if (evening) {
      g.globalAlpha = 0.2 * (1 - ease(passed, 0.2, 0.7));
      g.fillStyle = "#ff8a4a";
      g.fillRect(0, 0, place.W, place.H);
      if (before) g.globalAlpha = 1 - ease(passed, 0, 0.1), g.drawImage(before.canvas, 0, 0);
      g.globalAlpha = 1;
    }
    if (hint) drawHint(game, hint);
    if (fading) {
      g.globalAlpha = 1 - fading.t / FADE;
      g.drawImage(fading.canvas, 0, 0);
      g.globalAlpha = 1;
    }
  }
  /** Whatever is there now fades into what comes next. */
  function fade() {
    const was = paper(canvas.width, canvas.height);
    was.drawImage(canvas, 0, 0);
    fading = { canvas: was.canvas, t: 0 };
  }

  /** On somebody's very first night: a ring around where to hold the light, or an arrow over the dock (hint.js). */
  function drawHint({ clock, place: { dock } }, { hold, dock: toDock }) {
    const beat = calm.matches ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 4);
    if (hold) {
      const rx = 13 + beat * 3, ry = rx * 0.62, turn = calm.matches ? 0 : clock * 0.5;
      for (const [color, off] of [["#141a45", 1], ["#ffd257", 0]]) {
        g.fillStyle = color;
        // In six dashes that go around.
        for (let i = 0; i < 72; i++) {
          if (i % 12 > 6) continue;
          const a = (i / 72) * Math.PI * 2 + turn;
          g.fillRect(Math.round(hold.x + Math.cos(a) * rx) - 1 - off, Math.round(hold.y + Math.sin(a) * ry) - 1 - off, 2 + off * 2, 2 + off * 2);
        }
      }
    }
    if (!toDock) return;
    const x = dock.x - 4, y = Math.round(dock.y - 26 + beat * 3);
    for (const [color, off] of [["#24152e", 1], ["#ffd257", 0]]) {
      g.fillStyle = color;
      g.fillRect(x - 1 - off, y - 6 - off, 3 + off * 2, 7 + off);
      for (let i = 0; i < 5; i++) g.fillRect(x - 4 + i - off, y + 1 + i, 9 - i * 2 + off * 2, 1 + off);
    }
  }

  return { fit, move, draw, fade, burst, cheer: (long = 2.4) => (wave = long) };
}
