// What goes on moving when the day becomes the night and the other way around: the waves, the clouds and the wind. The two are drawn by different files
// (view.js and dayview.js), but it's one place, so neither starts these over.
import { calm } from "./settings.js";

/** `time` is for waves and everything that sways, `drift` how far the wind has taken the clouds, `way` how it blows on land (breeze.js), and `sun` where the day left it. */
export const pace = { time: 0, drift: 0, way: 1, sun: null };
/** `wind` is the night's, for the clouds, and `way` where the wind on land turns to. */
export function goBy(dt, wind = 0, way = 1) {
  if (!calm.matches) pace.time += dt, pace.drift += dt * (wind ? wind * 0.7 : 0.8);
  pace.way += (way - pace.way) * Math.min(1, dt * 1.2);
}
