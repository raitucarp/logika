import * as THREE from "three";
import { makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { BEAM_Y, PEG_TOP, SIZE, type RulerPlan } from "./plan";
import { hitBox, label } from "./sprites";

/**
 * One fraction mark on the bamboo ruler: a carved notch, its label on one
 * of two rows, and the peg planted in it: a round red peg for a mark in
 * the set, a square blue peg for an upper bound (shape and colour both
 * tell). The flag of the least-upper-bound hunt is a gold cap with a ring.
 * The click target spans the mark from the beam to its label.
 */

export type Peg = "below" | "above";

export interface MarkLook {
  x: number;
  row: 0 | 1;
  /** Width of the click target (less than the gap to the neighbours). */
  width: number;
  peg: Peg | null;
  flag: boolean;
  /** Ring under the mark: hover, a good flash or a bad flash. */
  ring: "hot" | "good" | "bad" | null;
}

const PEG_H = PEG_TOP - BEAM_Y - 0.08;

export function makeMark(id: string, text: string, plan: RulerPlan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { mark: id });
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.24), new THREE.MeshBasicMaterial({ color: palette.ink }));
  notch.position.y = BEAM_Y + 0.08;
  const sign = label(text, { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: SIZE.mark });
  sign.scale.multiplyScalar(plan.k);
  const round = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, PEG_H, 14), makeRisoMaterial({ color: palette.soga, halftone: 0.3 })));
  const square = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.17, PEG_H, 0.17), makeRisoMaterial({ color: palette.nila, halftone: 0.3 })));
  const cap = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 4), makeRisoMaterial({ color: palette.gold, halftone: 0.2 })));
  [round, square].forEach((p) => (p.position.y = BEAM_Y + 0.08 + PEG_H / 2));
  cap.position.y = PEG_TOP - 0.03;
  const ring = makeMarker(palette.ink, 0.32);
  ring.position.y = BEAM_Y + 0.11;
  const hit = hitBox(1, 1, 0.8);
  addAll(group, notch, sign, round, square, cap, ring, hit);
  const shown = { width: 0, ring: "" as string };

  const set = (look: MarkLook) => {
    group.position.x = look.x;
    sign.position.y = plan.rowY(look.row);
    round.visible = look.peg === "below";
    square.visible = look.peg === "above";
    cap.visible = look.flag;
    if (look.width !== shown.width) {
      shown.width = look.width;
      const top = plan.rowY(1) + (SIZE.mark * plan.k) / 2;
      hit.scale.set(look.width, top + 0.1, 1);
      hit.position.y = (top + 0.1) / 2;
    }
    ring.visible = look.ring !== null || look.flag;
    const color = look.ring === "good" ? palette.sage : look.ring === "bad" ? palette.soga : look.flag ? palette.gold : palette.ink;
    if (shown.ring !== color) {
      shown.ring = color;
      (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
    }
  };
  const setAlpha = (a: number) => {
    sign.material.opacity = a;
    group.visible = a > 0.02;
  };
  return { id, group, set, setAlpha };
}

export type MarkObj = ReturnType<typeof makeMark>;
