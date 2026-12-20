import * as THREE from "three";
import { match } from "ts-pattern";
import { makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { type RulerPlan } from "./plan";
import { BEAM_Y, PEG_TOP, SIZE } from "./plan-sizes";
import { hitBox, label } from "./sprites";
import { constant } from "lodash-es";

/**
 * One fraction mark on the bamboo ruler: a carved notch, its label on one
 * of two rows, and the peg planted in it: a round red peg for a mark in
 * the set, a square blue peg for an upper bound (shape and colour both
 * tell). The flag of the least-upper-bound hunt is a gold cap with a ring.
 * The click target spans the mark from the beam to its label.
 */

export type Peg = "below" | "above";

export interface MarkLook {
  readonly x: number;
  readonly row: 0 | 1;
  /** Width of the click target (less than the gap to the neighbours). */
  readonly width: number;
  readonly peg: Peg | null;
  readonly hasFlag: boolean;
  /** Ring under the mark: hover, a good flash or a bad flash. */
  readonly ring: "hot" | "good" | "bad" | null;
}

const PEG_HEIGHT = PEG_TOP - BEAM_Y - 0.08;

interface ShownState {
  width: number;
  ring: string;
}

const setPositionY = ({
  position,
}:
  | THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
  | THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>) => (position.y = BEAM_Y + 0.08 + PEG_HEIGHT / 2);

export function makeMark(id: string, text: string, plan: RulerPlan, palette: GamePalette) {
  const { ink, paper, inkSoft, soga, nila, sage } = palette;
  const { rowY } = plan;
  const group = pickable(new THREE.Group(), { mark: id });
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.24), new THREE.MeshBasicMaterial({ color: ink }));
  notch.position.y = BEAM_Y + 0.08;
  const sign = label(text, { color: ink, background: paper, border: inkSoft, size: SIZE.mark });
  sign.scale.multiplyScalar(plan.textScale);
  const round = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, PEG_HEIGHT, 14),
      makeRisoMaterial({ color: soga, halftone: 0.3 })
    )
  );
  const square = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(0.17, PEG_HEIGHT, 0.17), makeRisoMaterial({ color: nila, halftone: 0.3 }))
  );
  const cap = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 4), makeRisoMaterial({ color: palette.gold, halftone: 0.2 }))
  );
  [round, square].forEach(setPositionY);
  cap.position.y = PEG_TOP - 0.03;
  const ring = makeMarker(ink, 0.32);
  ring.position.y = BEAM_Y + 0.11;
  const hit = hitBox(1, 1, 0.8);
  addAll(group, notch, sign, round, square, cap, ring, hit);
  const shown: ShownState = { width: 0, ring: "" };

  const set = (look: MarkLook) => {
    const { row, peg, hasFlag } = look;
    group.position.x = look.x;
    sign.position.y = rowY(row);
    round.visible = peg === "below";
    square.visible = peg === "above";
    cap.visible = hasFlag;
    if (look.width !== shown.width) {
      shown.width = look.width;
      const top = rowY(1) + (SIZE.mark * plan.textScale) / 2;
      hit.scale.set(look.width, top + 0.1, 1);
      hit.position.y = (top + 0.1) / 2;
    }
    ring.visible = look.ring !== null || hasFlag;
    const color = match(look)
      .when(constant(look.ring === "good"), constant(sage))
      .when(constant(look.ring === "bad"), constant(soga))
      .when(constant(hasFlag), constant(palette.gold))
      .otherwise(constant(ink));
    if (shown.ring !== color) {
      shown.ring = color;
      ring.material.uniforms?.uColor?.value.set(color);
    }
  };
  const setAlpha = (opacity: number) => {
    sign.material.opacity = opacity;
    group.visible = opacity > 0.02;
  };
  return { id, group, set, setAlpha };
}

export type MarkObject = ReturnType<typeof makeMark>;
