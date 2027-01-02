// Draws the game, thirty to sixty times a second. It only looks at the game, and never changes it.
import { doorOf, drawInDoor, drawSnores, drawWindows, isLitUp as isHomeLit, wayDown } from "./bedart.js";
import { bedOf, isHome } from "./bedtime.js";
import { DARK } from "./brush.js";
import { blowing, drawFlag, drawGrass, drawLaundry, drawSmoke } from "./breeze.js";
import { daylightFor } from "./daylight.js";
import { drawCans, drawFeast, drawHucker, drawScraps, drawSteam, drawThrown } from "./dinnerart.js";
import { BOOM, WINDS_UP } from "./dinners.js";
import { boarded, CRACK, drips } from "./decay.js";
import { behindDock, drawComing, hereOf, makeLeaving } from "./comings.js";
import { LEAVING, shipIsIn } from "./home.js";
import { copyRow, fine, fineBox, finePaper, readyFor, setSteps } from "./fine.js";
import { inFog } from "./fog.js";
import { drawNorthernLights, drawSnow, makeFrost } from "./frost.js";
import { drawGlowing } from "./glowart.js";
import { whereFoggy } from "./veil.js";
import { drawWhale } from "./whales.js";
import { CLIMB, isAt, onPath } from "./island.js";
import { isLitUp, SIZE } from "./kaiju.js";
import { drawWay } from "./kaijuway.js";
import { drawAim, drawGuns, drawKaiju, drawShells, drawTail, kickOf, sculptNext, tallOf } from "./kaijuart.js";
import { drawKeepsakes, drawOnWall, lightKeepsakes, marksUntil } from "./keepsakeart.js";
import { liftOf } from "./knithat.js";
import { goBy, pace } from "./pace.js";
import { folk } from "./dayart.js";
import { adriftOn, blinded, boatPicture, cargoes, catches, isFarOut, keeperOf, leaping, bigMonster, monster, notes, paper, rockPicture, siren, sizeOf } from "./pictures.js";
import { shore } from "./place.js";
import { drawScenery } from "./scenery.js";
import { ADRIFT, blastOf, BOARDING, brightness, DOCK_LAMP, DUSK, eaterOf, eatersAt, GRIP, hasRoom, HOLDS_ON, isCalled, isDragged, isGiant, isHidden, isUp, landing, LIGHTSHIP, lights, pool, reachOf, seenFrom, singing, SINKING, UNDER } from "./sea.js";
import { isWarning } from "./lens.js";
import { isBroken, UNLOADS } from "./ruin.js";
import { calm } from "./settings.js";
import { GOES_ALONG, cloudsOf, coastOf, drawClouds, drawSun, glow as shine, milkyWay, MOON, moonAt, sunsetAt } from "./sky.js";
import { drawGrip, drawPacks } from "./squidart.js";
import { drawCachalot } from "./cachalotart.js";
import { drawFlock } from "./puffinart.js";
import { traces } from "./traces.js";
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
  crumbs: { count: 16, colors: ["#e8b06a", "#a8683c", "#c9304a", "#ff6b7a", "#fff0cf"], wide: 7, x: 14, up: [8, 26], long: [0.4, 0.9] },
  spots: { count: 5, colors: ["#fff7d0", "#ffd257"], wide: 5, x: 7, up: [8, 20], long: [0.3, 0.6] },
  shell: { count: 26, colors: ["#fff7d0", "#ffd257", "#ff8a3d", "#e0604f"], wide: 6, x: 34, up: [10, 44], long: [0.3, 0.8] },
  blast: { count: 60, colors: ["#fff7d0", "#ffd257", "#ff8a3d", "#e0604f", "#8d86a8"], wide: 8, x: 42, up: [12, 62], long: [0.5, 1.3] },
  bigblast: { count: 100, colors: ["#fff7d0", "#ffd257", "#ff8a3d", "#e0604f", "#8d86a8"], wide: 16, x: 70, up: [16, 80], long: [0.6, 1.6] },
  rubble: { count: 22, colors: ["#d9cdb0", "#a08d8a", "#6c6380", "#8fc4e8"], wide: 6, x: 26, up: [18, 58], long: [0.7, 1.5] },
  boarded: { count: 8, colors: ["#ffd257", "#fff7d0", "#ffffff"], wide: 6, x: 9, up: [10, 26], long: [0.4, 0.8] },
  overboard: { count: 9, colors: ["#dff1ff", "#8fc4e8", "#d2a56b"], wide: 5, x: 12, up: [8, 24], long: [0.3, 0.6] },
  splash: { count: 18, colors: ["#dff1ff", "#8fc4e8", "#ffffff"], wide: 10, x: 20, up: [10, 38], long: [0.5, 1] },
  bigsplash: { count: 32, colors: ["#dff1ff", "#8fc4e8", "#ffffff"], wide: 16, x: 28, up: [14, 52], long: [0.6, 1.2] },
};

/** How much of the moon's path on the water is bright. The rest is where the boats are, and nothing should get lost in it. */
const MOON_PATH = 0.2;
/** How long the keeper takes to go in or out at the bottom of the lighthouse, and to come up through the hatch at the top. */
const STEPS_IN = 0.45, RISE = 1;
/** How tall half of the light is on the water (`pool`, sea.js), before `USUAL` there. */
const POOL = 12.5;
/** How many seconds the night's rocks take to go under in the morning. */
const GO_UNDER = 1.8;

