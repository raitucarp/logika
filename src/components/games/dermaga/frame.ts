import type { TileCoord } from "../engine";
import { VIEW } from "./layout";
import { tallBox } from "./tall";

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** Portrait bands kept free: the title and HUD chips (two rows each there) on top, the two buttons below. */
const HUD_SHARE = 0.22;
const FOOT_SHARE = 0.11;
const MARGIN = 0.2;
/** The stage widens views below this aspect; the portrait layout starts here too. */
export const TALL_ASPECT = 1.1;
const WIDEN = 1.25;

/** World ground point shown at a screen offset (true isometric camera, y up). */
const groundAt = (sx: number, sy: number): TileCoord => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/**
 * Camera for a canvas of `aspect` (width / height): landscape keeps the
 * harbour's fixed framing; portrait fits the box of the playable harbour
 * between the bands. `half` is what `setView` takes (the stage multiplies it
 * by 1.25 / aspect on portrait canvases); `halfV` is the half-height shown.
 */
export function viewFor(aspect: number, depotCount: number) {
  if (aspect >= TALL_ASPECT) {
    const half = Math.max(VIEW.halfHeight, VIEW.halfWidth / aspect);
    return { center: VIEW.center, half, halfV: half };
  }
  const box = tallBox(depotCount);
  const width = box.sx1 - box.sx0 + 2 * MARGIN;
  const height = box.sy1 - box.sy0 + 2 * MARGIN;
  const halfV = Math.max(width / (2 * aspect), height / (2 * (1 - HUD_SHARE - FOOT_SHARE)));
  const cy = (box.sy0 + box.sy1) / 2 + halfV * (HUD_SHARE - FOOT_SHARE);
  return { center: groundAt((box.sx0 + box.sx1) / 2, cy), half: (halfV * aspect) / WIDEN, halfV };
}
