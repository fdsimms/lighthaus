// Draws the killer whales (sea.js says what they do): a fin and its wake, a shadow under the ice, and the whole whale when it jumps.
import { fine } from "./fine.js";
import { isShut } from "./ice.js";
import { whaleJumps, whaleSwims } from "./pictures.js";
import { EATING } from "./sea.js";

const ease = (t, from, to) => { const u = Math.max(0, Math.min(1, (t - from) / (to - from))); return u * u * (3 - 2 * u); };

/** Two jumps while it eats, and one onto a boat. Answers how far along one is, from 0 to 1, or null. */
function jump({ fed, rests }) {
  for (const at of [0.1, 2.6]) if (fed > at && fed < at + 1.1) return (fed - at) / 1.1;
  return rests > 3.2 ? (4 - rests) / 0.8 : null;
}

export function drawWhale(p, game, whale, isLit) {
  const { clock, boats, dawn } = game, x = fine(whale.x), y = fine(whale.y), part = jump(whale), flip = whale.left ? -1 : 1;
  // It goes under after it has eaten, and when it gets light.
  const up = Math.min(ease(whale.age, 0, 1.2), 1 - ease(whale.fed, EATING - 1.2, EATING - 0.2), 1 - ease(dawn, 0, 0.5));
  if (up <= 0) return;
  p.save();
  p.translate(x, y);
  p.scale(flip, 1);
  if (part !== null) {
    // Up out of the water nose first, and back in.
    const picture = whaleJumps[part < 0.5 ? "up" : "down"][isLit ? "lit" : "dark"], high = Math.round(Math.sin(part * Math.PI) * 15), shows = Math.min(picture.height, high + 5);
    p.drawImage(picture, 0, 0, picture.width, shows, Math.round(-picture.width / 2 + (part - 0.5) * 14), 2 - shows - Math.max(0, high + 5 - picture.height), picture.width, shows);
    p.fillStyle = "#dff1ff";
    for (let i = 0; i < 10; i++) {
      const t = (part * 1.4 + (i % 5) * 0.13) % 1, side = i % 2 ? 1 : -1;
      p.fillRect(Math.round(side * (5 + t * 12)), Math.round(1 - Math.sin(t * Math.PI) * (4 + (i % 3) * 3)), 1, 1);
    }
    p.fillRect(-10, 2, 20, 1);
    p.fillRect(-6, 4, 13, 1);
    return void p.restore();
  }
  if (isShut(game, whale.x, whale.y)) {
    // Its shadow, under the ice.
    p.globalAlpha = 0.6 * up;
    p.fillStyle = isLit ? "#2c5b7e" : "#16254f";
    for (const [dx, dy, long] of [[-6, -3, 10], [-9, -2, 17], [-12, -1, 23], [-13, 0, 25], [-9, 1, 18], [-4, 2, 9], [-14, -2, 2], [-14, 1, 2]]) p.fillRect(dx, dy, long, 1);
    return void p.restore();
  }
  // Close to a boat, or in the light, a little more of it is out of the water.
  const near = whale.drawn || boats.some((b) => !b.sunk && !b.docked && Math.hypot(b.x - whale.x, b.y - whale.y) < 48);
  const picture = whaleSwims[isLit ? "lit" : "dark"], { width: w, height: h } = picture, bob = Math.sin(clock * 2.4 + whale.rocking);
  const shows = Math.max(1, Math.round((near ? h - 0.5 + bob * 0.5 : h - 1.6 + bob * 0.7) * up));
  p.drawImage(picture, 0, 0, w, shows, -Math.round(w / 2), 2 - shows, w, shows);
  // The wake says in the dark which way it's going.
  p.fillStyle = isLit ? "#eaf6ff" : "#a9c4ee";
  p.fillRect(-12, 2, 25, 1);
  for (let i = 0; i < 4; i++) {
    p.globalAlpha = up * (0.8 - i * 0.18);
    const back = -15 - i * 5 - Math.floor((clock * 9) % 3);
    p.fillRect(back, 3 + i, 4, 1);
    p.fillRect(back, 1 - i, 4, 1);
  }
  // It breathes out now and then.
  const breath = (clock * 0.22 + whale.rocking) % 1;
  if (breath < 0.16) {
    p.fillStyle = "#dfeaff";
    for (let i = 0; i < 6; i++) {
      const t = breath / 0.16;
      p.globalAlpha = up * (1 - t);
      p.fillRect(7 + Math.round((i % 3) - 1 + (i % 2 ? t * 3 : -t * 3)), -4 - Math.round(t * 9) - i, 1, 2);
    }
  }
  p.restore();
}
