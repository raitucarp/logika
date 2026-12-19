import type * as THREE from "three";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { MAT_Y, type Layout, type TextSizes } from "./layout";
import { cellKey } from "./rules";
import { dropSprite, textSprite } from "./sprites";
import { pairUni } from "./text";
import type { Cell, Spec } from "./types";

interface SignState {
  sprite: THREE.Sprite | null;
  key: string;
}

/**
 * Pointer feedback on the mat: a ring under the crossing in focus and a sign
 * spelling it as an ordered pair ⟨x, y⟩ (row first, then column).
 */
export function createCursor(root: THREE.Group, spec: Spec, layout: Layout, palette: GamePalette, text: TextSizes) {
  const { ink, paper } = palette;
  const { cellPos } = layout;
  const ring = makeMarker(ink, 0.42);
  ring.visible = false;
  root.add(ring);
  const sign: SignState = { sprite: null, key: "" };

  const sync = (cell: Cell | null) => {
    ring.visible = !!cell;
    if (cell) ring.position.copy(cellPos(cell)).setY(MAT_Y + 0.06);
    const key = cell ? cellKey(cell) : "";
    if (key === sign.key) return;
    if (sign.sprite) dropSprite(sign.sprite);
    sign.key = key;
    sign.sprite = cell ? textSprite(pairUni(spec, cell), { color: paper, background: ink, size: text.cursor }) : null;
    if (!sign.sprite || !cell) return;
    sign.sprite.material.depthTest = false;
    sign.sprite.renderOrder = 9;
    sign.sprite.position.copy(cellPos(cell)).setY(MAT_Y + 0.85);
    root.add(sign.sprite);
  };

  return { sync };
}
