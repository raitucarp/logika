import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { MAT_Y, type Layout, type TextSizes } from "./layout";
import { allCells, cellKey } from "./rules";
import { dropSprite, textSprite } from "./sprites";
import type { Cell, Labels } from "./types";

/**
 * The mat itself: one pandan strip tile per crossing ⟨x, y⟩. A dyed crossing
 * turns soga red (indigo on an old mat) and carries a cream diamond motif, so
 * it reads by shape as well as colour. Stamps preview their pattern as pale
 * gold tiles; inspections leave ✕ (dyed but wrong) or ? (still missing) flags.
 */

export type MarkKind = "wrong" | "miss";

interface Tile {
  key: string;
  tile: THREE.Mesh;
  motif: THREE.Mesh;
  shade: THREE.Material;
  shown: boolean;
}

export function buildMat(root: THREE.Group, layout: Layout, palette: GamePalette, labels: Labels, tween: Tweener, sizes: TextSizes) {
  const group = new THREE.Group();
  const proto = makeBlock(0.84, 0.05, 0.84, { color: "#d8bf7e" }, 0.08);
  const geo = proto.geometry;
  (proto.material as THREE.Material).dispose();
  const mats = {
    a: makeRisoMaterial({ color: "#dcc488", halftone: 0.3 }),
    b: makeRisoMaterial({ color: "#c9ae6c", halftone: 0.35 }),
    dyed: makeRisoMaterial({ color: palette.soga, halftone: 0.3 }),
    old: makeRisoMaterial({ color: palette.nila, halftone: 0.3 }),
    ghost: makeRisoMaterial({ color: "#f3dc8e", halftone: 0.1, emissive: "#6a4a10", emissiveIntensity: 0.35 }),
    ghostDyed: makeRisoMaterial({ color: "#e0603f", halftone: 0.1, emissive: "#5a1a10", emissiveIntensity: 0.4 }),
  };
  const motifGeo = new THREE.OctahedronGeometry(0.17, 0);
  const motifMat = makeRisoMaterial({ color: palette.paper, halftone: 0.15 });

  const tiles: Tile[] = map(allCells(layout.n), ([i, j]): Tile => {
    const shade = (i + j) % 2 === 0 ? mats.a : mats.b;
    const tile = shadowed(new THREE.Mesh(geo, shade));
    const at = layout.cellPos([i, j]);
    tile.position.set(at.x, MAT_Y - 0.04, at.z);
    tile.rotation.set((i + j) % 2 === 0 ? 0.035 : -0.035, 0, (i + j) % 2 === 0 ? -0.03 : 0.03);
    const motif = shadowed(new THREE.Mesh(motifGeo, motifMat));
    motif.scale.set(0.01, 0.01, 0.01);
    motif.visible = false;
    motif.position.set(at.x, MAT_Y + 0.07, at.z);
    group.add(tile, motif);
    return { key: cellKey([i, j]), tile, motif, shade, shown: false };
  });
  root.add(group);

  /** Show the dyed crossings (newly dyed motifs pop up) and the stamp preview. */
  const sync = (dyed: Set<string>, ghost: Set<string>, old: boolean) =>
    forEach(tiles, (t) => {
      const on = dyed.has(t.key);
      const glow = ghost.has(t.key);
      t.tile.material = match({ on, glow })
        .with({ on: true, glow: true }, () => mats.ghostDyed)
        .with({ on: true }, () => (old ? mats.old : mats.dyed))
        .with({ glow: true }, () => mats.ghost)
        .otherwise(() => t.shade);
      if (on === t.shown) return;
      t.shown = on;
      t.motif.visible = on;
      t.motif.scale.set(0.01, 0.01, 0.01);
      if (on) void tween.to(t.motif.scale, { x: 1, y: 0.4, z: 1 }, 0.28, EASE.outBack);
    });

  const marks = new Map<string, THREE.Sprite>();
  const unmark = (key: string) => {
    const s = marks.get(key);
    if (s) dropSprite(s);
    marks.delete(key);
  };
  const mark = (c: Cell, kind: MarkKind) => {
    unmark(cellKey(c));
    const [text, bg] = match(kind)
      .with("wrong", () => [labels.wrongMark, palette.soga])
      .with("miss", () => [labels.missMark, palette.gold])
      .exhaustive();
    const s = textSprite(text, { color: palette.paper, background: bg, border: palette.ink, size: sizes.mark });
    s.position.copy(layout.cellPos(c)).setY(MAT_Y + 0.45);
    s.renderOrder = 7;
    root.add(s);
    marks.set(cellKey(c), s);
  };
  const clearMarks = () => forEach([...marks.keys()], unmark);

  /** A ripple across the mat when an order is finished. */
  const ripple = () =>
    forEach(tiles, (t) => {
      const [i, j] = map(t.key.split(","), Number);
      void tween.wait((i + j) * 0.03).then(() => tween.to(t.tile.position, { y: MAT_Y + 0.08 }, 0.12).then(() => tween.to(t.tile.position, { y: MAT_Y - 0.04 }, 0.18)));
    });

  return { group, sync, mark, unmark, clearMarks, ripple };
}

export type Mat = ReturnType<typeof buildMat>;
