import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { makeBeamMaterial, makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, type TextFit } from "./fit";
import { liftFor, type Layout } from "./layout";
import { readingTop } from "./marks";
import { lineOf, sameCell, type Cell } from "./rules";
import { pairText, UNI } from "./notation";
import { dropSprite, textSprite } from "./sprites";
import type { Spec } from "./types";

/**
 * Pointer feedback on the bay: a ring under the hovered crossing, a pulsing
 * gold ring on the aimed one, a sign spelling the crossing ⟨x, y⟩ (first
 * coordinate first) and, with the sweep net, rings along the whole line.
 */

export interface CursorState {
  hover: Cell | null;
  aim: Cell | null;
  sweep: boolean;
}

export function createCursor(root: THREE.Group, spec: Spec, layout: Layout, palette: GamePalette, fit: TextFit) {
  const hoverRing = makeMarker(palette.ink, 0.36);
  const aimRing = makeMarker(palette.gold, 0.46);
  const lineRings = map(range(Math.max(layout.cols, layout.layers)), () => makeMarker(palette.gold, 0.3));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 16, 1, true), makeBeamMaterial(palette.gold));
  forEach([hoverRing, aimRing, beam, ...lineRings], (m) => {
    m.visible = false;
    root.add(m);
  });
  const sign = { sprite: null as THREE.Sprite | null, key: "" };

  const at = (m: THREE.Object3D, c: Cell, lift = 0.06) => m.position.copy(layout.cellPos(c)).setY(layout.cellPos(c).y + lift);

  const showSign = (c: Cell | null) => {
    const key = c ? c.join(",") : "";
    if (key === sign.key) return;
    if (sign.sprite) dropSprite(sign.sprite);
    sign.key = key;
    sign.sprite = c ? textSprite(pairText(UNI, spec, c), { color: palette.paper, background: palette.ink, size: 0.34 }) : null;
    if (sign.sprite && c) {
      sign.sprite.material.depthTest = false;
      sign.sprite.renderOrder = 9;
      fitText(sign.sprite, fit);
      // Always clear of a buoy reading on the same crossing, however large the text has grown.
      at(sign.sprite, c, Math.max(0.95, liftFor(readingTop(fit, layout) + 0.02 + sign.sprite.scale.y / 2)));
      root.add(sign.sprite);
    }
  };

  const sync = (s: CursorState) => {
    hoverRing.visible = !!s.hover && !sameCell(s.hover, s.aim);
    if (s.hover) at(hoverRing, s.hover, 0.07);
    aimRing.visible = !!s.aim;
    if (s.aim) at(aimRing, s.aim, 0.08);
    showSign(s.hover ?? s.aim);

    const focus = s.sweep ? (s.hover ?? s.aim) : null;
    const line = focus ? lineOf(spec, focus) : [];
    forEach(lineRings, (r, i) => {
      r.visible = i < line.length;
      if (line[i]) at(r, line[i], 0.09);
    });
    beam.visible = !!focus && layout.layers > 1;
    if (focus && layout.layers > 1) {
      const depth = layout.gap * (layout.layers - 1) + 0.6;
      beam.scale.y = depth;
      beam.position.set(focus[1], -depth / 2 + 0.3, focus[0]);
    }
  };

  return { sync };
}
