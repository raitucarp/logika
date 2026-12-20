import { clamp, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { ScribeRig, TileRig } from "./inverse-scribe-scene";

const HOP = 0.32;
const TRAVEL = 0.6;
const GLOW = { home: 0x2f8f5b, lost: 0xd9412f, picked: 0xe6be5c };

/** Smooth 0 → 1. */
const ease = (progress: number) => progress * progress * (3 - 2 * progress);

const whenPicked = () => ({ color: GLOW.picked, opacity: 0.85 });
const whenInLastRowAndHome = () => ({ color: GLOW.home, opacity: 0.6 });
const otherwiseGlow = () => ({ color: GLOW.home, opacity: 0 });

/**
 * One frame of the scribe's table: every tile of the middle and last rows hops down from the row above
 * in its turn; once a last-row tile has landed it glows green (home) or red and trembles (lost).
 * The picked place is ringed in gold on every row.
 */
export function stepScribe(rig: ScribeRig | null, elapsed: number, picked: number | null) {
  if (!rig) return;
  rig.lamp.intensity = 1.1 + Math.sin(elapsed * 9) * 0.08 + Math.sin(elapsed * 23) * 0.05;
  const hopTile = (tile: TileRig) => {
    const progress = clamp((elapsed - tile.start) / TRAVEL, 0, 1);
    const group = tile.group;
    group.visible = tile.row === 0 || elapsed >= tile.start;
    group.position.lerpVectors(tile.from, tile.to, ease(progress));
    group.position.y = tile.to.y + Math.sin(Math.PI * progress) * HOP;
    const hasLanded = progress >= 1;
    const whenInLastRowAndLost = () => ({ color: GLOW.lost, opacity: 0.55 + Math.sin(elapsed * 6) * 0.3 });
    const glow = match({
      isPicked: picked === tile.slot,
      isInLastRow: tile.row === 2 && hasLanded,
      isHome: tile.isHome,
    })
      .with({ isPicked: true }, whenPicked)
      .with({ isInLastRow: true, isHome: true }, whenInLastRowAndHome)
      .with({ isInLastRow: true, isHome: false }, whenInLastRowAndLost)
      .otherwise(otherwiseGlow);
    tile.glow.color.setHex(glow.color);
    tile.glow.opacity = glow.opacity;
    group.rotation.z = tile.row === 2 && hasLanded && !tile.isHome ? Math.sin(elapsed * 18) * 0.06 : 0;
  };
  forEach(rig.tiles, hopTile);
}
