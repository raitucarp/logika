import * as THREE from "three";
import { fromPairs, map } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { PlacedFrame } from "./plan";
import { hitBox, label } from "./sprites";
import type { Labels, Specification, MemberSpecification } from "./types";
import { gridLines } from "./cloth-helpers";

/**
 * One gawangan: two bamboo posts, a bar, and the mori cloth hanging from it
 * as one strip per column (so a column can be cut away), pencilled with the
 * grid; row labels in their dye colours, column labels, the clue chips, the
 * captions and the sign. Only the main gawangan answers the pointer.
 */

export const MORI = "#f3ead7";
const BAMBOO = "#b89a5a";

export interface Strip {
  readonly group: THREE.Group;
  readonly cloth: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
}

export function buildCloth(
  placed: PlacedFrame,
  specification: Specification,
  labels: Labels,
  palette: GamePalette,
  isInteractive: boolean
) {
  const { inkSoft, ink, paper, gold } = palette;
  const { captionDomain, captionCodomain, chipHead, signDefault } = labels;
  const { look, at } = placed;
  const { cloth, cellWidth, cellHeight } = look;
  const rows = cloth.rows.length;
  const group = new THREE.Group();
  group.position.set(at.x, at.y, at.z);
  const bambooMaterial = makeRisoMaterial({ color: BAMBOO, halftone: 0.35 });
  const postGeometry = new THREE.CylinderGeometry(0.08, 0.1, at.y + look.barY + 0.15, 8);
  const createMesh = (x: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, bambooMaterial));
    mesh.position.set(x, (look.barY + 0.15 - at.y) / 2, -0.12);
    return mesh;
  };
  const posts = map(look.postX, createMesh);
  const bar = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, look.postX[1] - look.postX[0] + 0.3, 8), bambooMaterial)
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set((look.postX[0] + look.postX[1]) / 2, look.barY, -0.05);
  group.add(...posts, bar);

  const stripGeometry = new THREE.BoxGeometry(cellWidth, look.barY + 0.18, 0.03);
  const createStrip = (column: string, index: number) => {
    const otherGroup = new THREE.Group();
    otherGroup.position.x = index * cellWidth;
    const material = makeRisoMaterial({ color: MORI, halftone: 0.18 });
    const mesh = shadowed(new THREE.Mesh(stripGeometry, material), false, true);
    mesh.position.set(cellWidth / 2, (look.barY + 0.18) / 2 - 0.18, 0);
    otherGroup.add(mesh, gridLines(rows, cellWidth, cellHeight, inkSoft));
    const createHit = (row: string, index: number) => {
      const hit = pickable(hitBox(cellWidth * 0.98, cellHeight * 0.98, 0.3), { kind: "cell", column, row });
      hit.position.set(cellWidth / 2, (index + 0.5) * cellHeight, 0.1);
      return hit;
    };
    const cells = isInteractive ? map(cloth.rows, createHit) : [];
    if (cells.length) otherGroup.add(...cells);
    group.add(otherGroup);
    return [column, { group: otherGroup, cloth: mesh, material }];
  };
  const strips: Record<string, Strip> = fromPairs(map(cloth.columns, createStrip));

  const { size } = look;
  const columnOptions = { color: ink, background: paper, border: inkSoft, size: size.label };
  const createColumnLabel = (column: string, index: number) => {
    const sprite = label(column, columnOptions);
    sprite.position.set((index + 0.5) * cellWidth, look.columnLabelY, 0.2);
    group.add(isInteractive ? pickable(sprite, { kind: "col", column }) : sprite);
    return [column, sprite];
  };
  const columnLabels = fromPairs(map(cloth.columns, createColumnLabel));
  const createRowLabel = (row: string, index: number) => {
    const isRowElement = ({ id }: MemberSpecification) => id === row;
    const color = specification.codomain.find(isRowElement)?.color ?? inkSoft;
    const sprite = label(row, { color: paper, background: color, border: ink, size: size.label });
    sprite.userData.color = color;
    sprite.position.set(look.rowLabelX, (index + 0.5) * cellHeight, 0.2);
    group.add(isInteractive ? pickable(sprite, { kind: "row", row }) : sprite);
    return [row, sprite];
  };
  const rowLabels = fromPairs(map(cloth.rows, createRowLabel));
  const hasRowCount = (row: string) => row in (look.counts ?? {});
  const createChip = (row: string) => {
    const sprite = pickable(
      label(String(look.counts?.[row] ?? 0), { color: ink, background: paper, size: size.chip }),
      { kind: "chip", row }
    );
    sprite.position.set(look.chipX, (cloth.rows.indexOf(row) + 0.5) * cellHeight, 0.2);
    group.add(sprite);
    return [row, sprite];
  };
  const chips = fromPairs(map(look.counts ? cloth.rows.filter(hasRowCount) : [], createChip));
  const caption = (text: string, x: number, y: number) => {
    const sprite = label(text, { color: ink, background: paper, size: size.caption });
    sprite.position.set(x, y, 0.2);
    group.add(sprite);
  };
  if (look.hasCaptions) caption(captionDomain, (cloth.columns.length * cellWidth) / 2, look.captionY);
  if (look.hasCaptions) caption(captionCodomain, look.codomainX, look.codomainY);
  if (look.counts) caption(chipHead, look.chipX, look.chipHeadY);
  const sign = label(cloth.sign ?? signDefault, { color: paper, background: ink, border: gold, size: size.sign });
  sign.position.set((cloth.columns.length * cellWidth) / 2, look.signY, 0.1);
  group.add(sign);

  return { group, look, strips, columnLabels, rowLabels, chips };
}

export type ClothBuild = ReturnType<typeof buildCloth>;
