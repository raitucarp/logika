import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { makeBeamMaterial, makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, type TextFit } from "./fit";
import { liftFor, type Layout } from "./layout";
import { readingTop } from "./mark-readings";
import { lineOf, sameCell, type Cell } from "./rules";
import { pairText, UNIFORM } from "./notation";
import { dropSprite, textSprite } from "./sprites";
import type { Specification } from "./types";

/**
 * Pointer feedback on the bay: a ring under the hovered crossing, a pulsing
 * gold ring on the aimed one, a sign spelling the crossing ⟨x, y⟩ (first
 * coordinate first) and, with the sweep net, rings along the whole line.
 */

export interface CursorState {
  readonly hover: Cell | null;
  readonly aim: Cell | null;
  readonly isSweep: boolean;
}

interface SignState {
  sprite: THREE.Sprite | null;
  key: string;
}

export function createCursor(
  root: THREE.Group,
  specification: Specification,
  layout: Layout,
  palette: GamePalette,
  fit: TextFit
) {
  const { ink, gold, paper } = palette;
  const { columns, layers, cellPosition, gap } = layout;
  const hoverRing = makeMarker(ink, 0.36);
  const aimRing = makeMarker(gold, 0.46);
  const createLineRing = () => makeMarker(gold, 0.3);
  const lineRings = map(range(Math.max(columns, layers)), createLineRing);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 16, 1, true), makeBeamMaterial(gold));
  const addHiddenMarker = (
    entry:
      THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial> | THREE.Mesh<THREE.CylinderGeometry, THREE.ShaderMaterial>
  ) => {
    entry.visible = false;
    root.add(entry);
  };
  forEach([hoverRing, aimRing, beam, ...lineRings], addHiddenMarker);
  const sign: SignState = { sprite: null, key: "" };

  const at = ({ position }: THREE.Object3D, cell: Cell, lift = 0.06) =>
    position.copy(cellPosition(cell)).setY(cellPosition(cell).y + lift);

  const showSign = (cell: Cell | null) => {
    const key = cell ? cell.join(",") : "";
    if (key === sign.key) return;
    if (sign.sprite) dropSprite(sign.sprite);
    sign.key = key;
    sign.sprite = cell
      ? textSprite(pairText(UNIFORM, specification, cell), { color: paper, background: ink, size: 0.34 })
      : null;
    if (sign.sprite && cell) {
      sign.sprite.material.depthTest = false;
      sign.sprite.renderOrder = 9;
      fitText(sign.sprite, fit);
      // Always clear of a buoy reading on the same crossing, however large the text has grown.
      at(sign.sprite, cell, Math.max(0.95, liftFor(readingTop(fit) + 0.02 + sign.sprite.scale.y / 2)));
      root.add(sign.sprite);
    }
  };

  const synchronize = (cursorState: CursorState) => {
    hoverRing.visible = !!cursorState.hover && !sameCell(cursorState.hover, cursorState.aim);
    if (cursorState.hover) at(hoverRing, cursorState.hover, 0.07);
    aimRing.visible = !!cursorState.aim;
    if (cursorState.aim) at(aimRing, cursorState.aim, 0.08);
    showSign(cursorState.hover ?? cursorState.aim);

    const focus = cursorState.isSweep ? (cursorState.hover ?? cursorState.aim) : null;
    const line = focus ? lineOf(specification, focus) : [];
    const placeLineRing = (lineRing: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>, index: number) => {
      lineRing.visible = index < line.length;
      if (line[index]) at(lineRing, line[index], 0.09);
    };
    forEach(lineRings, placeLineRing);
    beam.visible = !!focus && layers > 1;
    if (focus && layers > 1) {
      const depth = gap * (layers - 1) + 0.6;
      beam.scale.y = depth;
      beam.position.set(focus[1], -depth / 2 + 0.3, focus[0]);
    }
  };

  return { synchronize };
}
