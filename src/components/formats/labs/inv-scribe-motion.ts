import { clamp, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { ScribeRig } from "./inv-scribe-scene";

const HOP = 0.32;
const TRAVEL = 0.6;
const GLOW = { home: 0x2f8f5b, lost: 0xd9412f, picked: 0xe6be5c };

/** Smooth 0 → 1. */
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * One frame of the scribe's table: every tile of the middle and last rows hops down from the row above
 * in its turn; once a last-row tile has landed it glows green (home) or red and trembles (lost).
 * The picked place is ringed in gold on every row.
 */
export function stepScribe(rig: ScribeRig | null, elapsed: number, picked: number | null) {
  if (!rig) return;
  rig.lamp.intensity = 1.1 + Math.sin(elapsed * 9) * 0.08 + Math.sin(elapsed * 23) * 0.05;
  forEach(rig.tiles, (tile) => {
    const t = clamp((elapsed - tile.start) / TRAVEL, 0, 1);
    const g = tile.group;
    g.visible = tile.row === 0 || elapsed >= tile.start;
    g.position.lerpVectors(tile.from, tile.to, ease(t));
    g.position.y = tile.to.y + Math.sin(Math.PI * t) * HOP;
    const hasLanded = t >= 1;
    const glow = match({ isPicked: picked === tile.slot, isInLastRow: tile.row === 2 && hasLanded, isHome: tile.isHome })
      .with({ isPicked: true }, () => ({ color: GLOW.picked, opacity: 0.85 }))
      .with({ isInLastRow: true, isHome: true }, () => ({ color: GLOW.home, opacity: 0.6 }))
      .with({ isInLastRow: true, isHome: false }, () => ({ color: GLOW.lost, opacity: 0.55 + Math.sin(elapsed * 6) * 0.3 }))
      .otherwise(() => ({ color: GLOW.home, opacity: 0 }));
    tile.glow.color.setHex(glow.color);
    tile.glow.opacity = glow.opacity;
    g.rotation.z = tile.row === 2 && hasLanded && !tile.isHome ? Math.sin(elapsed * 18) * 0.06 : 0;
  });
}
