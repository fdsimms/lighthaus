// Draws the game, thirty to sixty times a second. It only looks at the game, and never changes it.
import { boatPicture, keeper, monster, paper, rockPicture, waving } from "./pictures.js";
import { cottageAt, drawScenery } from "./scenery.js";
import { isUp, pool, REACH, SINKING } from "./sea.js";

const between = (a, b) => a + Math.random() * (b - a);
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const SPLASHES = {
  wreck: { count: 14, colors: ["#7a4630", "#c98a55", "#dfe8ff"], wide: 0, x: 16, up: [4, 24], long: [0.6, 1.3] },
  cheer: { count: 12, colors: ["#ffd257", "#fff7d0", "#ff8a3d"], wide: 0, x: 14, up: [8, 30], long: [0.6, 1.2] },
  splash: { count: 18, colors: ["#dff1ff", "#8fc4e8", "#ffffff"], wide: 10, x: 20, up: [10, 38], long: [0.5, 1] },
};

export function makeView(canvas) {
  const g = canvas.getContext("2d");
  let scenery, lit, glints = [], stars = [], bits = [], glow = 0, wave = 0;

  function fit(place) {
    const { W, H, size, horizon } = place;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * size}px`;
    canvas.style.height = `${H * size}px`;
    scenery = drawScenery(place);
    lit = paper(W, H);
    glints = Array.from({ length: Math.round((W * (H - horizon)) / 420) }, () => ({ x: between(0, W), y: horizon + 2 + Math.random() ** 1.3 * (H - horizon - 3), long: between(2, 7), at: between(0, 9), speed: between(0.5, 1.3) }));
    stars = Array.from({ length: Math.round((W * horizon) / 260) }, () => ({ x: Math.floor(between(0, W)), y: Math.floor(between(0, horizon * 0.8)), at: between(0, 9), big: Math.random() < 0.08 }));
  }

  function burst(kind, x, y) {
    const { count, colors, wide, x: side, up, long } = SPLASHES[kind];
    for (let i = 0; i < count; i++) bits.push({ x: x + between(-wide, wide), y, vx: between(-side, side), vy: -between(...up), color: pick(colors), left: between(...long) });
  }

  /** What moves without being part of the rules: the light coming on, what flies about, the keeper's arms. */
  function move(game, dt) {
    glow += ((game.lit ? 1 : 0) - glow) * Math.min(1, dt * 14);
    wave = Math.max(0, wave - dt);
    for (const bit of bits) {
      bit.left -= dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 60 * dt;
    }
    bits = bits.filter((bit) => bit.left > 0);
  }

  const farOut = (place, y) => y < place.horizon + (place.H - place.horizon) * 0.3;

  // ===== What's on the water =====
  function things(p, game, isLit, list = [...game.rocks, ...game.boats, ...game.pirates, ...game.monsters]) {
    for (const thing of list.sort((a, b) => a.y - b.y)) {
      if (thing.rise) drawMonster(p, game, thing, isLit);
      else if (thing.r) drawRock(p, game, thing, isLit);
      else drawBoat(p, game, thing, isLit);
    }
  }

  function drawRock(p, game, rock, isLit) {
    const picture = rockPicture(rock)[isLit ? "lit" : "dark"], foot = Math.round(rock.y + rock.r * 0.5);
    p.drawImage(picture, Math.round(rock.x - picture.width / 2), Math.round(rock.y - picture.height + rock.r * 0.5));
    const foam = rock.r * 2 + 4 + Math.round(Math.sin(game.clock * 1.6 + rock.x) * 1.5), x = Math.round(rock.x - foam / 2);
    p.fillStyle = isLit ? "#eaf6ff" : "#3f5c9c";
    p.fillRect(x, foot, foam, 1);
    if (isLit) p.fillRect(x + 3, foot + 2, foam - 7, 1);
  }

  function drawBoat(p, game, boat, isLit) {
    const picture = boatPicture(boat, farOut(game.place, boat.y))[isLit ? "lit" : "dark"], { width: w, height: h } = picture;
    const under = boat.sunk ? Math.min(h, Math.round(boat.sunk * 9)) : 0;
    const x = Math.round(boat.x - w / 2), y = Math.round(boat.y - h + 3) + Math.round(Math.sin(game.clock * 2 + boat.rocking) * 0.9) + under;
    if (h > under) {
      p.save();
      if (boat.left) {
        p.translate(x + w, 0);
        p.scale(-1, 1);
      } else p.translate(x, 0);
      p.drawImage(picture, 0, 0, w, h - under, 0, y, w, h - under);
      p.restore();
    }
    if (boat.sunk) return;
    p.fillStyle = isLit ? "#dff1ff" : "#4d6fb0";
    p.fillRect(x + 1, y + h, w - 2, 1);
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

  function drawBubbles(m) {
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
    if (part > 0.45) for (let i = 0; i < 26; i++) {
      if ((i + Math.floor(m.t * 5)) % 2 === 0) continue;
      const a = (i / 26) * Math.PI * 2;
      g.fillStyle = part > 0.8 ? "#ffffff" : "#86b4e6";
      g.fillRect(Math.round(m.x + Math.cos(a) * REACH.x), Math.round(m.y + Math.sin(a) * REACH.y), 2, 1);
    }
  }

  // ===== The light =====
  function drawLight(game) {
    const { aim, clock, place } = game, { tower, lamp, W, horizon } = place, { x: rx, y: ry } = pool(game);
    const far = Math.hypot(aim.x - tower, aim.y - lamp) || 1, px = -(aim.y - lamp) / far, py = (aim.x - tower) / far;
    g.fillStyle = "#ffe896";
    for (const wide of [1, 0.55]) {
      const r = wide / Math.sqrt((px / rx) ** 2 + (py / ry) ** 2);
      g.globalAlpha = glow * 0.15;
      g.beginPath();
      g.moveTo(tower + px * 3, lamp + py * 3);
      g.lineTo(aim.x + px * r, aim.y + py * r);
      g.lineTo(aim.x - px * r, aim.y - py * r);
      g.lineTo(tower - px * 3, lamp - py * 3);
      g.fill();
    }
    // The whole sea as it is in the light, of which only what's in the pool is shown.
    lit.drawImage(scenery.lit, 0, 0);
    lit.fillStyle = "#ffeeb0";
    for (const w of glints) if (Math.sin(clock * w.speed * 1.6 + w.at) > -0.2) lit.fillRect(Math.round(w.x), Math.round(w.y), w.long, 1);
    things(lit, game, true);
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
    things(g, game, true, [...game.rocks, ...game.boats, ...game.pirates, ...game.monsters.filter(isUp)].filter((o) => !o.sunk && ((o.x - aim.x) / rx) ** 2 + ((o.y - aim.y) / ry) ** 2 < 1));
    g.globalAlpha = 1;
  }

  function drawFog({ place, clock, wind, fog, dawn }) {
    const { W, H, horizon, low } = place;
    g.fillStyle = `rgba(120, 138, 190, ${fog * (1 - dawn) * 0.5})`;
    for (let i = 0; i < 7; i++) {
      const round = W + 160, y = horizon + 6 + (i * (low - horizon)) / 6.5;
      const x = (((clock * (3 + (i % 3)) * Math.sign(wind || 1) + i * 97) % round) + round) % round - 160;
      for (const [dx, dy, long] of [[0, 0, 150], [18, -3, 90], [-20, 3, 170], [30, 6, 100]]) g.fillRect(Math.round(x + dx), Math.round(y + dy), long, 3);
    }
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
    for (const boat of boats) {
      if (boat.warn && Math.floor(clock * 6) % 3) {
        const x = Math.round(boat.x), y = Math.round(boat.y - (farOut(place, boat.y) ? 17 : 23));
        g.fillStyle = "#2b1c33";
        g.fillRect(x - 2, y - 1, 5, 9);
        g.fillStyle = "#ff6b5b";
        g.fillRect(x - 1, y, 3, 4);
        g.fillRect(x - 1, y + 5, 3, 2);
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

  function drawLamp({ mode, place: { tower, lamp } }) {
    if (mode === "over") return;
    g.fillStyle = glow > 0.4 ? "#fffbe0" : "#c98f4a";
    g.fillRect(tower - 3, lamp - 3, 7, 8);
    if (glow <= 0.1) return;
    g.globalAlpha = glow * 0.3;
    g.fillStyle = "#ffe27a";
    for (const r of [9, 13]) for (let j = -r; j <= r; j++) {
      const half = Math.floor(Math.sqrt(r * r - j * j));
      g.fillRect(tower - half, lamp + j, half * 2 + 1, 1);
    }
    g.globalAlpha = 1;
  }

  function draw(game) {
    const { place, clock, dawn } = game;
    g.globalAlpha = 1;
    g.drawImage(scenery.night, 0, 0);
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
    if (dawn) {
      g.globalAlpha = dawn;
      g.drawImage(scenery.dawn, 0, 0);
      g.globalAlpha = 1;
    }
    g.fillStyle = dawn > 0.5 ? "#ffe6bd" : "#3558a0";
    for (const w of glints) if (Math.sin(clock * w.speed + w.at) > 0.2) g.fillRect(Math.round(w.x + Math.sin(clock * 0.3 + w.at) * 3), Math.round(w.y), w.long, 1);
    things(g, game, dawn > 0.5);
    if (game.fog && game.mode !== "title") drawFog(game);
    if (glow > 0.02) drawLight(game);
    for (const m of game.monsters) drawBubbles(m);

    g.drawImage(scenery.land, 0, 0);
    drawLamp(game);
    g.fillStyle = "#8d9ac8";
    for (let i = 0; i < 4; i++) {
      const t = (clock * 0.35 + i / 4) % 1;
      g.globalAlpha = 0.5 * (1 - t);
      g.fillRect(Math.round(cottageAt(place) + 23 + (game.wind * 4 + 3) * t), Math.round(place.top - 40 - t * 18), 2 + Math.round(t * 3), 2 + Math.round(t * 2));
    }
    g.globalAlpha = 1;
    g.drawImage(wave > 0 && Math.floor(wave * 5) % 2 ? waving : keeper, Math.round(place.dock.to - 10), place.dock.y - 15);
    if (game.mode === "play") drawMarks(game);
    for (const bit of bits) {
      g.fillStyle = bit.color;
      g.fillRect(Math.round(bit.x), Math.round(bit.y), 2, 2);
    }
  }

  return { fit, move, draw, burst, cheer: () => (wave = 2.4) };
}
