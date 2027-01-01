// Draws a day on the island: the sun, the sea, and everything on land that moves or changes. What stands still is in dayland.js. It only looks at the
// game and at `s`, where the keeper is and what he's doing (daypage.js).
import { drawHammering, drawPlank, worksAt } from "./hammer.js";
import { box, clamp, DARK } from "./brush.js";
import { atCamp, canDo, grown, isOver, JOBS } from "./day.js";
import { balloon, cat, crab, finds as FINDS, fish, flower, folk, heart, sailor } from "./dayart.js";
import { BITES } from "./fishing.js";
import { HOURS } from "./dayland.js";
import { daylightFor } from "./daylight.js";
import { homeOf, signOf, spotOf } from "./dayplace.js";
import { fine, fineBox } from "./fine.js";
import { onPath } from "./island.js";
import { goBy, pace } from "./pace.js";
import { bigMonster, boatPicture, keeperOf, monster } from "./pictures.js";
import { STAYS } from "./sea.js";
import { drawBurrows, drawPuffins, THROWS } from "./puffinart.js";
import { cloudsOf, drawClouds, drawSun, sunsetAt } from "./sky.js";
import { traces } from "./traces.js";
import { drawSeats, lieDown } from "./villageart.js";
import { has } from "./upgrades.js";
import { drawPath, drawSurf, drawWaves, seaLook } from "./water.js";

const mixed = (a, b, t) => a + (b - a) * t;
const between = (a, b) => a + Math.random() * (b - a);
/** Where the sun is at each hour, as a part of the window's width and of the open sky's height. After that it's where the evening starts. On a tall
 *  window it's on the right, because the words are on the left when he's by the water. */
const SUN = { wide: [[0.6, 0.72], [0.54, 0.24], [0.45, 0.5]], tall: [[0.88, 0.5], [0.88, 0], [0.86, 0.4]] };
/** How fast last night's boats sail off in the morning, and how long after each other they leave. */
const OFF = 15, APART = 0.7;

