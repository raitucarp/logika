import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { worldOf } from "./geometry";
import { label } from "./sprites";
import type { Labels, Specification } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The auction floor: the visible window of ℕ² as a tiled concrete slab
 * (one tile per slip), the plank walkway along the two quay edges where
 * Wahyu may stand but no slip exists (a count below zero), and the hall
 * going on beyond the far edges as fading tiles with "⋯" signs: the window
 * shows only a corner of an endless floor.
 */

const CONCRETE = "#d4cab6";
const PLANK = "#a77b4f";
const GHOST = 3;

export function buildFloor(specification: Specification, labels: Labels, palette: GamePalette, textScale: number) {
  const { columns, rows } = specification;
  const group = new THREE.Group();
  const slab = makeBlock(
    rows,
    0.14,
    columns,
    { color: CONCRETE, halftone: 0.25, hasGrid: true, gridColor: "#8f8676" },
    0.04
  );
  slab.position.set(-(rows - 1) / 2, -0.14, -(columns - 1) / 2);
  slab.castShadow = false;

  const plankMaterial = makeRisoMaterial({ color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#6d4a2a" });
  const columnWalkway = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, columns + 1), plankMaterial),
    false,
    true
  );
  columnWalkway.position.copy(worldOf([(columns - 2) / 2, -1], -0.1));
  const rowWalkway = shadowed(new THREE.Mesh(new THREE.BoxGeometry(rows, 0.12, 1), plankMaterial), false, true);
  rowWalkway.position.copy(worldOf([-1, (rows - 1) / 2], -0.1));
  const createMesh = (entry: readonly [-1.5, -1.5] | readonly [number, -1.5] | readonly [-1.5, number]) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 6), plankMaterial));
    mesh.position.copy(worldOf(entry, -0.3));
    return mesh;
  };
  const posts = map(
    [
      [-1.5, -1.5],
      [columns - 0.5, -1.5],
      [-1.5, rows - 0.5],
      [columns / 2, -1.5],
      [-1.5, rows / 2],
    ] as const,
    createMesh
  );

  const ghostMaterial = makeRisoMaterial({
    color: CONCRETE,
    halftone: 0.2,
    hasGrid: true,
    gridColor: "#8f8676",
    transparent: true,
    opacity: 0.4,
  });
  const rowGhost = new THREE.Mesh(new THREE.BoxGeometry(rows + GHOST, 0.1, GHOST), ghostMaterial);
  rowGhost.position.copy(worldOf([columns - 0.5 + GHOST / 2, (rows + GHOST - 1) / 2], -0.09));
  const columnGhost = new THREE.Mesh(new THREE.BoxGeometry(GHOST, 0.1, columns), ghostMaterial);
  columnGhost.position.copy(worldOf([(columns - 1) / 2, rows - 0.5 + GHOST / 2], -0.09));
  rowGhost.receiveShadow = true;
  columnGhost.receiveShadow = true;
  const createDot = (slip: readonly [number, number]) => {
    const sprite = label(labels.dots, { color: palette.inkSoft, size: 0.42 }, textScale);
    sprite.position.copy(worldOf(slip, 0.3));
    sprite.material.opacity = 0.75;
    return sprite;
  };

  const dots = map(
    [
      [columns + 1, rows / 2],
      [columns / 2, rows + 1],
      [columns + 1, rows + 1],
    ] as const,
    createDot
  );

  addAll(group, slab, columnWalkway, rowWalkway, ...posts, rowGhost, columnGhost, ...dots);
  return { group };
}
