import * as THREE from "three";
import { constant, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { MATERIAL_Y, type Layout, type TextSizes } from "./layout";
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
  readonly key: string;
  readonly tile: THREE.Mesh;
  readonly motif: THREE.Mesh;
  readonly shade: THREE.Material;
  isShown: boolean;
}

export function buildMaterial(
  root: THREE.Group,
  layout: Layout,
  palette: GamePalette,
  labels: Labels,
  tween: Tweener,
  sizes: TextSizes
) {
  const { to, wait } = tween;
  const { wrongMark, missMark } = labels;
  const { soga, nila, paper, gold, ink } = palette;
  const { memberCount, cellPosition } = layout;
  const group = new THREE.Group();
  const proto = makeBlock(0.84, 0.05, 0.84, { color: "#d8bf7e" }, 0.08);
  const { geometry } = proto;
  proto.material.dispose();
  const materials = {
    light: makeRisoMaterial({ color: "#dcc488", halftone: 0.3 }),
    dark: makeRisoMaterial({ color: "#c9ae6c", halftone: 0.35 }),
    dyed: makeRisoMaterial({ color: soga, halftone: 0.3 }),
    old: makeRisoMaterial({ color: nila, halftone: 0.3 }),
    ghost: makeRisoMaterial({ color: "#f3dc8e", halftone: 0.1, emissive: "#6a4a10", emissiveIntensity: 0.35 }),
    ghostDyed: makeRisoMaterial({ color: "#e0603f", halftone: 0.1, emissive: "#5a1a10", emissiveIntensity: 0.4 }),
  };
  const motifGeometry = new THREE.OctahedronGeometry(0.17, 0);
  const motifMaterial = makeRisoMaterial({ color: paper, halftone: 0.15 });
  const createTile = ([index, innerIndex]: Cell): Tile => {
    const shade = (index + innerIndex) % 2 === 0 ? materials.light : materials.dark;
    const tile = shadowed(new THREE.Mesh(geometry, shade));
    const at = cellPosition([index, innerIndex]);
    tile.position.set(at.x, MATERIAL_Y - 0.04, at.z);
    tile.rotation.set(
      (index + innerIndex) % 2 === 0 ? 0.035 : -0.035,
      0,
      (index + innerIndex) % 2 === 0 ? -0.03 : 0.03
    );
    const motif = shadowed(new THREE.Mesh(motifGeometry, motifMaterial));
    motif.scale.set(0.01, 0.01, 0.01);
    motif.visible = false;
    motif.position.set(at.x, MATERIAL_Y + 0.07, at.z);
    group.add(tile, motif);
    return { key: cellKey([index, innerIndex]), tile, motif, shade, isShown: false };
  };

  const tiles: Tile[] = map(allCells(memberCount), createTile);
  root.add(group);

  /** Show the dyed crossings (newly dyed motifs pop up) and the stamp preview. */
  const synchronize = (dyed: Set<string>, ghost: Set<string>, isOld: boolean) => {
    const synchronizeTile = (tile: Tile) => {
      const { shade, motif } = tile;
      const isOn = dyed.has(tile.key);
      const isGlow = ghost.has(tile.key);
      const whenOn = () => (isOld ? materials.old : materials.dyed);
      tile.tile.material = match({ isOn, isGlow })
        .with({ isOn: true, isGlow: true }, constant(materials.ghostDyed))
        .with({ isOn: true }, whenOn)
        .with({ isGlow: true }, constant(materials.ghost))
        .otherwise(constant(shade));
      if (isOn === tile.isShown) return;
      tile.isShown = isOn;
      motif.visible = isOn;
      motif.scale.set(0.01, 0.01, 0.01);
      if (isOn) void to(motif.scale, { x: 1, y: 0.4, z: 1 }, 0.28, EASE.outBack);
    };
    return forEach(tiles, synchronizeTile);
  };

  const marks = new Map<string, THREE.Sprite>();
  const unmark = (key: string) => {
    const sprite = marks.get(key);
    if (sprite) dropSprite(sprite);
    marks.delete(key);
  };
  const mark = (cell: Cell, kind: MarkKind) => {
    unmark(cellKey(cell));
    const whenWrong = () => [wrongMark, soga];
    const whenMiss = () => [missMark, gold];
    const [text, background] = match(kind).with("wrong", whenWrong).with("miss", whenMiss).exhaustive();
    const sprite = textSprite(text, { color: paper, background, border: ink, size: sizes.mark });
    sprite.position.copy(cellPosition(cell)).setY(MATERIAL_Y + 0.45);
    sprite.renderOrder = 7;
    root.add(sprite);
    marks.set(cellKey(cell), sprite);
  };
  const clearMarks = () => forEach([...marks.keys()], unmark);

  /** A ripple across the mat when an order is finished. */
  const ripple = () => {
    const rippleTile = (tile: Tile) => {
      const [index, innerIndex] = map(tile.key.split(","), Number);
      const bounceTile = () => {
        const lowerTile = () => to(tile.tile.position, { y: MATERIAL_Y - 0.04 }, 0.18);
        return to(tile.tile.position, { y: MATERIAL_Y + 0.08 }, 0.12).then(lowerTile);
      };
      void wait((index + innerIndex) * 0.03).then(bounceTile);
    };
    return forEach(tiles, rippleTile);
  };

  return { group, synchronize, mark, unmark, clearMarks, ripple };
}

export type Material = ReturnType<typeof buildMaterial>;
