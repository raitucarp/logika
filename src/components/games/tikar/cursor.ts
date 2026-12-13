import type * as THREE from "three";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { MAT_Y, type Layout, type TextSizes } from "./layout";
import { cellKey } from "./rules";
import { dropSprite, textSprite } from "./sprites";
import { pairUni } from "./text";
import type { Cell, Spec } from "./types";

/**
 * Pointer feedback on the mat: a ring under the crossing in focus and a sign
 * spelling it as an ordered pair ⟨x, y⟩ (row first, then column).
 */
export function createCursor(root: THREE.Group, spec: Spec, layout: Layout, palette: GamePalette, text: TextSizes) {
  const ring = makeMarker(palette.ink, 0.42);
  ring.visible = false;
  root.add(ring);
  const sign = { sprite: null as THREE.Sprite | null, key: "" };

  const sync = (c: Cell | null) => {
    ring.visible = !!c;
    if (c) ring.position.copy(layout.cellPos(c)).setY(MAT_Y + 0.06);
    const key = c ? cellKey(c) : "";
    if (key === sign.key) return;
    if (sign.sprite) dropSprite(sign.sprite);
    sign.key = key;
    sign.sprite = c ? textSprite(pairUni(spec, c), { color: palette.paper, background: palette.ink, size: text.cursor }) : null;
    if (!sign.sprite || !c) return;
    sign.sprite.material.depthTest = false;
    sign.sprite.renderOrder = 9;
    sign.sprite.position.copy(layout.cellPos(c)).setY(MAT_Y + 0.85);
    root.add(sign.sprite);
  };

  return { sync };
}
