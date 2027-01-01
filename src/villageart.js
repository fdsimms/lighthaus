// What only an island with a village has (village.js): a seat at the fire for everybody who lives there or ever did, and whoever was washed up. dayview.js draws it with the rest.
import { box } from "./brush.js";
import { finds, folk } from "./dayart.js";
import { fine } from "./fine.js";
import { everybody, SIGNS } from "./village.js";

/** How far from the fire each seat is, in the order that they came. */
const SEATS = [20, -17, 30, -27, 40];
/** A piece of a log each. What washed up of somebody who's missing lies on theirs. */
export function drawSeats(p, { camp, top }, game) {
  for (const [i, { who, here }] of everybody(game).entries()) {
    const x = camp + SEATS[i], sign = !here && game.village.left.includes(who) ? finds[SIGNS[who]] : null;
    box(p, "#8a5a3c", x - 4, top - 4, 8, 4);
    box(p, "#d2a56b", x - 4, top - 5, 8, 2);
    box(p, "#a87a45", x - 2, top - 5, 3, 1);
    if (sign) p.drawImage(sign, fine(x - sign.width / 2), top - 5 - sign.height);
  }
}
/** Flat on the sand, by the water. */
export function lieDown(p, who, { x, y }) {
  const [picture] = folk[who];
  p.save();
  p.translate(fine(x), fine(y) + 1);
  p.rotate(-Math.PI / 2);
  p.drawImage(picture, 0, -Math.round(picture.height / 2));
  p.restore();
}
