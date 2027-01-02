// The glow that the light leaves on the water (glow.js): small lights in the sea, like plankton, along the line that it went.
import { fine } from "./fine.js";
import { FADES, LASTS } from "./glow.js";

const COLORS = ["#3aa7b0", "#6ff0d8", "#e2fff8"];
/** `covered` is what stands in front of it, and `still` is for somebody who asked for less that moves. */
export function drawGlowing(g, { glow, clock }, covered, still) {
  for (const { x, y, n, at } of glow.path) {
    const old = clock - at, much = Math.min(1, (LASTS - old) / FADES);
    for (let i = 0; i < 8; i++) {
      // The same ones in the same places the whole time, and they go out one after the other.
      const a = ((n * 7 + i * 13) * 0.618) % 1, b = ((n * 11 + i * 5) * 0.4142) % 1;
      if (a > much) continue;
      const wide = i < 3 ? 1 : 3.5, px = x + (a - 0.5) * 4, py = y + (b - 0.5) * 2 * wide;
      if (covered(px, py)) continue;
      const shines = still ? 0.8 : 0.65 + 0.35 * Math.sin(clock * 2.4 + n * 0.5 + i * 2);
      g.globalAlpha = Math.max(0, shines * (i < 3 ? 1 : 0.7) * Math.min(1, much + 0.3));
      g.fillStyle = COLORS[i === 0 ? 2 : i < 4 ? 1 : 0];
      g.fillRect(fine(px), fine(py), i < 4 ? 2 : 1, 1);
    }
  }
  g.globalAlpha = 1;
}
