import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { MAT, SIZE } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * A kerawang-woven mat of the front row: flat with two woven stripes and a
 * diamond motif, or rolled up into a bundle (outside the codomain). Its name
 * stands in front; a chip above it lists who lands on it; a pulsing ring
 * marks it as selected target, witness or called mat.
 */

export function makeMat(id: string, name: string, color: string, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { mat: id });
  const flat = new THREE.Group();
  const base = makeBlock(MAT.w, 0.05, MAT.d, { color, halftone: 0.4 }, 0.05);
  const stripes = map([-0.24, 0.24], (z) => {
    const s = makeBlock(MAT.w - 0.12, 0.02, 0.07, { color: palette.ink, halftone: 0.2 }, 0.02);
    s.position.set(0, 0.06, z);
    return s;
  });
  const motif = makeBlock(0.2, 0.02, 0.2, { color: palette.gold, halftone: 0.2 }, 0.02);
  motif.rotation.y = Math.PI / 4;
  motif.position.y = 0.06;
  flat.add(base, ...stripes, motif);
  const roll = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, MAT.w, 14), makeRisoMaterial({ color, halftone: 0.45 })));
  roll.rotation.z = Math.PI / 2;
  roll.position.set(0, 0.13, -MAT.d / 2 + 0.13);
  roll.visible = false;
  const tagOpts = { color: palette.ink, background: palette.paper, border: color, size: SIZE.mat };
  const tag = label(name, tagOpts);
  const chipOpts = { color: palette.paper, background: palette.ink, border: palette.gold, size: SIZE.chip };
  const chip = label(" ", chipOpts);
  chip.visible = false;
  const ring = makeMarker(palette.gold, 0.62);
  ring.position.y = 0.09;
  ring.visible = false;
  group.add(flat, roll, tag, chip, ring, hitBox(MAT.w + 0.2, 0.7, MAT.d + 0.3));
  const shown = { chip: " " };

  return {
    id,
    group,
    tag,
    chip,
    setRolled: (rolled: boolean) => {
      flat.visible = !rolled;
      roll.visible = rolled;
    },
    setChip: (text: string) => {
      chip.visible = text !== "";
      if (text === "" || text === shown.chip) return;
      shown.chip = text;
      retext(chip, text, chipOpts);
    },
    /** Ring colour, or null to hide it. */
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
    },
  };
}

export type Mat = ReturnType<typeof makeMat>;
