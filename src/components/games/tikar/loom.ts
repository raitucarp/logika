import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { BEAM, fromScreen, MATERIAL_Y, toScreen, type Layout, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { plateSpot, plateTilt } from "./plan";
import { fill, nameLines } from "./text";
import { textSprite } from "./sprites";
import { tightSprite } from "./tight";
import type { Labels, Specification } from "./types";
import { addAll } from "@/lib/three-add";
import type { Rectangle } from "./shapes-types";
import { FLOAT, WOOD } from "./loom-helpers";
export const ROW_INK = "#b83b2a";
export const COLUMN_INK = "#1f5c6e";

type Axis = "row" | "col";

export function buildLoom(
  specification: Specification,
  layout: Layout,
  labels: Labels,
  palette: GamePalette,
  text: TextSizes,
  plan: Plan
) {
  const { plate, rows, columns } = plan;
  const { paper } = palette;
  const { rowsSign, rowsNote, columnsSign, columnsNote } = labels;
  const { members, name } = specification;
  const { memberCount } = layout;
  const mid = (memberCount - 1) / 2;
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });

  const bed = makeBlock(memberCount + 0.9, 0.24, memberCount + 0.9, { color: "#a8744c", halftone: 0.4 }, 0.08);
  bed.position.set(mid, MATERIAL_Y - 0.36, mid);
  group.add(bed);

  const roller = (length: number, color: string) =>
    shadowed(
      new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, length, 14), makeRisoMaterial({ color, halftone: 0.35 }))
    );
  const rowBeam = roller(memberCount + 0.7, ROW_INK);
  rowBeam.rotation.x = Math.PI / 2;
  rowBeam.position.set(BEAM + 0.25, MATERIAL_Y, mid);
  const columnBeam = roller(memberCount + 0.7, COLUMN_INK);
  columnBeam.rotation.z = Math.PI / 2;
  columnBeam.position.set(mid, MATERIAL_Y, BEAM + 0.25);
  group.add(rowBeam, columnBeam);

  const postGeometry = new THREE.CylinderGeometry(0.07, 0.08, 0.5, 8);
  const placePost = ([x, z]: number[]) => {
    const post = shadowed(new THREE.Mesh(postGeometry, wood));
    post.position.set(x, MATERIAL_Y - 0.1, z);
    group.add(post);
  };
  forEach(
    [
      [BEAM + 0.25, -0.6],
      [BEAM + 0.25, memberCount - 0.4],
      [memberCount - 0.4, BEAM + 0.25],
    ],
    placePost
  );

  const threadMaterial = (color: string) => makeRisoMaterial({ color, halftone: 0.25 });
  const weftMaterial = threadMaterial("#c98a6a");
  const warpMaterial = threadMaterial("#6f8f99");
  const addWeftAndWarp = (index: number) => {
    const weft = new THREE.Mesh(new THREE.BoxGeometry(memberCount + 0.7, 0.03, 0.1), weftMaterial);
    weft.position.set(mid - 0.35, MATERIAL_Y - 0.06, index);
    const warp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, memberCount + 0.7), warpMaterial);
    warp.position.set(index, MATERIAL_Y - 0.07, mid - 0.35);
    group.add(weft, warp);
  };
  forEach(range(memberCount), addWeftAndWarp);

  const plateOptions = (ink: string) => ({ color: palette.ink, background: paper, border: ink, size: plate });
  const plates = (axis: Axis, ink: string) => {
    const createPlateSign = (member: string, index: number) => {
      const sprite = tightSprite(member, plateOptions(ink), plateTilt(axis));
      const at = toScreen(...plateSpot(axis, index, sprite.scale.x - (plate * 4) / 74));
      sprite.position.copy(fromScreen(at.screenX, at.screenY, FLOAT));
      return sprite;
    };
    return map(members, createPlateSign);
  };
  const rowSigns = plates("row", ROW_INK);
  const columnSigns = plates("col", COLUMN_INK);
  addAll(group, ...rowSigns, ...columnSigns);

  /** An axis name, one sign per line of the plan (the parts of the name when it is too long for the beam). */
  const names = (label: string, ink: string, note: string, spots: Plan["rows"]) => {
    const full = fill(label, { a: name });
    const lines = spots.length > 1 ? nameLines(full) : [full];
    const createNameSign = ({ rotation, centerX, centerY }: Rectangle, index: number) => {
      const sprite = pickable(
        textSprite(lines[index] ?? "", { color: paper, background: ink, border: palette.ink, size: text.name }),
        { note }
      );
      sprite.material.rotation = rotation ?? 0;
      sprite.position.copy(fromScreen(centerX, centerY, FLOAT));
      return sprite;
    };
    return map(spots, createNameSign);
  };
  const rowsName = names(rowsSign, ROW_INK, rowsNote, rows);
  const columnsName = names(columnsSign, COLUMN_INK, columnsNote, columns);
  addAll(group, ...rowsName, ...columnsName);

  const shuttle = shadowed(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 4, 10), makeRisoMaterial({ color: "#6b4630" }))
  );
  shuttle.rotation.z = Math.PI / 2;
  shuttle.position.set(BEAM + 0.25, MATERIAL_Y + 0.22, 0);
  group.add(shuttle);

  /** Enlarge the row and column plates of the crossing under the pointer (a little: neighbouring plates sit close). */
  const grow = 1.12;
  const highlight = (row: number | null, column: number | null) => {
    const enlargeRowSign = (sign: THREE.Sprite, index: number) =>
      sign.scale.copy(baseScaleOf(sign)).multiplyScalar(index === row ? grow : 1);
    forEach(rowSigns, enlargeRowSign);
    const enlargeColumnSign = (sign: THREE.Sprite, index: number) =>
      sign.scale.copy(baseScaleOf(sign)).multiplyScalar(index === column ? grow : 1);
    forEach(columnSigns, enlargeColumnSign);
  };

  const notes = [...rowsName, ...columnsName];
  return { group, highlight, shuttle, notes };
}

export type Loom = ReturnType<typeof buildLoom>;
