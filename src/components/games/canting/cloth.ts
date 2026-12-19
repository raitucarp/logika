import * as THREE from "three";
import { flatMap, fromPairs, map, range } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { PlacedFrame } from "./plan";
import { hitBox, label } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * One gawangan: two bamboo posts, a bar, and the mori cloth hanging from it
 * as one strip per column (so a column can be cut away), pencilled with the
 * grid; row labels in their dye colours, column labels, the clue chips, the
 * captions and the sign. Only the main gawangan answers the pointer.
 */

export const MORI = "#f3ead7";
const BAMBOO = "#b89a5a";

/** Pencil lines of one column strip: its two edges and every row line. */
function gridLines(rows: number, cw: number, ch: number, color: string) {
  const ys = map(range(rows + 1), (r) => r * ch);
  const pts = [...flatMap(ys, (y) => [0, y, 0.03, cw, y, 0.03]), 0, 0, 0.03, 0, rows * ch, 0.03, cw, 0, 0.03, cw, rows * ch, 0.03];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
  lines.userData.noFrame = true;
  return lines;
}

export interface Strip {
  readonly group: THREE.Group;
  readonly cloth: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
}

export function buildCloth(placed: PlacedFrame, spec: Spec, labels: Labels, palette: GamePalette, isInteractive: boolean) {
  const { inkSoft, ink, paper, gold } = palette;
  const { captionDomain, captionCodomain, chipHead, signDefault } = labels;
  const { look, at } = placed;
  const { cloth, cw, ch } = look;
  const rows = cloth.rows.length;
  const group = new THREE.Group();
  group.position.set(at.x, at.y, at.z);
  const bambooMat = makeRisoMaterial({ color: BAMBOO, halftone: 0.35 });
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, at.y + look.barY + 0.15, 8);
  const posts = map(look.postX, (x) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, bambooMat));
    mesh.position.set(x, (look.barY + 0.15 - at.y) / 2, -0.12);
    return mesh;
  });
  const bar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, look.postX[1] - look.postX[0] + 0.3, 8), bambooMat));
  bar.rotation.z = Math.PI / 2;
  bar.position.set((look.postX[0] + look.postX[1]) / 2, look.barY, -0.05);
  group.add(...posts, bar);

  const stripGeo = new THREE.BoxGeometry(cw, look.barY + 0.18, 0.03);
  const strips: Record<string, Strip> = fromPairs(
    map(cloth.cols, (col, c) => {
      const otherGroup = new THREE.Group();
      otherGroup.position.x = c * cw;
      const material = makeRisoMaterial({ color: MORI, halftone: 0.18 });
      const mesh = shadowed(new THREE.Mesh(stripGeo, material), false, true);
      mesh.position.set(cw / 2, (look.barY + 0.18) / 2 - 0.18, 0);
      otherGroup.add(mesh, gridLines(rows, cw, ch, inkSoft));
      const cells = isInteractive
        ? map(cloth.rows, (row, r) => {
            const hit = pickable(hitBox(cw * 0.98, ch * 0.98, 0.3), { kind: "cell", col, row });
            hit.position.set(cw / 2, (r + 0.5) * ch, 0.1);
            return hit;
          })
        : [];
      if (cells.length) otherGroup.add(...cells);
      group.add(otherGroup);
      return [col, { group: otherGroup, cloth: mesh, material }];
    })
  );

  const { size } = look;
  const colOpts = { color: ink, background: paper, border: inkSoft, size: size.label };
  const colLabels = fromPairs(
    map(cloth.cols, (col, c) => {
      const sprite = label(col, colOpts);
      sprite.position.set((c + 0.5) * cw, look.colLabelY, 0.2);
      group.add(isInteractive ? pickable(sprite, { kind: "col", col }) : sprite);
      return [col, sprite];
    })
  );
  const rowLabels = fromPairs(
    map(cloth.rows, (row, r) => {
      const color = spec.codomain.find(({ id }) => id === row)?.color ?? inkSoft;
      const sprite = label(row, { color: paper, background: color, border: ink, size: size.label });
      sprite.userData.color = color;
      sprite.position.set(look.rowLabelX, (r + 0.5) * ch, 0.2);
      group.add(isInteractive ? pickable(sprite, { kind: "row", row }) : sprite);
      return [row, sprite];
    })
  );
  const chips = fromPairs(
    map(look.counts ? cloth.rows.filter((row) => row in (look.counts ?? {})) : [], (row) => {
      const sprite = pickable(label(String(look.counts?.[row] ?? 0), { color: ink, background: paper, size: size.chip }), { kind: "chip", row });
      sprite.position.set(look.chipX, (cloth.rows.indexOf(row) + 0.5) * ch, 0.2);
      group.add(sprite);
      return [row, sprite];
    })
  );
  const caption = (text: string, x: number, y: number) => {
    const sprite = label(text, { color: ink, background: paper, size: size.caption });
    sprite.position.set(x, y, 0.2);
    group.add(sprite);
  };
  if (look.hasCaptions) caption(captionDomain, (cloth.cols.length * cw) / 2, look.captionY);
  if (look.hasCaptions) caption(captionCodomain, look.codomainX, look.codomainY);
  if (look.counts) caption(chipHead, look.chipX, look.chipHeadY);
  const sign = label(cloth.sign ?? signDefault, { color: paper, background: ink, border: gold, size: size.sign });
  sign.position.set((cloth.cols.length * cw) / 2, look.signY, 0.1);
  group.add(sign);

  return { group, look, strips, colLabels, rowLabels, chips };
}

export type ClothBuild = ReturnType<typeof buildCloth>;
