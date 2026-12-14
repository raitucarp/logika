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
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
  lines.userData.noFrame = true;
  return lines;
}

export interface Strip {
  group: THREE.Group;
  cloth: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
}

export function buildCloth(placed: PlacedFrame, spec: Spec, labels: Labels, palette: GamePalette, interactive: boolean) {
  const { look, at } = placed;
  const { cloth, cw, ch } = look;
  const rows = cloth.rows.length;
  const group = new THREE.Group();
  group.position.set(at.x, at.y, at.z);
  const bambooMat = makeRisoMaterial({ color: BAMBOO, halftone: 0.35 });
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, at.y + look.barY + 0.15, 8);
  const posts = map(look.postX, (x) => {
    const p = shadowed(new THREE.Mesh(postGeo, bambooMat));
    p.position.set(x, (look.barY + 0.15 - at.y) / 2, -0.12);
    return p;
  });
  const bar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, look.postX[1] - look.postX[0] + 0.3, 8), bambooMat));
  bar.rotation.z = Math.PI / 2;
  bar.position.set((look.postX[0] + look.postX[1]) / 2, look.barY, -0.05);
  group.add(...posts, bar);

  const stripGeo = new THREE.BoxGeometry(cw, look.barY + 0.18, 0.03);
  const strips: Record<string, Strip> = fromPairs(
    map(cloth.cols, (col, c) => {
      const g = new THREE.Group();
      g.position.x = c * cw;
      const material = makeRisoMaterial({ color: MORI, halftone: 0.18 });
      const mesh = shadowed(new THREE.Mesh(stripGeo, material), false, true);
      mesh.position.set(cw / 2, (look.barY + 0.18) / 2 - 0.18, 0);
      g.add(mesh, gridLines(rows, cw, ch, palette.inkSoft));
      const cells = interactive
        ? map(cloth.rows, (row, r) => {
            const hit = pickable(hitBox(cw * 0.98, ch * 0.98, 0.3), { kind: "cell", col, row });
            hit.position.set(cw / 2, (r + 0.5) * ch, 0.1);
            return hit;
          })
        : [];
      if (cells.length) g.add(...cells);
      group.add(g);
      return [col, { group: g, cloth: mesh, material }];
    })
  );

  const s = look.size;
  const colOpts = { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: s.label };
  const colLabels = fromPairs(
    map(cloth.cols, (col, c) => {
      const l = label(col, colOpts);
      l.position.set((c + 0.5) * cw, look.colLabelY, 0.2);
      group.add(interactive ? pickable(l, { kind: "col", col }) : l);
      return [col, l];
    })
  );
  const rowLabels = fromPairs(
    map(cloth.rows, (row, r) => {
      const color = spec.codomain.find((m) => m.id === row)?.color ?? palette.inkSoft;
      const l = label(row, { color: palette.paper, background: color, border: palette.ink, size: s.label });
      l.userData.color = color;
      l.position.set(look.rowLabelX, (r + 0.5) * ch, 0.2);
      group.add(interactive ? pickable(l, { kind: "row", row }) : l);
      return [row, l];
    })
  );
  const chips = fromPairs(
    map(look.counts ? cloth.rows.filter((r) => r in (look.counts ?? {})) : [], (row) => {
      const l = pickable(label(String(look.counts?.[row] ?? 0), { color: palette.ink, background: palette.paper, size: s.chip }), { kind: "chip", row });
      l.position.set(look.chipX, (cloth.rows.indexOf(row) + 0.5) * ch, 0.2);
      group.add(l);
      return [row, l];
    })
  );
  const caption = (text: string, x: number, y: number) => {
    const l = label(text, { color: palette.ink, background: palette.paper, size: s.caption });
    l.position.set(x, y, 0.2);
    group.add(l);
  };
  if (look.captions) caption(labels.captionDomain, (cloth.cols.length * cw) / 2, look.captionY);
  if (look.captions) caption(labels.captionCodomain, look.codomainX, look.codomainY);
  if (look.counts) caption(labels.chipHead, look.chipX, look.chipHeadY);
  const sign = label(cloth.sign ?? labels.signDefault, { color: palette.paper, background: palette.ink, border: palette.gold, size: s.sign });
  sign.position.set((cloth.cols.length * cw) / 2, look.signY, 0.1);
  group.add(sign);

  return { group, look, strips, colLabels, rowLabels, chips };
}

export type ClothBuild = ReturnType<typeof buildCloth>;