/** `icy` is the icy sea (ice.js), which frost.js and whales.js draw. */
export function makeView(canvas, icy = false) {
  const g = canvas.getContext("2d");
  let scenery, painted, daylight = null, lit, frost = null, rocksUp = 1, hadDawn = false, wasIn = null, stepsOut = 0, waves, clouds, coasts, milky, blades = [], stars = [], bits = [], glow = 0, wave = 0, size = null, falling = null, flash = null, { drift, time, way } = pace, nextFalling = between(8, 25);
  /** How far right of the picture's left edge the window is, and where it's going. Null until the first picture of this size. */
  let cam = null, settled = true, dot = 1;
  /** Sea monsters that the rules are done with, how much of the fish can be seen, where they are, and how much of the lamps on the water. */
  let fishy = 0, fishAt = null, lamps = 0;
  const leaving = makeLeaving(SINKING);

  /** `paint` is what the lighthouse is painted in (paint.js), `broken` what is (ruin.js), and `pattern` how the paint goes around it (keepsakes.js). */
  function fit(place, paint, broken = [], pattern = "bands") {
    painted = paint;
    const { W, H, size, horizon } = place;
    [cam, dot] = [null, size];
    setSteps(size * devicePixelRatio);
    readyFor(canvas, W, H);
    canvas.style.width = `${W * size}px`;
    canvas.style.height = `${H * size}px`;
    // There are no days on the ice.
    daylight = icy ? null : daylightFor(place, paint, broken, pattern);
    scenery = drawScenery(place, icy, paint, daylight?.isle, broken, pattern);
    if (icy) frost = makeFrost(place);
    lit = finePaper(W, H);
    waves = daylight?.waves ?? wavesOn(place, W);
    [clouds, coasts] = [cloudsOf, daylight?.coastAt ?? ((name) => coastOf(place, W, name))].map((drawn) => Object.fromEntries(["sunset", "twilight", "night", "dawn"].map((name) => [name, drawn(name)])));
    milky = milkyWay(place);
    blades = daylight?.blades ?? [];
    stars = Array.from({ length: Math.round((W * horizon) / 260) }, () => ({ x: Math.floor(between(0, W)), y: Math.floor(between(0, horizon * 0.8)), at: between(0, 9), big: Math.random() < 0.08 }));
    const moon = moonAt(place);
    stars = stars.filter((s) => Math.hypot(s.x - moon.x, s.y - moon.y) > MOON + 2);
  }

  function burst(kind, x, y) {
    const { count, colors, wide, x: side, up, long } = SPLASHES[kind];
    if (kind.endsWith("blast") && !calm.matches) flash = { x, y, t: 0, grows: kind === "blast" ? 48 : 85 };
    for (let i = 0; i < count; i++) bits.push({ x: x + between(-wide, wide), y, vx: between(-side, side), vy: -between(...up), color: pick(colors), left: between(...long) });
  }

  /** On the left for the night, with all of the sea, and over at the cottage once he's on his way to bed (place.js). */
  function restsAt(game) {
    if (game.mode === "over") return cam ?? 0;
    const night = game.dusk > 0 || (["play", "pause"].includes(game.mode) && (bedOf(game)?.part ?? "quiet") === "quiet");
    return night ? 0 : game.place.shift;
  }
  function look(to) {
    cam = to;
    canvas.style.left = `${-fine(cam) * dot}px`;
  }

  /** What moves without being part of the rules: the light coming on, what flies about, the keeper's arms. */
  function move(game, dt) {
    const to = restsAt(game), next = cam === null || calm.matches ? to : cam + (to - cam) * Math.min(1, dt * 3.4);
    settled = Math.abs(to - next) < 0.1;
    look(settled ? to : next);
    glow += (brightness(game) - glow) * Math.min(1, dt * 14);
    if (game.kaiju) sculptNext();
    wave = Math.max(0, wave - dt);
    // The light gets wider and goes back instead of jumping.
    const now = { pool: pool(game), seen: seenFrom(game) }, part = Math.min(1, dt * 12);
    size ??= now;
    for (const which of ["pool", "seen"]) for (const of of ["x", "y"]) size[which][of] += (now[which][of] - size[which][of]) * part;
    // The clouds go where the wind blows, and so does everything on land.
    goBy(dt, game.wind, blowing(game));
    ({ drift, time, way } = pace);
    // Nobody needs the rocks in the morning, and by day there aren't any.
    rocksUp = game.mode === "play" || game.mode === "over" || !game.dawn ? 1 : Math.max(0, rocksUp - dt / GO_UNDER);
    hadDawn = !!game.dawn || (hadDawn && game.dusk > 0);
    leaving.move(game, dt);
    const spot = fishSpot(game);
    fishAt = spot ?? fishAt;
    fishy = clamp(fishy + (spot ? dt : -dt) / 0.6, 0, 1);
    traces.move(game, dt, game.mode === "play" || !!game.dawn);
    moveFalling(game, dt);
    if (flash && (flash.t += dt) > 0.4) flash = null;
    // Out of the door in the morning. A run that's started all over isn't that.
    const isIn = isHome(game) ? "cottage" : game.keeper.inside ? "lighthouse" : null;
    stepsOut = wasIn && !isIn && !game.keeper.bed && isAt(game) === wasIn && !calm.matches ? STEPS_IN : Math.max(0, stepsOut - dt);
    wasIn = isIn;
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

  // ===== What's on the water =====
  /** The kaiju, and its tail in front of what it hits (kaiju.js). */
  const kaijuOf = ({ kaiju: k }) => (k ? [k, ...(k.blow ? [k.blow] : [])] : []);
  /** The whale that eats squid, on the test page (cachalot.js). */
  const cachalotOf = ({ cachalot }) => (cachalot ? [cachalot] : []);
  function things(p, game, isLit, list = [...game.rocks, ...game.boats, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift, ...game.drift, ...game.under, ...game.boarding, ...game.whales, ...cachalotOf(game), ...kaijuOf(game)]) {
    const deep = (o) => (o.grabbed ? o.grabbed.y + 1 : o.boat ? o.boat.y + 0.5 : o.y);
    for (const thing of list.sort((a, b) => deep(a) - deep(b))) drawComing(p, thing, isLit, (on) => drawThing(on, game, thing, isLit));
  }
  function drawThing(p, game, thing, isLit) {
    if (thing.kaiju) drawKaiju(p, game, isLit);
    else if (thing.tail) drawTail(p, game, isLit);
    else if (thing.rise) drawMonster(p, game, thing, isLit);
    else if (thing.r) drawRock(p, game, thing, isLit);
    else if (thing.boat) drawBoarding(p, game, thing, isLit);
    else if (thing.cachalot) drawCachalot(p, game, isLit);
    else if (thing.whale) drawWhale(p, game, thing, isLit);
    else if (thing.to) drawDrifter(p, game, thing, isLit);
    else if (thing.drowning) drawDrowning(p, game, thing, isLit);
    else if (thing.crews) drawSailors(p, game, thing, isLit);
    else if (thing.grabbed) drawGrabbed(p, game, thing, isLit);
    else drawBoat(p, game, thing, isLit);
  }

  /** Rocks and boats in the water under them. All of them are drawn before anything that stands on it, so none covers a boat. There are none on the ice. */
  function mirrors(p, game, isLit) {
    if (icy) return;
    for (const rock of game.rocks) if (!isHidden(game, rock)) {
      const picture = rockPicture(rock)[isLit ? "lit" : "dark"], w = picture.width;
      mirror(p, picture, Math.round(rock.x - w / 2) + w / 2, Math.round(rock.y + rock.r * 0.5), time, ROCK_MIRROR);
    }
    for (const boat of [...game.boats, ...game.specials, ...game.pirates]) {
      if (boat.sunk) continue;
      const { picture, w, h, x, y, under } = standing(game, boat, isLit);
      mirror(p, picture, x + w / 2, y + h - under, time, { left: boat.left, strong: (isLit ? 0.45 : 0.6) * leavingAlpha(boat.leaving) * hereOf(boat), tall: h - under });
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
  function drawDrifter(p, game, { who, x, y, t, holds = HOLDS_ON }, isLit) {
    const { clock } = game;
    const { arm, lamp, skin, ...pictures } = adriftOn[who], picture = pictures[isLit ? "lit" : "dark"], { width: w, height: h } = picture, soon = t > holds - 7;
    const left = fine(x - w / 2), top = fine(y - h + 3 + (calm.matches ? 0 : Math.sin(clock * 1.9 + adriftOn[who].lamp) * 0.9)), foot = top + h;
    if (!(soon && !calm.matches && Math.sin(clock * 9) > 0.35)) drawGlow(p, game, left + lamp, foot + 1);
    p.drawImage(picture, left, top);
    p.fillStyle = isLit ? "#dff1ff" : "#6f94d0";
    p.fillRect(left - 1, foot - 1, w + 2, 1);
    if (!arm) return;
    const up = calm.matches || Math.sin(clock * (soon ? 13 : 7)) > 0;
    p.fillStyle = skin[isLit ? 0 : 1];
    p.fillRect(left + arm[0], top + arm[1] - (up ? 3 : 0), 1, 3);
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
      p.drawImage(picture, 0, 0, w, tall, -5, singing({ sirens: { t, gone } }) && !blind ? Math.round(Math.sin(clock * 3 + side) * 0.7) : 0, w, tall);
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
    const { clock } = game, floats = floatsOf(game);
    if (ADRIFT - t < 7 && Math.sin(clock * 9) > 0.35) return;
    const many = Math.min(3, crews + 1), at = fine(x - many * 3), water = fine(y + Math.sin(clock * 2 + x) * 0.8);
    for (let i = 0; i < many; i++) {
      const hx = at + i * 6 + 1, waves = Math.sin(clock * 7 + i * 2.4) > 0;
      p.fillStyle = isLit ? "#ffd9b8" : "#c9a79c";
      p.fillRect(hx, water - 4, 3, 3);
      p.fillRect(hx + (i % 2 ? 4 : -2), water - (waves ? 6 : 4), 1, 3);
      p.fillStyle = isLit ? "#5a3a30" : "#3a2a3a";
      p.fillRect(hx, water - 5, 3, 1);
    }
    floats(p, at, water, many, isLit);
  }

  /** What they're holding on to: a ring, or what was on their boat when supplies are oil. */
  const floatsOf = ({ oily }) => (oily ? drawCans : drawRing);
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
  function drawFetched(p, game, { x, y, who, boat, t }, isLit) {
    const { clock } = game;
    const { body: [bx, by], raft, person } = adriftOn[who], picture = raft[isLit ? "lit" : "dark"], still = calm.matches, side = x < boat.x ? -1 : 1;
    const thrown = still ? 1 : ease(t, 0, 0.25), pulled = still ? 0 : ease(t, 0.25, 0.8), jump = still ? (t > BOARDING / 2 ? 1 : 0) : ease(t, 0.8, 1.3), gone = ease(t, BOARDING - 0.5, BOARDING);
    const cx = x + (boat.x + side * 17 - x) * pulled, cy = y + (boat.y + 3 - y) * pulled, left = fine(cx - picture.width / 2), top = fine(cy - picture.height + 3 + Math.sin(clock * 1.9 + adriftOn[who].lamp) * 0.9);
    if (gone < 1) for (let k = 0; k <= 24 * thrown; k++) {
      const u = k / 24, rx = boat.x + side * 5 + (cx - boat.x - side * 5) * u, ry = boat.y - 2 + (cy - boat.y + 1) * u + Math.sin(u * Math.PI) * 3 * (1 - pulled);
      p.fillStyle = isLit ? "#fff3c4" : "#d9bd84";
      p.fillRect(fine(rx), fine(ry), 1, 1);
    }
    p.globalAlpha = 1 - gone;
    p.drawImage(picture, left, top);
    p.globalAlpha = 1;
    const from = { x: left + bx, y: top + by + person.lit.height - 1 }, deck = deckOf(game, boat, isLit), to = { x: deck.x + PLACES[Math.max(0, boat.guests.indexOf(who))], y: deck.y };
    drawGuest(p, who, fine(from.x + (to.x - from.x) * jump), fine(from.y + (to.y - from.y) * jump - (still ? 0 : Math.sin(jump * Math.PI) * 10)), isLit);
  }

  /** The boat throws a rope, pulls them over to its side, and they jump up onto it one after the other. */
  function drawBoarding(p, game, one, isLit) {
    if (one.who) return drawFetched(p, game, one, isLit);
    const { clock } = game, { x, y, crews, boat, t } = one, floats = floatsOf(game);
    const many = Math.min(3, crews + 1), side = x < boat.x ? -1 : 1, thrown = calm.matches ? 1 : ease(t, 0, 0.25), pulled = calm.matches ? 0 : ease(t, 0.25, 0.8);
    const cx = x + (boat.x + side * 13 - x) * pulled, water = fine(y + (boat.y + 3 - y) * pulled + Math.sin(clock * 2 + x) * 0.8), at = fine(cx - many * 3), { x: middle, y: deck } = deckOf(game, boat, isLit);
    const gone = ease(t, BOARDING - (calm.matches ? 1.4 : 0.4), BOARDING);
    // The rope, a little slack in the middle.
    if (gone < 1) for (let k = 0; k <= 24 * thrown; k++) {
      const u = k / 24, rx = boat.x + side * 5 + (cx - boat.x - side * 5) * u, ry = boat.y - 2 + (water - boat.y + 1) * u + Math.sin(u * Math.PI) * 3 * (1 - pulled);
      p.fillStyle = isLit ? "#fff3c4" : "#d9bd84";
      p.fillRect(fine(rx), fine(ry), 1, 1);
    }
    p.globalAlpha = 1 - gone;
    floats(p, at, water, many, isLit);
    p.globalAlpha = 1;
    for (let i = 0; i < many; i++) {
      const from = at + i * 6 + 1, to = middle + SEATS[i], jump = calm.matches ? 0 : ease(t, 0.75 + i * 0.25, 1.15 + i * 0.25);
      if (calm.matches) {
        // They fade out of the water and onto the boat.
        for (const [sx, sy, much] of [[from, water - 1, 1 - gone], [to, deck, gone]]) {
          p.globalAlpha = much;
          drawSailor(p, sx, sy, isLit);
        }
        p.globalAlpha = 1;
      } else drawSailor(p, fine(from + (to - from) * jump), fine(water - 1 + (deck - water + 1) * jump - Math.sin(jump * Math.PI) * 9), isLit, jump < 1 ? 1 : Math.sin(clock * 12 + i * 2) > 0 ? 1 : 0);
      // What they splash up as they leave the water.
      if (jump > 0 && jump < 0.7) {
        p.fillStyle = "#dff1ff";
        for (const way of [-1, 1]) p.fillRect(from + 1 + way * Math.round(2 + jump * 5), water - Math.round(Math.sin(jump * 4) * 4), 1, 1);
      }
    }
  }

  /** They let go and slip under one after the other, an arm last. The ring floats on without them, and drifts out of sight. */
  function drawDrowning(p, { clock, oily }, { x, y, crews, t }, isLit) {
    const floats = floatsOf({ oily });
    const many = Math.min(3, crews + 1), at = fine(x - many * 3), water = fine(y + Math.sin(clock * 2 + x) * 0.8);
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
    floats(p, at, water, many, isLit);
    p.globalAlpha = 1;
  }

  /** Fish jump where the fishing boat wants to go, until its nets are full, and where the whales can be led. */
  const fishSpot = ({ fish, shoal, boats, whales, dueWhales, dawn, dusk }) => (dawn || dusk ? null : fish && boats.some((b) => b.fishing && !b.sunk && !b.docked && b.net < 1) ? fish : whales.length || dueWhales.length ? shoal : null);
  function drawFish({ clock }) {
    const spot = fishAt;
    if (!spot || !fishy) return;
    g.globalAlpha = fishy;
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
    g.globalAlpha = 1;
  }

  /** Where its crates stand: how far from its back, and how far down in its picture the deck is. */
  const cargoOn = (boat, how) => (boat.fishing ? [8, 4] : boat.steam ? [2, 4] : how === "near" ? [1, 11] : [1, 6]);
  /** Its picture, where that goes, and how much of it is under water. */
  function standing(game, boat, isLit) {
    const pictures = boatPicture(boat, sizeOf(game.place, boat.y)), picture = pictures[isLit ? "lit" : "dark"], { width: w, height: h } = picture;
    // One that a whale rammed is low in the water, and so is one with full holds. Squid pull one down a bit more all the time.
    const low = boat.docked ? 0 : Math.max(boat.leaks || boat.heavy ? 2 : 0, boat.sunk ? 0 : (boat.wet ?? 0) * 4, (boat.pulled ?? 0) * h * 0.5), under = Math.min(h, Math.round(boat.sunk ? low * (boat.pulled ? 1 : 0) + boat.sunk * 9 : low));
    // Everything on it and around it goes by `x` and `y`, or it shakes against the boat.
    return { picture, lamp: pictures.lamp, w, h, under, x: fine(boat.x - w / 2 + behindDock(boat) + (boat.fired ? kickOf(game, boat) : 0)), y: fine(boat.y - h + 3 + Math.sin(time * 2 + boat.rocking) * 0.9) + under };
  }
  /** The middle of its deck, where whoever is on it sits. */
  function deckOf(game, boat, isLit) {
    const { x, y, w, h } = standing(game, boat, isLit);
    return { x: x + (w >> 1), y: y + h - 4 };
  }

  /** Its lamp in the dark, and that on the water: yellow, and red for pirates. A boat that nobody is leading is the one to look out for, and it used to be dark gray on dark blue. */
  function drawBoatLamp(p, { clock }, x, y, water, color, isFar) {
    const t = calm.matches ? 0 : clock;
    shine(p, x, y, isFar ? 6 : 9, color, 0.42 + 0.05 * Math.sin(t * 5 + x));
    p.fillStyle = color;
    for (let i = 0; i < (isFar ? 2 : 4); i++) {
      const long = Math.round((isFar ? 2.6 : 4.4) - i + Math.sin(t * 2.6 + i * 2.1 + x) * 0.9);
      if (long < 1) continue;
      p.globalAlpha = 0.8 - i * 0.17;
      p.fillRect(Math.round(x - long / 2 + Math.sin(t * 1.9 + i * 1.7) * 0.8), Math.round(water) + i * 2, long, 1);
    }
    p.globalAlpha = 1;
  }

  function drawBoat(p, game, boat, isLit) {
    const { picture, lamp, w, h, under, x, y } = standing(game, boat, isLit);
    if (lamp && !isLit && !boat.docked && !boat.sunk) drawBoatLamp(p, game, boat.left ? x + w - 1 - lamp.x : x + lamp.x, y + lamp.y, y + h - under + 1, lamp.color, w < 13);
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
    if (!boat.docked && !boat.tied && !boat.down && !game.stopped && w > 9 && !boat.keg) {
      // What it leaves behind it on the water.
      p.fillStyle = isLit ? "#bfe0f0" : "#3f5c9c";
      for (let i = 0; i < 3; i++) {
        const long = 3 - i, far = 1 + i * 4 + (Math.floor(time * 5) % 2);
        p.fillRect(boat.left ? x + w + far : x - far - long, y + h - under + (i % 2), long, 1);
      }
    }
    if (under && (boat.leaks || boat.wet > 0.3)) {
      // The crew throws the water back out.
      p.fillStyle = "#8fe0ff";
      for (let i = 0; i < 6; i++) {
        const t = (game.clock * 1.3 + (i >> 1) * 0.12) % 1, side = i % 2 ? 1 : -1;
        if (t < 0.7) p.fillRect(x + (w >> 1) + Math.round(side * (4 + t * 11)), y + h - 5 - Math.round(Math.sin((t / 0.7) * Math.PI) * 6), 1, 1);
      }
    }
    if (game.eased.coffee && !boat.kind && !boat.pirates && !boat.docked && w > 9) drawSteam(p, game.clock, x + (w >> 1) - (boat.left ? -3 : 3), y + h - 6, boat.rocking);
    if (boat.pie) drawFeast(p, game.clock, x + (w >> 1), y, boat.pie);
    if (boat.ferry) drawOnShip(p, game, boat, isLit, { x, y, w });
    p.globalAlpha = 1;
    if (boat.kind === "dynamite") {
      // The spark on its fuse, which shows in the dark.
      const tip = boat.keg ? 8 : 12, sx = boat.left ? x + w - tip - 1 : x + tip, on = Math.sin(game.clock * 17) > 0;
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
    if (boat.keeper) {
      const { still } = keeperOf(game);
      p.drawImage(still, 0, 0, 12, 8 + liftOf(still), x + (w >> 1) - (boat.guests.length ? 10 : 5), y + h - 9 - liftOf(still), 12, 8 + liftOf(still));
    }
    // Somebody who could move in, once they're on it. The ones with a boat of their own are in its picture.
    boat.guests?.forEach((who, i) => {
      if ((who === boat.who && !boat.rower) || game.boarding.some((one) => one.who === who)) return;
      drawGuest(p, who, x + (w >> 1) + PLACES[i % 3], y + h - 4, isLit);
    });
    // Sailors it picked up, once they're all on it.
    const crews = (boat.aboard ?? 0) - game.boarding.reduce((sum, crew) => sum + (crew.boat === boat ? crew.crews : 0), 0);
    if (crews > 0) {
      for (let i = 0; i < Math.min(3, crews + 1); i++) drawSailor(p, x + (w >> 1) + SEATS[i], y + h - 4, isLit, !boat.docked && Math.sin(game.clock * 3 + i * 2.6) > 0.8 ? 1 : 0);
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
    if (game.packs.length) drawGrip(p, game, boat, isLit, { left: x, top: y, wide: w, water: y + h - under });
  }

  /** The smoke of the ship that's here for the keeper, and on the way home the keeper himself, waving at the back of it. */
  function drawOnShip(p, game, { left, y: at, leaving }, isLit, { x, y, w }) {
    const { mode, clock } = game, near = w > 20, back = (n, long) => (left ? x + w - n - long : x + n);
    p.fillStyle = isLit ? "#fff3e0" : "#5b6ba6";
    for (let i = 0; i < 3 && !calm.matches; i++) {
      const t = (clock * 0.45 + i / 3) % 1, big = near ? 1 + Math.round(t * 2) : 1, high = near ? 14 : w > 9 ? 7 : 4;
      p.globalAlpha = 0.6 * (1 - t) * leavingAlpha(leaving);
      p.fillRect(back(Math.round(w * 0.45 - t * (near ? 9 : 4)), big), y - 1 - Math.round(t * high), big, big);
    }
    p.globalAlpha = leavingAlpha(leaving);
    if (mode !== "sailing" || !leaving || w < 9) return;
    const { still, waving } = keeperOf(game, 1), waves = Math.floor(clock * 4) % 2 === 0, up = liftOf(still);
    if (near) return p.drawImage(waves ? waving : still, 0, 0, 12, 11 + up, back(-1, 12), y - 1 - up, 12, 11 + up);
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
    const pull = ease(t, 0, 0.45), down = ease(t, 0.65, 1.6), water = fine(boat.y + 3 + (m.y + 5 - boat.y - 3) * pull);
    const x = boat.x + (m.x + side * ((m.big ? 17 : 12) + w / 2) - boat.x) * pull + (t > 0.4 && t < 1.4 ? Math.round(Math.sin(game.clock * 26) * 0.8) : 0);
    // It tips toward the monster, one column at a time, and what's under the water isn't drawn.
    const lean = -side * pull * (0.12 + Math.sin(t * 9) * 0.06 + down * 0.8);
    const under = (i) => Math.round((i - w / 2) * lean + down * (h + 5));
    for (let i = 0; i < w; i++) {
      const tall = Math.min(h, h - under(i));
      if (tall > 0) p.drawImage(picture, boat.left ? w - 1 - i : i, 0, 1, tall, fine(x - w / 2) + i, water - tall, 1, tall);
    }
    // Each goes up from the monster, over, and down onto the boat, and follows it under.
    const out = 1 - ease(m.t, m.rise + m.stay, m.rise + m.stay + SINKING * 0.6);
    for (const [on, high, late] of [[0.18, 13, 0], [0.62, 19, 0.12]]) {
      const reach = ease(t, 0.08 + late, 0.42 + late) * out, i = side < 0 ? w * (1 - on) : w * on;
      const from = { x: m.x + side * (m.big ? 11 : 7), y: m.y - 1 }, to = { x: x - w / 2 + i, y: water - 3 + under(i) };
      const top = { x: (from.x + to.x) / 2 + side * 3, y: Math.min(from.y, water) - high * 1.6 * (1 - down * 0.75) };
      if (reach > 0) for (let k = 0; k <= 40 * reach; k++) {
        const u = k / 40, v = 1 - u, ax = Math.round(v * v * from.x + 2 * v * u * top.x + u * u * to.x), ay = Math.round(v * v * from.y + 2 * v * u * top.y + u * u * to.y);
        if (ay >= water + 1) continue;
        const thick = u < 0.55 ? 3 : 2;
        const [shade, arm, spot] = m.big ? (isLit ? ["#6d2f70", "#c870bb", "#f6cdee"] : ["#4b2751", "#8f5291", "#cba0c8"]) : isLit ? ["#5b3789", "#b27be0", "#f0d8ff"] : ["#3f2b6e", "#7d59b5", "#b39ad8"];
        p.fillStyle = shade;
        p.fillRect(ax, ay + 1, thick, thick);
        p.fillStyle = k % 5 ? arm : spot;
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
    const picture = (m.big ? bigMonster : monster)[isLit ? "lit" : "dark"], w = picture.width, x = Math.round(m.x - w / 2), y = Math.round(m.y + (m.big ? 6 : 4));
    const out = clamp(Math.min((m.t - m.rise) / 0.25, (m.rise + m.stay + SINKING - m.t) / SINKING), 0, 1), h = Math.round(picture.height * out);
    if (h > 0) {
      p.drawImage(picture, 0, 0, w, h, x + Math.round(Math.sin(game.clock * 5)), y - h, w, h);
      p.fillStyle = isLit ? "#eaf6ff" : "#6f94d0";
      p.fillRect(x - 3, y, w + 6, 1);
      p.fillRect(x + 2, y + 2, w - 4, 1);
    } else if (isLit && m.t < m.rise) {
      // Still under the water: the light shows its shape and its eyes.
      const much = (0.35 + (0.65 * m.t) / m.rise) * (m.stays ?? 1), reach = reachOf(m), tall = reach.y * much;
      p.fillStyle = "#1b4569";
      for (let j = -Math.floor(tall); j <= tall; j++) {
        const half = Math.round(reach.x * much * Math.sqrt(1 - (j / (tall + 0.5)) ** 2));
        p.fillRect(Math.round(m.x - half), Math.round(m.y + j), half * 2, 1);
      }
      p.fillStyle = "#ffd257";
      if (much > 0.2) for (const eye of m.big ? [-9, 5] : [-5, 3]) p.fillRect(Math.round(m.x + eye), Math.round(m.y - 1), m.big ? 4 : 3, 2);
    }
  }

  function drawBubbles(m, tamed, left = 1) {
    const part = m.t / m.rise, reach = reachOf(m);
    if (part >= 1) return;
    for (let i = 0; i < (5 + part * 13) * left * (m.big ? 1.8 : 1); i++) {
      // Each bubble comes up, pops, and starts again somewhere else.
      const at = m.t * (0.7 + (i % 4) * 0.15) + i * 0.37, step = at % 1, any = Math.sin((Math.floor(at) + 1) * 12.9 + i * 78.2) * 43758.5;
      const a = (any - Math.floor(any)) * Math.PI * 2, far = (0.25 + part * 0.75) * Math.sqrt((i * 0.618) % 1);
      const x = Math.round(m.x + Math.cos(a) * reach.x * far), y = Math.round(m.y + Math.sin(a) * reach.y * far - step * 5);
      const n = step > 0.85 ? 1 : i % 3 === 0 && part > 0.3 ? 4 : i % 2 ? 2 : 3;
      g.fillStyle = "#bfe4ff";
      if (n < 3) g.fillRect(x, y, n, n);
      else for (const [dx, dy, w, h] of [[1, 0, n - 2, 1], [1, n - 1, n - 2, 1], [0, 1, 1, n - 2], [n - 1, 1, 1, n - 2]]) g.fillRect(x + dx, y + dy, w, h);
      g.fillStyle = "#ffffff";
      g.fillRect(x + (n > 2 ? 1 : 0), y + (n > 2 ? 1 : 0), 1, 1);
    }
    // How far it will reach, just before it comes up.
    if (part > 0.45 && !tamed && left === 1) for (let i = 0, dots = m.big ? 36 : 26; i < dots; i++) {
      if ((i + Math.floor(m.t * 5)) % 2 === 0) continue;
      const a = (i / dots) * Math.PI * 2;
      g.fillStyle = part > 0.8 ? "#ffffff" : "#86b4e6";
      g.fillRect(Math.round(m.x + Math.cos(a) * reach.x), Math.round(m.y + Math.sin(a) * reach.y), 2, 1);
    }
  }

  // ===== The light =====
  /** The whole sea as it is in the light, of which only what's in the pool is shown. The waves are only needed from `left` to `right`. */
  function paintLit(game, left, right) {
    const { place } = game, pushes = isWarning(game);
    lit.drawImage(scenery.lit, 0, 0);
    drawWaves(lit, waves, seaLook("lit"), time, left, right);
    drawPath(lit, place, seaLook("lit"), moonAt(place).x, time);
    drawSurf(lit, place, seaLook("lit"), time);
    if (has(game, "red") || pushes) {
      lit.globalAlpha = has(game, "red") ? 0.34 : 0.22;
      lit.fillStyle = has(game, "red") ? "#ff3048" : "#7cc8ff";
      lit.fillRect(0, 0, place.W, place.H);
      lit.globalAlpha = 1;
    }
    frost?.draw(lit, true);
    drawPacks(lit, game, true);
    mirrors(lit, game, true);
    things(lit, game, true);
    drawFog(lit, game, true);
  }
  /** A piece of that, around here. */
  function showLit({ W, horizon }, { x: midX, y: midY }, wide, tall, strong) {
    g.globalAlpha = strong;
    for (let j = -Math.floor(tall); j <= tall; j++) {
      const y = Math.round(midY + j), half = Math.round(wide * Math.sqrt(Math.max(0, 1 - (j / tall) ** 2)));
      const x = Math.max(0, Math.round(midX - half)), long = Math.min(W - x, half * 2);
      if (y >= horizon && half > 0 && long > 0) copyRow(g, lit.canvas, x, y, long);
    }
    g.globalAlpha = 1;
  }
  /** With a cracked lens there are two, and each has its own beam, its own ring and its own piece of the lit sea. */
  function drawLight(game) {
    const { clock, place } = game, { tower, lamp, W, horizon } = place, { pool: { x: rx, y: ry }, seen } = size, all = lights(game, ry / POOL);
    const pushes = isWarning(game), beam = pushes ? "#a9dcff" : isGiant(game) ? "#fff6d8" : "#ffe896", bright = isGiant(game) ? 1.5 : 1;
    for (const aim of all) {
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
      const dots = Math.round((seen.x + seen.y) / 1.7);
      const ring = (part, much) => {
        g.globalAlpha = glow * much;
        for (let i = 0; i < dots; i++) {
          const a = (i / dots) * Math.PI * 2 + clock * 0.06, x = Math.round(aim.x + Math.cos(a) * seen.x * part), y = Math.round(aim.y + Math.sin(a) * seen.y * part);
          // Boats go by the closer light, so there's none of it where the other one is closer.
          if (y > horizon + 1 && !all.some((other) => ((x - other.x) / seen.x) ** 2 + ((y - other.y) / seen.y) ** 2 < part ** 2 - 0.04)) g.fillRect(x, y, 1, 1);
        }
      };
      ring(1, 0.35);
      // A warning lens sends rings out, because it pushes.
      if (pushes) for (const late of [0, 0.5]) {
        const t = calm.matches ? 0.3 + late * 0.7 : (clock * 0.55 + late) % 1;
        ring(0.42 + t * 0.56, 0.85 * Math.sin(Math.PI * t));
      }
    }
    paintLit(game, Math.min(...all.map(({ x }) => x)) - rx * 1.2, Math.max(...all.map(({ x }) => x)) + rx * 1.2);
    for (const [much, strong] of [[1.18, 0.45], [1, 1]]) for (const aim of all) showLit(place, aim, rx * much, ry * much, glow * strong);
    // What stands in the light is lit to its top, which sticks up past the edge of it.
    g.globalAlpha = glow;
    const inLight = (o) => all.some((aim) => ((o.x - aim.x) / rx) ** 2 + ((o.y - aim.y) / ry) ** 2 < 1);
    things(g, game, true, [...game.rocks.filter((rock) => !isHidden(game, rock)), ...game.boats, ...game.specials, ...game.pirates, ...game.monsters.filter(isUp), ...game.boarding, ...game.drift, ...game.whales, ...kaijuOf(game)].filter((o) => (o.kaiju ? isLitUp(game) : (!o.sunk || o.grabbed) && inLight(o))));
    g.globalAlpha = 1;
  }

  /** Over a broken dock, while somebody unloads: a crate for every part of it that's left. Then the next boat can come in. */
  function drawUnloading({ clock, boats, unloading, unloads, place: { dock } }) {
    // A crate that fell off a boat there: it goes over the side, floats for a moment, and sinks.
    for (const { overboard: over } of boats) {
      const t = over ? clock - over.at : 9, falls = Math.min(1, t / 0.35), under = clamp((t - 1.1) / 0.9, 0, 1), tall = Math.round((falls < 1 ? 5 : 4) * (1 - under));
      if (tall < 1 || t > 2) continue;
      const x = over.x - 2 - 8 * falls, y = over.y - 6 + 8 * falls - Math.sin(falls * Math.PI) * 5 + (falls < 1 ? 0 : 5 - tall);
      fineBox(g, "#d2a56b", x - 2, y - 3, 5, tall), fineBox(g, "#a87a45", x - 1, y - 2, 3, Math.max(0, tall - 2));
      if (falls >= 1) fineBox(g, "#8fc4e8", x - 4, y - 3 + tall, 9, 1);
    }
    if (!unloading) return;
    const many = Math.ceil((unloading / UNLOADS) * 4), left = dock.x - 8, y = dock.y - 27;
    fineBox(g, "#24152e", left - 2, y - 2, 29, 9);
    for (let i = 0; i < 4; i++) {
      const x = left + i * 6.5, there = i < many;
      fineBox(g, there ? "#d2a56b" : "#3d3158", x, y, 5, 5);
      if (there) fineBox(g, "#a87a45", x + 1, y + 1, 3, 3), fineBox(g, "#d2a56b", x + 2, y + 1, 1, 3);
    }
    // To the boat that's doing it.
    if (unloads && !unloads.sunk) fineBox(g, "#24152e", dock.x + 5, y + 7, 3, 1), fineBox(g, "#24152e", dock.x + 6, y + 8, 1, 1);
  }

  /** What's drawn once for each time of day, with the next one coming up over it. `t` is how far along the evening is, from 0 to 1, and 1 all night. */
  function overTime(t, dawn, paint) {
    for (const [name, much] of [["sunset", t < 1 ? 1 : 0], ["twilight", t < 1 ? ease(t, 0.18, 0.55) : 0], ["night", ease(t, 0.5, 0.92)], ["dawn", Math.max(dawn, morning(t))]]) {
      if (much <= 0) continue;
      g.globalAlpha = much;
      paint(name);
    }
    g.globalAlpha = 1;
  }
  /** On the ice there are no days in between, so an evening there starts with the light of the morning before it. */
  const morning = (t) => (icy && hadDawn && t < 1 ? 1 - ease(t, 0, 0.16) : 0);
  /** How much of the day's light there is, and what hour that is for it (daylight.js): the end of the day, or the very start of one. */
  const dayAt = (t, dawn) => (!daylight ? { much: 0 } : t < 1 ? { much: 1 - ease(t, 0.3, 0.88), hour: 3 + ease(t, 0, 0.7) } : { much: ease(dawn, 0, 1), hour: -1 });
  /** The colors of the waves then. */
  const lookAt = (t, dawn) => (dawn ? seaLook("night", "dawn", dawn) : morning(t) ? seaLook("sunset", "dawn", morning(t)) : t < 0.52 ? seaLook("sunset", "twilight", ease(t, 0.18, 0.55)) : seaLook("twilight", "night", ease(t, 0.5, 0.92)));

  // ===== The evening and the morning =====
  /** `up` is from 0, under the horizon, to 1. It's big and orange at first. Only what's over the horizon is drawn. */
  function drawMoon(place, up, white, much = 1) {
    const { horizon } = place, moon = moonAt(place), y = Math.round(horizon + MOON + 2 + (moon.y - horizon - MOON - 2) * up), tall = Math.min(MOON * 2 + 1, horizon - (y - MOON));
    if (tall > 0) for (const [picture, part] of [[scenery.moons[0], 1], [scenery.moons[1], white]]) {
      g.globalAlpha = part * much;
      if (part > 0) g.drawImage(picture, 0, 0, MOON * 2 + 1, tall, moon.x - MOON, y - MOON, MOON * 2 + 1, tall);
    }
    g.globalAlpha = 1;
  }
  /** `t` is how far along the evening is, from 0 to 1 and 1 all night: the sun goes down where the day left it, the sky turns dark blue, and the moon comes up. In the morning it goes back down. */
  function drawSky(game, t, clock) {
    const { place, dawn } = game;
    overTime(t, dawn, (name) => {
      g.drawImage(scenery.skies[name], 0, 0);
      if (name !== "night") return;
      drawStars(clock, g.globalAlpha);
      drawFalling(place);
    });
    if (frost) {
      const much = t < 1 ? ease(t, 0.94, 1) : 1 - dawn;
      drawNorthernLights(g, place, calm.matches ? 0 : clock, much);
    }
    if (t < 0.5) {
      const low = ease(t, 0, 0.5), { x, y } = pace.sun ?? sunsetAt(place);
      g.globalAlpha = 1 - morning(t);
      // The sun is where it is in the window, as by day, wherever the view has gone over to.
      drawSun(g, place, x + fine(cam ?? 0), y + low * 28, 0.5 + low * 0.5);
      g.globalAlpha = 1;
    }
    drawMoon(place, t < 1 ? ease(t, 0.42, 0.94) : 1 - ease(dawn, 0, 0.95), t < 1 ? ease(t, 0.6, 0.94) : 1, 1 - dawn * 0.5);
  }

  function drawStars(clock, much = 1) {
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
   * It covers the rocks, and everything else that's in it is drawn again on top. There's none where the light has parted it (veil.js).
   */
  function drawFog(p, game, isLit = false) {
    const { fog, clock, dawn, place } = game, t = calm.matches ? 0 : clock;
    if (!fog.length) return;
    // In strips two pixels high, with round ends that hardly move. It's light on top and dark underneath, and `from` and `to` say which part gets a color.
    const strips = (bank, wide, color, from = -1, to = 1, some = () => true) => {
      p.fillStyle = color;
      const { x, y, rx, ry, seed } = bank;
      for (let j = -Math.floor((ry * wide) / 2); j <= (ry * wide) / 2; j++) {
        const at = Math.round(y / 2 + j) * 2, half = rx * wide * Math.sqrt(Math.max(0, 1 - ((j * 2) / (ry * wide)) ** 2));
        if (at <= place.horizon || half < 3 || (j * 2) / ry < from || (j * 2) / ry > to || !some(j)) continue;
        const [left, right] = [0.62, 0.83].map((k, i) => half + Math.sin(j * k + seed * (i + 2)) * 3 + Math.sin(j * 1.9 + seed) + Math.sin(t * 0.5 + j * 0.5 + seed) * 1.2);
        const edge = Math.round(x - left), long = Math.round(left + right);
        whereFoggy(game, edge, at, long, (start, much) => p.fillRect(start, at, much, 2));
      }
    };
    const [thin, body, streak] = isLit ? ["#8fa9bd", "#b7c0c4", "#d9dacb"] : ["#46568c", "#5a6a9f", "#6b7bb0"], much = 1 - dawn;
    p.globalAlpha = 0.5 * much;
    for (const bank of fog) strips(bank, 1.14, thin, -1.2, 1.2);
    p.globalAlpha = much;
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
    drawPacks(p, game, isLit, ({ x, y }) => inFog(game, x, y, 1.14));
    for (const rock of game.rocks) if (near(rock)) drawOnRock(p, game, rock, isLit);
    things(p, game, isLit || dawn > 0.5, [...game.boats, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift, ...game.drift, ...game.under, ...game.boarding, ...cachalotOf(game), ...kaijuOf(game)].filter((o) => near(o.boat ?? o.grabbed ?? o)));
  }

  function railing(p, tower, lamp, isDay) {
    p.fillStyle = isDay ? "#4d3d66" : "#3a2c4e";
    p.fillRect(tower - 14, lamp + 10, 11, 1);
    p.fillStyle = isDay ? "#8a78a8" : "#6b5a86";
    p.fillRect(tower - 14, lamp + 6, 11, 1);
    for (const x of [-14, -10, -6]) p.fillRect(tower + x, lamp + 6, 1, 4);
  }
  /**
   * On the balcony by the lamp, behind its rail. He goes in through the door, past the windows and up through a hatch in the balcony's floor (the owner's
   * idea, 29 December 2026: he used to be up there all at once), and in the morning the same way back.
   */
  function drawUpThere(p, game, who, isDay) {
    // The keeper is out in the boat, so it's somebody else up there (rowing.js).
    if (game.row) {
      const picture = folk[game.row.who][0], { tower, lamp } = game.place;
      return p.drawImage(picture, tower - picture.width - 1, lamp + 10 - picture.height);
    }
    const { place: { tower, lamp, top }, keeper: { inside }, ending } = game;
    // How far out of the hatch he is, from 0 to 1. At the end of the night he goes to bed (bedtime.js), and when a run is lost he comes down after a moment.
    const down = calm.matches ? null : wayDown(game), out = calm.matches ? 1 : down ? ease(down.out ?? 0, 0, 1) : inside < CLIMB + RISE ? ease(inside, CLIMB, CLIMB + RISE) : 1 - ease(ending, 1, 1 + RISE);
    if (down?.up !== undefined) return passWindows(p, tower, lamp, top, down.up, boarded(game.broken).tower);
    if (down?.door !== undefined) return drawInDoor(p, doorOf(game.place, "lighthouse"), who, down.door);
    if (out < 1 && inside < STEPS_IN) return drawInDoor(p, doorOf(game.place, "lighthouse"), who, 1 - inside / STEPS_IN);
    if (out < 1 && inside < CLIMB) return passWindows(p, tower, lamp, top, (inside - STEPS_IN) / (CLIMB - STEPS_IN), boarded(game.broken).tower);
    if (!out) return;
    // One stair at a time. He looks out at the sea.
    const steps = Math.ceil((1 - out) * 6) * 3, picture = steps ? who.walking[(steps / 3) % 2] : wave > 0 && Math.floor(wave * 5) % 2 ? who.waving : who.still;
    p.save();
    p.beginPath();
    p.rect(0, 0, tower, lamp + 10);
    p.clip();
    if (steps) {
      // The hatch is open, against the lamp's room.
      p.fillStyle = "#24152e";
      p.fillRect(tower - 14, lamp + 9, 11, 1);
      p.fillStyle = "#8a5a35";
      p.fillRect(tower - 4, lamp + 3, 2, 7);
      p.fillStyle = "#b07a45";
      p.fillRect(tower - 4, lamp + 3, 1, 7);
    }
    p.translate(tower - 15 + picture.width, lamp - 5 + steps - liftOf(picture));
    p.scale(-1, 1);
    if (game.mode === "play" && (game.holds || game.thrown.length)) drawHucker(p, who, game.thrown.at(-1) ?? null, game.holds, game.clock);
    else p.drawImage(picture, 0, 0);
    p.restore();
    railing(p, tower, lamp, isDay);
  }
  /** Where what he throws would land, or will, and how far a pie blows up or what comes up for leftovers reaches. It's crossed out where it can't. */
  function drawLanding(game, what, at) {
    const pie = what === "pie", there = at.to ?? (pie ? eatersAt(game, at) : landing(game, at)), kaiju = there?.kaiju && tallOf(game), { x, y } = kaiju ? { x: there.x, y: there.y - kaiju * 0.5 } : there ?? at, reach = kaiju ? { x: SIZE.x * 0.62, y: kaiju * 0.6 } : pie ? { x: BOOM, y: BOOM / 1.3 } : reachOf(eaterOf(game));
    g.fillStyle = there ? "#ffd257" : "#ff6b5b";
    if (!there) for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) g.fillRect(Math.round(x) + i, Math.round(y) + i * side, 2, 2);
    else for (let i = 0; i < 40; i++) if (i % 4 < 2) g.fillRect(Math.round(x + Math.cos((i * Math.PI) / 20) * reach.x), Math.round(y + Math.sin((i * Math.PI) / 20) * reach.y), 2, 1);
  }
  /** His shadow goes by in the windows on the way up. */
  function passWindows(p, tower, lamp, top, up, shut) {
    const y = top - up * (top - lamp);
    p.fillStyle = "#4a2a20";
    for (const [i, at] of [32, 58].entries()) if (lamp + at - 10 < top - 12 && !shut[i]) for (let j = 0; j < 6; j++) {
      const row = lamp + at + j - Math.round(y);
      if (row >= 0 && row < 12) p.fillRect(tower - (row < 1 ? 1 : 2), lamp + at + j, row < 1 ? 2 : 4, 1);
    }
  }

  function drawKeeper(p, game, isDay = false) {
    const { place, keeper: { far, to, left, walked, inside, away } } = game, who = keeperOf(game);
    const bed = bedOf(game);
    if (isHome(game)) return;
    if (inside) return drawUpThere(p, game, who, isDay);
    if (bed?.part === "home") return drawInDoor(p, doorOf(place, "cottage"), who, 1 - bed.done);
    if (stepsOut > 0) return drawInDoor(p, doorOf(place, isAt(game) === "cottage" ? "cottage" : "lighthouse"), who, 1 - stepsOut / STEPS_IN);
    if (walked && Math.abs(to - far) > 6) {
      const end = onPath(place, to);
      p.fillStyle = "#ffd257";
      for (const [x, wide] of [[0, 5], [1, 3], [2, 1]]) p.fillRect(Math.round(end.x) - 2 + x, Math.round(end.y) - 7 + x, wide, 1);
    }
    const { x, y } = onPath(place, far), picture = walked ? who.walking[Math.floor(walked / 4) % 2] : away ? who.away : wave > 0 && Math.floor(wave * 5) % 2 ? who.waving : who.still;
    if (isDay) fineBox(p, DARK(0.24), x - 3, y, 11, 1);
    p.save();
    p.translate(fine(x), fine(y) - 15 - liftOf(picture));
    if (left) p.scale(-1, 1);
    p.drawImage(picture, -6, 0);
    p.restore();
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
      const x = fine(ship.x), y = fine(ship.y) + 6;
      for (const [dx, dy, w, h] of [[-1, 0, 3, 1], [0, 0, 1, 7], [-3, 4, 1, 2], [3, 4, 1, 2], [-2, 6, 5, 1]]) g.fillRect(x + dx, y + dy, w, h);
    }
    // One that's on the keeper's side says so before it comes up, so nobody steers away from it.
    if (game.tamed) for (const m of game.monsters) if (m.t < m.rise + m.stay) drawHeart(Math.round(m.x), Math.round(m.y) - (m.t > m.rise ? 16 : 8), Math.sin(clock * 5) > 0);
    for (const boat of [...boats, ...game.specials]) {
      const x = fine(boat.x), y = fine(boat.y - (isFarOut(place, boat.y) ? 17 : 23));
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
        const x = fine(boat.x) - 9, y = fine(boat.y) + 9;
        g.fillStyle = "#f3e6b8";
        g.fillRect(x, y, 18, 4);
        g.fillStyle = "#161236";
        g.fillRect(x + 1, y + 1, 16, 2);
        g.fillStyle = "#8fe0ff";
        g.fillRect(x + 1, y + 1, Math.round(boat.net * 16), 2);
      }
      if (boat.towed) {
        // Its rope hangs down in the middle.
        const to = { x: dock.x + 2, y: dock.y - 3 }, low = { x: (boat.x + dock.x) / 2, y: Math.max(boat.y, dock.y) + 4 }, many = Math.ceil(Math.hypot(to.x - boat.x, to.y - boat.y) * 1.3) + 4;
        g.fillStyle = "#d2a56b";
        for (let i = 0; i <= many; i++) {
          const u = i / many, v = 1 - u;
          g.fillRect(fine(v * v * boat.x + 2 * v * u * low.x + u * u * to.x), fine(v * v * (boat.y - 3) + 2 * v * u * low.y + u * u * to.y), 1, 1);
        }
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
      g.globalAlpha = (much + Math.sin(clock * 2.3) * 0.03) * lamps;
      for (let j = -r; j <= r; j++) {
        const half = Math.floor(Math.sqrt(r * r - j * j));
        g.fillRect(dock.x + 1 - half, dock.y - 4 + j, half * 2 + 1, 1);
      }
    }
    drawReach(game.place, dock, DOCK_LAMP, 0.5 * lamps);
  }
  /** How far the pie reaches that pirates are eating. The dots blink faster and faster, until it goes off. */
  function drawFuses({ place, pirates }) {
    for (const ship of pirates) if (ship.pie) {
      const isOn = calm.matches || Math.sin(20 / (ship.pie + 0.8)) > -0.2;
      g.fillStyle = ship.pie < 1.2 ? "#ff6b5b" : "#ffd257";
      if (isOn) drawReach(place, ship, BOOM, 0.9, 1, 2);
    }
  }
  /** A ring of dots as far as a lamp shines, or dynamite or guns reach. `much` of it is drawn, from the top on, and `tall` is how thick the dots are. */
  function drawReach(place, at, far, bright = 0.5, much = 1, tall = 1) {
    g.globalAlpha = bright;
    const dots = tall > 1 && far > 40 ? 80 : 40;
    for (let i = 0; i < dots * much; i++) {
      const a = (i / dots) * Math.PI * 2 - Math.PI / 2, x = fine(at.x + Math.cos(a) * far), y = fine(at.y + (Math.sin(a) * far) / 1.3);
      if (y > place.horizon + 2 && x < shore(place, Math.max(place.top, y)) - 4) g.fillRect(x, y, 1 + tall, tall);
    }
    g.globalAlpha = 1;
  }
  /** How close to press on one that was just sent out, and the way to the light from one that's being taken along. */
  function drawLed(game) {
    const { place, specials, clock } = game, [aim] = lights(game);
    for (const own of specials) {
      if (!isDragged(game, own) || own.sunk || own.takenBy || own.clear) continue;
      if (own.kind === "dynamite" && has(game, "blast")) {
        // Who would go up with it. It's faint until it's being led, or a few of them would be all there is to see.
        g.fillStyle = "#ff8a5b";
        drawReach(place, own, blastOf(game), own.led ? 0.85 : 0.35);
      }
      g.fillStyle = "#ffe27a";
      if (!own.placed) drawReach(place, own, GRIP + (calm.matches ? 0 : Math.round(Math.sin(clock * 5) * 1.5)));
      const dx = aim.x - own.x, dy = aim.y - own.y, far = Math.hypot(dx, dy);
      if (own.led) for (let d = 12 + ((calm.matches ? 0 : clock * 14) % 6); d < far; d += 6) g.fillRect(fine(own.x + (dx / far) * d), fine(own.y + (dy / far) * d), 2, 1);
    }
  }
  /** Its lamp, how far that shines while there's room at it, and the ropes of the boats that are there. */
  function drawLightship(game) {
    const { place, specials, clock } = game;
    const ship = specials.find((s) => s.kind === "lightship" && !s.sunk);
    if (!ship) return;
    g.fillStyle = "#ffe27a";
    const x = fine(ship.x), y = fine(ship.y) - 9;
    for (const [r, much] of [[8, 0.14], [5, 0.25]]) {
      g.globalAlpha = (much + Math.sin(clock * 2.3) * 0.03) * lamps;
      for (let j = -r; j <= r; j++) {
        const half = Math.floor(Math.sqrt(r * r - j * j));
        g.fillRect(x - half, y + j, half * 2 + 1, 1);
      }
    }
    if (hasRoom(game)) drawReach(place, ship, LIGHTSHIP, 0.5 * lamps);
    g.globalAlpha = lamps;
    g.fillStyle = "#d2a56b";
    for (const boat of game.boats) if (boat.tied && !boat.sunk) {
      const side = Math.sign(boat.tied), from = fine(ship.x + side * 6), to = fine(boat.x - side * 5);
      if ((to - from) * side > 0) g.fillRect(Math.min(from, to), fine(ship.y) - 1, Math.abs(to - from), 1);
    }
    g.globalAlpha = 1;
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

  /** The island, with what the wind moves there and what the run left behind. In the evening and the morning it's the day's, in as much light as there is. */
  function drawLand(game, { much, hour }) {
    const { place } = game;
    if (much < 1) {
      g.drawImage(scenery.land, 0, 0);
      drawOnWall(g, place, game, "night", painted);
      traces.draw(g, daylight?.isle ?? place, icy ? "icy" : "night", marksUntil(game, place));
      drawGrass(g, blades, "night", time, way, 0, place.W);
      const { broken } = game, shut = boarded(broken).cottage;
      if (!icy && !shut) drawLaundry(g, place, "night", time, way);
      if (!broken.length) drawFlag(g, place, "night", time, way);
      if (!shut) drawSmoke(g, place, "night", time, way);
      if (broken.includes("tank")) drips(g, place, "night", time);
      drawKeepsakes(g, place, game, "night", painted);
      // Somebody's home.
      const dark = icy ? 1 - game.dawn : 1 - much;
      drawWindows(g, game, shut);
      if (isHomeLit(game, shut)) for (const x of [7, 23]) shine(g, place.cottage + x, place.top - 12, 13, "#ff9d3d", (shut ? 0.14 : 0.32) * dark);
      drawSnores(g, game, calm.matches);
      shine(g, place.dock.x + 1, place.dock.y - 4, 9, "#ff9d3d", 0.4 * dark);
      lightKeepsakes(g, place, game, "night", dark, painted);
    }
    if (!much) return;
    daylight.tinted(g, hour, 0, (p) => daylight.drawIsland(p, game), much);
    // They were turned on at the end of the day, and nobody needs them in the morning.
    if (hour > 0) daylight.drawLights(g, game, Math.min(1, much * 3));
  }

  function drawLamp(game, { much }) {
    const { mode, place: { tower, lamp } } = game, pushes = isWarning(game), giant = isGiant(game);
    if (mode === "over") return;
    g.globalAlpha = 1 - much;
    g.fillStyle = glow > 0.4 ? pushes ? "#e6f6ff" : "#fffbe0" : "#c98f4a";
    g.fillRect(tower - 3, lamp - 3, 7, 8);
    if (isBroken(game, "lens")) {
      g.fillStyle = "#5f4a5e";
      for (const [x, y] of CRACK) g.fillRect(tower + x, lamp + y, 1, 1);
    }
    g.globalAlpha = 1;
    if (glow <= 0.1) return;
    shine(g, tower, lamp, giant ? 34 : 21, pushes ? "#6fbcff" : giant ? "#ffd98a" : "#ffb84d", 0.75 * glow);
  }

  /** `rules` is the game. What's on its way out of sight is only in what's drawn of it. */
  function draw(rules, hint = null) {
    /** How much of what only comes at night is still there in the morning. */
    const stays = (rules.mode === "ashore" && !rules.dawn) || rules.dusk > 0 ? 1 : ease(rocksUp, 0.45, 1);
    const goingDown = (m) => (stays === 1 ? m : m.t < m.rise ? { ...m, stays: (m.stays ?? 1) * stays } : { ...m, t: Math.max(m.t, m.rise + m.stay + SINKING * (1 - stays)) });
    const game = stays < 1 || leaving.all.length ? { ...rules, monsters: [...rules.monsters, ...leaving.all].map(goingDown) } : rules;
    const { place, dawn } = game, start = game.mode === "ashore" && !dawn, evening = start || game.dusk > 0, passed = start ? 0 : 1 - game.dusk / DUSK, clock = game.clock + (evening ? passed * DUSK : 0);
    const now = evening ? passed : 1, look = lookAt(now, dawn), day = dayAt(now, dawn);
    // Only an evening that comes after a day starts with the sun where that left it.
    if (!game.dusk) pace.sun = null;
    g.globalAlpha = 1;
    if (frost) frost.move(game, now, dawn);
    drawSky(game, now, clock);
    overTime(now, dawn, (name) => drawClouds(g, clouds[name], place, drift, -(cam ?? 0) * (1 / GOES_ALONG - 1)));
    overTime(now, dawn, (name) => g.drawImage(coasts[name], 0, 0));
    if (day.much) daylight.drawGulls(g, 0, dawn ? 1 : ease(now, 0, 0.35));
    overTime(now, dawn, (name) => g.drawImage(scenery.seas[name], 0, place.horizon));
    drawWaves(g, waves, look, time, 0, place.W);
    // Under the sun until it's gone, and then under the moon.
    if (evening) drawPath(g, place, look, (pace.sun ?? sunsetAt(place)).x + fine(cam ?? 0), time, 1 - ease(passed, 0.3, 0.6));
    drawPath(g, place, look, moonAt(place).x, time, ease(now, 0.62, 1) * (1 - ease(dawn, 0, 0.8)), MOON_PATH);
    drawSurf(g, place, look, time);
    if (evening && daylight) daylight.drawSails(g, 1 - ease(now, 0.1, 0.45));
    frost?.draw(g, false);
    if (evening) {
      drawRising(game, passed, clock);
      things(g, game, passed < 0.5, [...game.specials]);
    } else if (rocksUp < 1) {
      // Everything that belongs to the night goes down first, and then the rocks do.
      drawPacks(g, game, false);
      drawRising(game, rocksUp, clock, true);
      if (game.sirens && !isHidden(game, game.sirens.rock)) drawSirens(g, { ...game, sirens: { ...game.sirens, gone: Math.max(game.sirens.gone, (1 - rocksUp) * GO_UNDER) } }, true);
      mirrors(g, { ...game, rocks: [] }, true);
      // Whoever is in the water goes in their own time (comings.js).
      things(g, game, true, [...game.boats, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift, ...game.drift, ...game.under, ...game.boarding]);
    } else {
      drawPacks(g, game, false);
      mirrors(g, game, dawn > 0.5);
      things(g, game, dawn > 0.5);
    }
    if (dawn < 1 && !evening) drawFog(g, game);
    if (glow > 0.02) drawLight(game);
    if (game.glow?.path.length && !evening && !dawn) {
      const over = [...game.boats, ...game.drift, ...game.specials, ...game.pirates, ...game.monsters, ...game.adrift].map((o) => [o, 9, 15]), rocks = game.rocks.filter((rock) => !isHidden(game, rock)).map((o) => [o, 8, 9]);
      drawGlowing(g, game, (x, y) => [...over, ...rocks].some(([o, wide, tall]) => Math.abs(x - o.x) < wide && y > o.y - tall && y < o.y + 3), calm.matches);
    }
    for (const m of game.monsters) if (m.eats) drawScraps(g, m, clock);
    for (const m of game.monsters) drawBubbles(m, game.tamed, m.stays);
    if (game.kaiju && !evening && !game.foretold) {
      if (game.kaiju.blow) drawBubbles(game.kaiju.blow, false);
      drawWay(g, game);
      drawAim(g, game, (...more) => drawReach(place, ...more));
      for (const own of game.specials) if (own.kind === "battleship" && !own.sunk && !own.comes) drawGuns(g, game, own);
      drawShells(g, game);
    }
    if (!evening) drawFish(game);
    if (!evening && !dawn) drawNotes(game);

    // Behind the island, so that they never cover the lighthouse or anybody on it.
    if (!evening && !dawn) drawFlock(g, game);
    drawLand(game, day);
    drawLamp(game, day);
    lamps = (start ? 0 : ease(now, 0.75, 1)) * (1 - ease(dawn, 0, 0.7));
    if (lamps) drawDockLamp(game);
    if (!evening && !dawn) drawFuses(game);
    if (lamps) drawLightship(game);
    if (!evening && !dawn) drawLed(game);
    drawWayIn(game, clock);
    if (day.much < 1) drawKeeper(g, game);
    if (day.much) daylight.tinted(g, day.hour, 0, (p) => drawKeeper(p, game, true), day.much);
    if (game.mode === "play") {
      if (game.holds?.at) drawLanding(game, game.holds.what, game.holds.at);
      for (const one of game.thrown) drawLanding(game, one.what, one);
      for (const one of game.thrown) drawThrown(g, { x: place.tower - 18, y: place.lamp }, one);
    }
    if (frost && !calm.matches) drawSnow(g, place, clock);
    if (game.mode === "play" && !evening) drawMarks(game), drawUnloading(game);
    if (flash) {
      // A ball of fire that grows and thins out.
      const r = 6 + flash.t * flash.grows;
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
    if (hint) drawHint(game, hint);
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

  return {
    fit, move, draw, burst, look, cheer: (long = 2.4) => (wave = long),
    /** How far the window is to the right, in the game's pixels, and whether it has got there. */
    get cam() { return cam === null ? 0 : fine(cam); },
    get isStill() { return settled; },
  };
}
