// A simulated keeper in the boat (src/rowing.js). A careful one goes around the rocks that the light has shown, and waits and waves before rowing into fog
// that it hasn't. The other one rows straight there.
import { placeFor } from "../src/place.js";
import { goal, startRow, stepRow, wave } from "../src/rowing.js";
import { newGame, onRocks, startNight } from "../src/sea.js";
import { setUp, usual } from "../src/trying.js";
import { isParted } from "../src/veil.js";
import { seeded } from "./player.js";

const NONE = Object.fromEntries(Object.keys(usual(1)).map((id) => [id, 0]));
/** How long the careful one waits for the light before rowing on anyway. */
const PATIENT = 7;

export function row({ size, who, seed, careful }) {
  const game = newGame(placeFor(...size), seeded(seed), { fights: false });
  setUp(game, { night: 6, dangers: { ...NONE, veils: 1 } });
  startNight(game);
  startRow(game, who);
  const known = new Set();
  let waited = 0;
  for (let t = 0; t < 120 && (game.row.stage === "out" || game.row.stage === "back"); t += 0.05) {
    const { mine } = game.row, end = goal(game), straight = Math.atan2((end.y - mine.y) * 1.3, end.x - mine.x);
    for (const rock of game.rocks) if (isParted(game, rock.x, rock.y - 3)) known.add(rock);
    let a = straight;
    if (careful) for (let i = 0; i < 24; i++) {
      a = straight + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 14;
      if (![5, 10, 15, 20].some((far) => { const x = mine.x + Math.cos(a) * far, y = mine.y + (Math.sin(a) * far) / 1.3; return [...known].some((rock) => onRocks({ rocks: [rock] }, x, y, 3)); })) break;
    }
    const next = { x: mine.x + Math.cos(a) * 12, y: mine.y + (Math.sin(a) * 12) / 1.3 };
    const blind = game.fog.some((veil) => veil.home && !isParted(game, next.x, next.y) && ((next.x - veil.x) / veil.rx) ** 2 + ((next.y - veil.y) / veil.ry) ** 2 < 1 && veil.rocks.some((rock) => !known.has(rock)));
    const waits = careful && blind && waited < PATIENT;
    if (waits) wave(game), (waited += 0.05);
    else if (!blind) waited = 0;
    Object.assign(game.row, { going: !waits, to: { x: mine.x + Math.cos(a) * 30, y: mine.y + (Math.sin(a) * 30) / 1.3 } });
    stepRow(game, 0.05);
  }
  return { stage: game.row.stage, seconds: game.clock, knocks: game.row.knocks };
}

/** How many of them get home, out of 1. */
export function rows({ size, who, careful, times = 60 }) {
  let home = 0;
  for (let seed = 1; seed <= times; seed++) home += row({ size, who, seed, careful }).stage === "home";
  return home / times;
}