export function makeDayView(canvas, calm) {
  const g = canvas.getContext("2d");
  let place, light, board = {}, cam = 0, clock = 0, hearts = [], sparks = [], there = {}, off = [], hidden = [];

  function fit(night, ...looks) {
    there = {};
    return look(night, ...looks);
  }
  /** After something was repaired (ruin.js), with everybody still where they were. */
  function look(night, paint, broken, pattern) {
    g.canvas.style.left = "0px";
    light = daylightFor(night, paint, broken, pattern);
    return (place = light.isle);
  }
  /** From the left, where the night's window is, with everything where the night left it. Its boats sail off now, but for the ones that stay out there. */
  function open(game, from = 0) {
    cam = from;
    // The night's picture is moved over on the page (view.js). The day moves what's in it.
    g.canvas.style.left = "0px";
    there = {};
    hearts = [];
    sparks = [];
    off = calm.matches ? [] : [...game.boats, ...game.pirates, ...game.specials.filter((s) => !STAYS.includes(s.kind))].filter((b) => !b.sunk && !b.gone && b.x > -10).sort((a, b) => a.x - b.x).map((boat, i) => ({ boat, x: boat.x, t: -0.4 - i * APART }));
  }

  /** Where the window looks, never with the lighthouse behind the board: at the keeper, at all of the sand while he's on the beach, and back to the left for the night. */
  function goal(s) {
    if (s.leaving) return 0;
    return clamp((s.scene?.id === "beach" ? place.sand + 40 : feet(s).x) - place.seen * 0.5, Math.max(place.shift, place.tower + 14 - (board.left ?? Infinity)), place.world - place.seen);
  }
  /** The people who live here (people.js) are around the fire until one of them has been asked to help, and then each goes to what they like to do. */
  function moveFolk(game, dt) {
    const camp = atCamp(game), gathered = canDo(game, "camp");
    for (const [i, who] of game.people.entries()) {
      const to = homeOf(place, who, camp, gathered), one = (there[who] ??= { x: to, walked: 0, left: false, wait: 0.4 + i * 0.35 }), by = to - one.x;
      if (Math.abs(by) < 0.5) Object.assign(one, { walked: 0, wait: 0.2 + i * 0.35, left: gathered ? to > place.camp + 1 : who === "balloonist" ? false : one.left });
      else if (calm.matches) one.x = to;
      else if ((one.wait -= dt) < 0) Object.assign(one, { x: one.x + Math.sign(by) * Math.min(Math.abs(by), 34 * dt), walked: one.walked + 34 * dt, left: by < 0 });
    }
  }
  const feet = (s) => { const { x, y } = onPath(place, s.far); return { x, y: y + 1 + s.dip }; };
  /** Where he's drawn. The window follows him, so it's his place in the window that has to be smooth: when the two were rounded each for itself, he shook while he walked. */
  const stands = (s) => { const { x, y } = feet(s); return { x: fine(x - cam) + fine(cam), y: fine(y) }; };

  function move(dt, s, game) {
    clock += dt;
    goBy(dt);
    moveFolk(game, dt);
    traces.move(game, dt, false);
    for (const one of off) if ((one.t += dt) > 0 || s.leaving) one.x -= (s.leaving ? OFF * 6 : OFF * Math.min(1, one.t / 1.5)) * dt;
    off = off.filter((one) => one.x > -30);
    const to = goal(s);
    cam = calm.matches ? to : cam + (to - cam) * Math.min(1, dt * 3.4);
    if (Math.abs(to - cam) < 0.1) cam = to;
    for (const one of [...hearts, ...sparks]) one.t += dt;
    hearts = hearts.filter((h) => h.t < 2);
    sparks = sparks.filter((spark) => spark.t < 0.5);
  }

  // ===== Small things =====
  /** A picture with its feet at x, y. */
  function put(p, picture, x, y, turned = false) {
    const w = picture.width, left = fine(x - w / 2), top = fine(y - picture.height);
    if (!turned) return p.drawImage(picture, left, top);
    p.save();
    p.translate(left + w, top);
    p.scale(-1, 1);
    p.drawImage(picture, 0, 0);
    p.restore();
  }
  /** One that's partly under water: `up` is how much of it can be seen. */
  function inWater(p, picture, x, y, up) {
    const seen = Math.round(picture.height * clamp(up, 0, 1));
    if (!seen) return;
    p.save();
    p.beginPath();
    p.rect(x - 40, y - picture.height - 2, 80, picture.height + 2);
    p.clip();
    put(p, picture, x, y + picture.height - seen);
    p.restore();
    box(p, "#eafaf6", x - picture.width / 2 - 2, y - 1, picture.width + 4, 1);
  }
  function line(p, color, x1, y1, x2, y2) {
    const many = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1));
    for (let i = 0; i <= many; i++) box(p, color, x1 + ((x2 - x1) * i) / many, y1 + ((y2 - y1) * i) / many, 1, 1);
  }
  function arrow(x, y) {
    for (let i = 0; i < 5; i++) box(g, "#2b1c33", x - 5 + i, y + i, 11 - i * 2, 3);
    for (let i = 0; i < 4; i++) box(g, "#ffd257", x - 4 + i, y + 1 + i, 9 - i * 2, 1);
  }

  // ===== The sky and the sea =====
  /** Paints what there is for this hour, with the next one coming up over it. `hour` is from -1, when the night has just ended, to 3 (HOURS, dayland.js). */
  function across(hour, paint) {
    const at = clamp(hour + 1, 0, HOURS.length - 1), i = Math.floor(at), part = at - i;
    g.globalAlpha = 1;
    paint(HOURS[i], i);
    if (part < 0.01) return;
    g.globalAlpha = part;
    paint(HOURS[i + 1], i + 1);
    g.globalAlpha = 1;
  }
  /** The sun is the clock: how high it stands says how much of the day is left, and nothing moves it but what he does. It comes up out of the sea. */
  function sunAt(hour) {
    const { seen: W, horizon, wide, words } = place, last = sunsetAt(place), high = Math.min((board.under ?? 0) + 12, horizon - 3);
    const at = [...SUN[wide ? "wide" : "tall"].map(([x, y]) => [Math.max(x * W, wide ? words + 16 : 0), mixed(high, Math.max(high, last.y), y)]), [last.x, Math.max(last.y, wide ? 0 : high)]];
    at.unshift([at[0][0], horizon + 24]);
    const i = clamp(Math.floor(hour + 1), 0, at.length - 2), t = clamp(hour + 1 - i, 0, 1);
    return { x: Math.round(mixed(at[i][0], at[i + 1][0], t)), y: Math.round(mixed(at[i][1], at[i + 1][1], t)) };
  }
  function drawSky(hour) {
    const { horizon } = place, sun = (pace.sun = sunAt(hour));
    across(hour, (_, i) => g.drawImage(light.art.skies[i], 0, 0));
    drawSun(g, place, sun.x, sun.y, hour < 0 ? -hour : clamp(hour - 2, 0, 1) * 0.5);
    across(hour, (name) => drawClouds(g, cloudsOf(name), place, pace.drift, cam));
    across(hour, (name) => g.drawImage(light.coastAt(name), -fine(cam), 0));
    light.drawGulls(g, cam, clamp(-hour, 0, 1));
    return sun.y < horizon + 12 ? sun.x : null;
  }
  function drawSea(hour, sun, game) {
    const x = -fine(cam), at = clamp(hour + 1, 0, HOURS.length - 1), i = Math.floor(at), look = seaLook(HOURS[i], HOURS[i + 1] ?? HOURS[i], at - i), t = pace.time;
    across(hour, (_, i) => g.drawImage(light.art.seas[i], x, 0));
    g.save();
    g.translate(x, 0);
    drawWaves(g, light.waves, look, t, -x, place.W - x);
    g.translate(-x, 0);
    if (sun !== null) drawPath(g, place, look, sun, t, clamp(hour * 1.6 + 1, 0, 1));
    g.translate(x, 0);
    drawSurf(g, place, look, t);
    light.drawSails(g, clamp(hour + 1, 0, 1));
    const ships = [...off, ...outThere(game).map((boat) => ({ boat, x: boat.x, t: 0 }))].sort((a, b) => a.boat.y - b.boat.y);
    for (const { boat, x, t } of ships) light.drawMoored(g, boat, x, t > 0 || boat.left);
    g.restore();
  }
  /** Those of his own that stay on the water, where he left them. */
  const outThere = (game) => game.specials.filter((s) => STAYS.includes(s.kind) && !s.sunk && !s.takenBy);

  // ===== On land =====
  /** Everything there that moves or changes. It gets the color of the hour, as the land does. */
  function drawLand(p, game, s) {
    const { top, camp, shed, beach, sandEnd, low, finds } = place, { scene } = s, { day } = game, t = pace.time;
    light.drawIsland(p, game, cam);
    drawGarden(p, game, s, t);
    // By the shed, what's been built. The boats stand there until night.
    const boats = Object.keys(game.has).filter((id) => ["dynamite", "rescue", "decoy", "lightship"].includes(id) && !outThere(game).some((s) => s.kind === id)).slice(-2);
    boats.forEach((kind, i) => {
      const x = shed + 30 + i * 20;
      for (const side of [-5, 4]) box(p, "#8a5a3c", x + side, top - 4, 2, 3);
      put(p, boatPicture({ kind }, "near").lit, x, top - 3);
    });
    if (has(game, "horn")) box(p, "#8a78a8", shed - 27, top - 9, 2, 8), box(p, "#d64f48", shed - 31, top - 13, 8, 5), box(p, "#f0705a", shed - 34, top - 15, 3, 9);
    // The fire.
    for (let i = 0; i < 3; i++) box(p, ["#ffd257", "#ff8a3d", "#e0604f"][i], camp + i, top - 4 - ((t * 7 + i * 2) % 3), 1, 2);
    if (game.puffins) drawBurrows(p, place), drawPuffins(p, place, { scene: scene?.id === "puffins" ? scene : null, fed: !!day?.done.puffins, from: { x: feet(s).x - 6, y: feet(s).y - 10 } }, t);
    if (game.village) drawSeats(p, place, game);
    // What washed up.
    if (day && !day.done.beach) day.beach.forEach((what, i) => {
      if (s.taken.includes(i)) return;
      box(p, "#c9a36c", finds[i].x - 5, finds[i].y, 10, 1);
      if (folk[what]) return lieDown(p, what, finds[i]);
      put(p, FINDS[what], finds[i].x, finds[i].y);
    });
    put(p, crab, sandEnd - 22 + Math.sin(t * 0.7) * 9, Math.min(low - 4, beach + 30));
    // Everybody's shadow, away from the sea like all the others.
    for (const who of game.people) if (there[who] && !hidden.includes(who)) fineBox(p, DARK(0.24), there[who].x - 3, top, 11, 1);
    if (!scene) { const { x, y } = stands(s); fineBox(p, DARK(0.24), x - 3, y - 1, 11, 1); }
  }
  /** Everybody on it, in front of all that. The keeper is in front of the others. */
  function drawPeople(p, game, s) {
    const { top, camp, tree } = place, t = pace.time;
    put(p, cat[Math.sin(t * 0.4) > -0.2 ? 1 : 0], tree - 14, top - 1);
    if (game.day?.guest) put(p, sailor.sitting, camp + 11, top - 3);
    drawFolk(p, game, t);
    drawKeeper(p, game, s);
  }

  function drawFolk(p, game, t) {
    const { top } = place;
    if (game.people.includes("balloonist")) {
      // It's only half full, and it leans whichever way the wind goes.
      const x = place.balloon + (calm.matches ? 0 : Math.sin(t * 0.8) * 1.2);
      line(p, "#8a5a3c", place.balloon - 11, top - 1, x - 5, top - 6);
      line(p, "#8a5a3c", place.balloon + 11, top - 1, x + 5, top - 6);
      put(p, balloon, x, top - 2 + (calm.matches ? 0 : Math.sin(t * 1.1) * 0.7));
    }
    for (const who of game.people) {
      const one = there[who];
      if (!one || hidden.includes(who)) continue;
      // They breathe, each in their own time.
      const steps = one.walked ? Math.floor(one.walked / 6) % 2 : 0;
      put(p, folk[who][steps], one.x, top + 1, one.left);
      if (one.walked || !game.day?.done.camp) continue;
      if (who === "carpenter" && !one.left) {
        const down = (Math.floor(t * 4) % 2) * 3;
        drawPlank(p, box, one.x + 6, top + 1);
        box(p, "#d2a56b", one.x + 5, top - 8 + down, 4, 1);
        box(p, "#9fb0c8", one.x + 8, top - 10 + down, 2, 3);
      }
      if (who === "cook") box(p, "#d2a56b", one.x - 7, top - 12 + Math.round(Math.sin(t * 3)), 1, 6);
      if (who === "singer") for (let i = 0; i < 2; i++) {
        const up = (t * 0.3 + i / 2) % 1;
        p.globalAlpha = Math.min(1, (1 - up) * 2);
        box(p, "#8a3f7a", one.x + 5 + Math.sin(up * 7 + i) * 2 + up * 4, top - 13 - up * 13, 2, 2);
        box(p, "#8a3f7a", one.x + 6 + Math.sin(up * 7 + i) * 2 + up * 4, top - 17 - up * 13, 1, 5);
        p.globalAlpha = 1;
      }
    }
  }
  /** Who is at that place on the island, or null. */
  const whoIsAt = (game, x, y) => game.people.find((who) => there[who] && !hidden.includes(who) && Math.abs(there[who].x - x) < 7 && y > place.top - 20 && y < place.top + 5) ?? null;

  /** Six sunflowers. Each open one is worth one of the supplies, and there are more of them every day that nobody picks any. */
  function drawGarden(p, game, { scene, picked }, t) {
    const { top, garden } = place, open = game.day?.done.garden ? 0 : grown(game), gone = game.day?.done.garden ? 6 : scene?.id === "garden" ? picked : 0;
    for (let i = 0; i < 6; i++) {
      const x = garden - 22 + i * 9, blooms = i < open, cut = i < gone && (blooms || !open), tall = cut ? 5 : blooms ? 15 + ((i * 7) % 4) : 9 + (i % 3), lean = cut ? 0 : Math.round(Math.sin(t * 1.3 + i) * 0.8);
      for (let j = 0; j < tall; j++) box(p, j % 2 ? "#4c9455" : "#5da554", x + (j > tall * 0.6 ? lean : 0), top - 2 - j, 1, 1);
      put(p, flower[1], x - 2, top - 5);
      if (cut) continue;
      if (blooms) put(p, flower[1], x + 3, top - 8), put(p, flower[0], x + lean, top - tall + 2);
      else box(p, "#6ab85c", x + lean - 1, top - tall - 3, 3, 3), box(p, "#ffd257", x + lean, top - tall - 4, 1, 1);
    }
    // The fence is in front of them.
    for (let i = -29; i <= 29; i += 5.8) box(p, "#fff3e0", garden + i, top - 7, 2, 7), box(p, "#d9c7b4", garden + i + 1, top - 6, 1, 6);
    box(p, "#f0e0cc", garden - 30, top - 5, 61, 1);
  }

  function drawKeeper(p, game, s) {
    const who = keeperOf(game), { scene } = s, { tower, lamp, top, camp } = place, { x, y } = stands(s);
    if ((scene?.id === "lighthouse" || scene?.up) && scene.t > 0.5) {
      // Up at the lamp, with a cloth in his hand.
      if (scene.t < 0.9) return;
      p.save();
      p.beginPath();
      p.rect(tower - 12, lamp - 12, 26, 19);
      p.clip();
      put(p, who.still, tower + 5 + Math.round(Math.sin(clock * 9)), lamp + 14, true);
      p.restore();
      return box(p, "#8a78a8", tower - 14, lamp + 6, 29, 1);
    }
    if (scene?.id === "camp") {
      // On his crate.
      p.save();
      p.beginPath();
      p.rect(camp - 14, top - 30, 14, 27);
      p.clip();
      put(p, who.still, camp - 6, top - 3);
      p.restore();
      return box(p, "#34507e", camp - 7, top - 6, 5, 2), box(p, "#2b1c33", camp - 3, top - 4, 2, 2);
    }
    if (scene?.id === "dock") return drawFishing(p, who, s);
    if (scene?.id === "puffins") {
      // The bucket's in his other hand.
      for (let i = THROWS.filter((at) => scene.t < at).length; i > 0; i--) box(p, "#dff0fa", x + 5 + i, y - 8 - (i % 2), 1, 2);
      put(p, THROWS.some((at) => scene.t > at && scene.t < at + 0.28) ? who.threw : who.still, x, y, true);
      box(p, "#24152e", x + 4, y - 7, 8, 7);
      box(p, "#5d7fb8", x + 5, y - 6, 6, 5);
      box(p, "#8fb0dc", x + 5, y - 6, 2, 5);
      return;
    }
    const work = scene && !s.walked && worksAt(place, scene);
    if (scene?.id === "shed") drawPlank(p, box, place.shed + 1, top + 1);
    if (work) return drawHammering(p, who, put, work, scene.t, { x, y });
    put(p, s.walked ? who.walking[Math.floor(s.walked / 7) % 2] : s.away && !scene ? who.away : who.still, x, y, s.left);
  }

  function drawFishing(p, who, s) {
    const { dock } = place, { state, since, caught, big } = s.scene, { x, y } = feet(s), to = { x: dock.x - 20, y: dock.y + 7 };
    put(p, who.still, x, y, true);
    const tip = { x: x - 15, y: y - (["land", "feed"].includes(state) && since < 0.5 ? 24 : state === "bite" ? 13 : 17) };
    line(p, "#8a5a3c", x - 4, y - 7, tip.x, tip.y);
    // The bucket, with the fish in it.
    box(p, "#5d7fb8", x + 6, y - 5, 7, 5);
    box(p, "#8fb0dc", x + 6, y - 5, 2, 5);
    for (let i = 0; i < caught; i++) box(p, "#8fc4e8", x + 7 + i * 2, y - 7 - (i % 2), 1, 3);
    if (state === "feed") {
      const m = { x: dock.x - 20, y: dock.y + 9 }, up = clamp((since - 0.5) / 0.6, 0, 1) - clamp((since - 4.3) / 0.6, 0, 1);
      if (since < 0.6) for (let i = 0; i < 4; i++) box(p, "#eafaf6", m.x - 6 + i * 4, m.y - 2 - ((clock * 12 + i * 3) % 5), 2, 2);
      inWater(p, (big ? bigMonster : monster).lit, m.x, m.y + (since > 1.4 && since < 2.8 ? Math.round(Math.sin(clock * 14)) : 0), up);
      for (const at of BITES) {
        const f = (since - at + 0.45) / 0.45;
        if (f > 0 && f < 1) put(p, fish, mixed(x + 6, m.x, f), mixed(y - 6, m.y - 6, f) - Math.sin(f * Math.PI) * 14, true);
      }
      return;
    }
    if (state === "land") {
      const f = clamp(since / 0.6, 0, 1);
      return f < 1 && put(p, fish, mixed(to.x, x + 9, f), mixed(to.y, y - 6, f) - Math.sin(f * Math.PI) * 16);
    }
    const out = state === "cast" ? clamp(since / 0.6, 0, 1) : 1, float = { x: mixed(tip.x, to.x, out), y: mixed(tip.y, to.y, out) + (state === "bite" ? 2 : Math.sin(clock * 2.4) * 0.7) };
    line(p, "rgba(255,255,255,.75)", tip.x, tip.y, float.x, float.y - 2);
    if (state === "bite") box(p, "#eafaf6", float.x - 4, float.y, 8, 1), box(p, "#eafaf6", float.x - 2, float.y - 1, 1, 1), box(p, "#eafaf6", float.x + 2, float.y - 2, 1, 1);
    else box(p, "#e0604f", float.x - 1, float.y - 3, 3, 2), box(p, "#ffffff", float.x - 1, float.y - 1, 3, 1);
  }

  // ===== Over everything, in its own colors =====
  function drawOver(game, s) {
    const { dock, finds } = place, { scene } = s, still = calm.matches;
    if (s.points && !s.leaving) arrow(s.points.x, s.points.y + (still ? 0 : Math.round(Math.sin(clock * 3.2))));
    if (!scene && !s.leaving && !game.forecasts.length && !game.village) {
      // An arrow over everything there's still time for, and then over the way in.
      const bob = still ? 0 : Math.round(Math.sin(clock * 3.2)), over = isOver(game);
      for (const id of JOBS) if (over ? id === "lighthouse" || (id === "camp" && canDo(game, id)) : canDo(game, id) && !(s.stopped && Math.abs(spotOf(place, id) - s.far) < 9)) {
        const [x, y] = signOf(place, id);
        // It isn't drawn on his hat.
        if (Math.abs(feet(s).x - x) < 9 && Math.abs(feet(s).y - y) < 24) continue;
        arrow(x, y + bob);
      }
    }
    if (scene?.id === "dock" && scene.state === "bite") {
      const x = dock.x - 20, y = dock.y - 6;
      box(g, "#2b1c33", x - 2, y - 11, 5, 12);
      box(g, "#ffd257", x - 1, y - 10, 3, 6);
      box(g, "#ffd257", x - 1, y - 3, 3, 3);
    }
    if (scene?.id === "beach" && s.room) for (const i of game.day.beach.keys()) if (!s.taken.includes(i)) {
      const { x, y } = finds[i], up = still ? 0 : Math.round(Math.sin(clock * 4 + i));
      box(g, "#ffffff", x + 4, y - 9 + up, 1, 3);
      box(g, "#ffffff", x + 3, y - 8 + up, 3, 1);
    }
    for (const h of hearts) if (h.t > 0) {
      g.globalAlpha = clamp(2 - h.t, 0, 1);
      put(g, heart, h.x + Math.sin(h.t * 4) * 2, h.y - h.t * 9);
      g.globalAlpha = 1;
    }
    for (const { x, y, t } of sparks) {
      const long = t < 0.2 ? 1 : 2;
      box(g, "#ffffff", x - long, y, long * 2 + 1, 1);
      box(g, "#ffffff", x, y - long, 1, long * 2 + 1);
    }
  }

  function draw(game, s) {
    hidden = s.hides ?? [];
    const x = -fine(cam);
    drawSea(s.hour, drawSky(s.hour), game);
    light.tinted(g, s.hour, cam, (p) => drawLand(p, game, s));
    g.save();
    g.translate(x, 0);
    light.drawLights(g, game, clamp((s.hour - 2.4) * 1.7, 0, 1));
    g.restore();
    light.tinted(g, s.hour, cam, (p) => drawPeople(p, game, s));
    g.save();
    g.translate(x, 0);
    drawOver(game, s);
    g.restore();
  }

  return {
    fit, look, open, move, draw, feet, whoIsAt,
    /** How far from the left of the window he is, once it has stopped moving. */
    across: (s) => feet(s).x - goal(s),
    folkAt: (who) => there[who]?.x,
    /** Where a tap on the window is on the island. */
    /** With `s` it's where that will be once the window has caught up with him. */
    at: (x, y, s) => ({ x: x / place.size + fine(s ? goal(s) : cam), y: y / place.size }),
    /** Whether the night can start: the window is where the night has it, and none of last night's boats is still on its way. */
    isReady: () => cam === 0 && !off.length,
    /** Where the board is on the page: how far down it reaches when it goes all the way across, or else where it starts on the right. */
    boardAt: ({ under = 0, left = Infinity }) => (board = { under: under / place.size, left: left / place.size }),
    heart: (x, y, late = 0) => hearts.push({ x, y, t: -late }),
    spark: (x, y) => sparks.push({ x: x + between(-6, 6), y: y + between(-4, 4), t: 0 }),
  };
}
