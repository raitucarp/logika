import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { BEAM, fromScreen, MAT_Y, toScreen, type Layout, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { plateSpot, plateTilt } from "./plan";
import { fill, nameLines } from "./text";
import { textSprite } from "./sprites";
import { tightSprite } from "./tight";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The loom around the mat: a wooden bed, the weft beam on the left (rows,
 * first element, soga red) and the warp beam at the back (columns, second
 * element, indigo), each member of A written on its own plate, the threads
 * that cross under the mat, and the shuttle that glides to each dyed crossing.
 * The plates lie along their rows and columns beyond the beams and the names
 * along the beams beyond the plates (spots from the plan), so the loom needs
 * no room beside its corners.
 */

const WOOD = "#8a5a3c";
export const ROW_INK = "#b83b2a";
export const COL_INK = "#1f5c6e";

/** Height that keeps a sign in front of the loom and above the yard at its screen spot. */
const FLOAT = 1.6;

export function buildLoom(spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, text: TextSizes, plan: Plan) {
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

  const plateOpts = (ink: string) => ({ color: palette.ink, background: palette.paper, border: ink, size: plan.plate });
  const plates = (axis: "row" | "col", ink: string) =>
    map(spec.members, (m, i) => {
      const s = tightSprite(m, plateOpts(ink), plateTilt(axis));
      const at = toScreen(...plateSpot(axis, i, s.scale.x - (plan.plate * 4) / 74));
      s.position.copy(fromScreen(at.sx, at.sy, FLOAT));
      return s;
    });
  const rowSigns = plates("row", ROW_INK);
  const colSigns = plates("col", COL_INK);
  addAll(group, ...rowSigns, ...colSigns);

  /** An axis name, one sign per line of the plan (the parts of the name when it is too long for the beam). */
  const names = (label: string, ink: string, note: string, spots: Plan["rows"]) => {
    const full = fill(label, { a: spec.name });
    const lines = spots.length > 1 ? nameLines(full) : [full];
    return map(spots, (r, i) => {
      const s = pickable(textSprite(lines[i] ?? "", { color: palette.paper, background: ink, border: palette.ink, size: text.name }), { note });
      s.material.rotation = r.rot ?? 0;
      s.position.copy(fromScreen(r.cx, r.cy, FLOAT));
      return s;
    });
  };
  const rowsName = names(labels.rowsSign, ROW_INK, labels.rowsNote, plan.rows);
  const colsName = names(labels.colsSign, COL_INK, labels.colsNote, plan.cols);
  addAll(group, ...rowsName, ...colsName);

  const shuttle = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 4, 10), makeRisoMaterial({ color: "#6b4630" })));
  shuttle.rotation.z = Math.PI / 2;
  shuttle.position.set(BEAM + 0.25, MAT_Y + 0.22, 0);
  group.add(shuttle);

  /** Enlarge the row and column plates of the crossing under the pointer (a little: neighbouring plates sit close). */
  const grow = 1.12;
  const highlight = (row: number | null, col: number | null) => {
    forEach(rowSigns, (s, i) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(i === row ? grow : 1));
    forEach(colSigns, (s, j) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(j === col ? grow : 1));
  };

  const notes = [...rowsName, ...colsName];
  return { group, highlight, shuttle, notes };
}

export type Loom = ReturnType<typeof buildLoom>;
