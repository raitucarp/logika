import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { BEAM, MAT_Y, type Layout } from "./layout";
import { fill } from "./text";
import { textSprite } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * The loom around the mat: a wooden bed, the weft beam on the left (rows,
 * first element, soga red) and the warp beam at the back (columns, second
 * element, indigo), each member of A written on its own plate, the threads
 * that cross under the mat, and the shuttle that glides to each dyed crossing.
 */

const WOOD = "#8a5a3c";
export const ROW_INK = "#b83b2a";
export const COL_INK = "#1f5c6e";

export function buildLoom(spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, k: number) {
  const { n } = layout;
  const mid = (n - 1) / 2;
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });

  const bed = makeBlock(n + 0.9, 0.24, n + 0.9, { color: "#a8744c", halftone: 0.4 }, 0.08);
  bed.position.set(mid, MAT_Y - 0.36, mid);
  group.add(bed);

  const roller = (len: number, color: string) =>
    shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, len, 14), makeRisoMaterial({ color, halftone: 0.35 })));
  const rowBeam = roller(n + 0.7, ROW_INK);
  rowBeam.rotation.x = Math.PI / 2;
  rowBeam.position.set(BEAM + 0.25, MAT_Y, mid);
  const colBeam = roller(n + 0.7, COL_INK);
  colBeam.rotation.z = Math.PI / 2;
  colBeam.position.set(mid, MAT_Y, BEAM + 0.25);
  group.add(rowBeam, colBeam);

  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.5, 8);
  forEach(
    [
      [BEAM + 0.25, -0.6],
      [BEAM + 0.25, n - 0.4],
      [n - 0.4, BEAM + 0.25],
    ],
    ([x, z]) => {
      const post = shadowed(new THREE.Mesh(postGeo, wood));
      post.position.set(x, MAT_Y - 0.1, z);
      group.add(post);
    }
  );

  const threadMat = (color: string) => makeRisoMaterial({ color, halftone: 0.25 });
  const weftMat = threadMat("#c98a6a");
  const warpMat = threadMat("#6f8f99");
  forEach(range(n), (i) => {
    const weft = new THREE.Mesh(new THREE.BoxGeometry(n + 0.7, 0.03, 0.1), weftMat);
    weft.position.set(mid - 0.35, MAT_Y - 0.06, i);
    const warp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, n + 0.7), warpMat);
    warp.position.set(i, MAT_Y - 0.07, mid - 0.35);
    group.add(weft, warp);
  });

  const plate = (text: string, ink: string) => textSprite(text, { color: palette.ink, background: palette.paper, border: ink, size: 0.32 * k });
  const rowSigns = map(spec.members, (m, i) => {
    const s = plate(m, ROW_INK);
    s.position.set(BEAM - 0.05, 0.42, i);
    group.add(s);
    return s;
  });
  const colSigns = map(spec.members, (m, j) => {
    const s = plate(m, COL_INK);
    s.position.set(j, 0.42, BEAM - 0.05);
    group.add(s);
    return s;
  });

  const nameSign = (text: string, ink: string, note: string) => {
    const s = textSprite(text, { color: palette.paper, background: ink, border: palette.ink, size: 0.27 * k });
    return pickable(s, { note });
  };
  const rowsName = nameSign(fill(labels.rowsSign, { a: spec.name }), ROW_INK, labels.rowsNote);
  rowsName.position.set(BEAM - 0.2, 0.2, n + 0.55);
  const colsName = nameSign(fill(labels.colsSign, { a: spec.name }), COL_INK, labels.colsNote);
  colsName.position.set(n + 0.55, 0.2, BEAM - 0.2);
  group.add(rowsName, colsName);

  const shuttle = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 4, 10), makeRisoMaterial({ color: "#6b4630" })));
  shuttle.rotation.z = Math.PI / 2;
  shuttle.position.set(BEAM + 0.25, MAT_Y + 0.22, 0);
  group.add(shuttle);

  /** Enlarge the row and column plates of the crossing under the pointer. */
  const highlight = (row: number | null, col: number | null) => {
    forEach(rowSigns, (s, i) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(i === row ? 1.3 : 1));
    forEach(colSigns, (s, j) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(j === col ? 1.3 : 1));
  };

  return { group, highlight, shuttle, notes: [rowsName, colsName], sprites: [...rowSigns, ...colSigns, rowsName, colsName] };
}

export type Loom = ReturnType<typeof buildLoom>;
