import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { worldOf } from "./geo";
import { label } from "./sprites";
import type { Labels, Spec } from "./types";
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

export function buildFloor(spec: Spec, labels: Labels, palette: GamePalette, k: number) {
  const { cols, rows } = spec;
  const group = new THREE.Group();
  const slab = makeBlock(rows, 0.14, cols, { color: CONCRETE, halftone: 0.25, hasGrid: true, gridColor: "#8f8676" }, 0.04);
  slab.position.set(-(rows - 1) / 2, -0.14, -(cols - 1) / 2);
  slab.castShadow = false;

  const plankMat = makeRisoMaterial({ color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#6d4a2a" });
  const walkA = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, cols + 1), plankMat), false, true);
  walkA.position.copy(worldOf([(cols - 2) / 2, -1], -0.1));
  const walkB = shadowed(new THREE.Mesh(new THREE.BoxGeometry(rows, 0.12, 1), plankMat), false, true);
  walkB.position.copy(worldOf([-1, (rows - 1) / 2], -0.1));
  const posts = map([[-1.5, -1.5], [cols - 0.5, -1.5], [-1.5, rows - 0.5], [cols / 2, -1.5], [-1.5, rows / 2]] as const, (entry) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 6), plankMat));
    mesh.position.copy(worldOf(entry, -0.3));
    return mesh;
  });

  const ghostMat = makeRisoMaterial({ color: CONCRETE, halftone: 0.2, hasGrid: true, gridColor: "#8f8676", transparent: true, opacity: 0.4 });
  const ghostA = new THREE.Mesh(new THREE.BoxGeometry(rows + GHOST, 0.1, GHOST), ghostMat);
  ghostA.position.copy(worldOf([cols - 0.5 + GHOST / 2, (rows + GHOST - 1) / 2], -0.09));
  const ghostB = new THREE.Mesh(new THREE.BoxGeometry(GHOST, 0.1, cols), ghostMat);
  ghostB.position.copy(worldOf([(cols - 1) / 2, rows - 0.5 + GHOST / 2], -0.09));
  ghostA.receiveShadow = true;
  ghostB.receiveShadow = true;

  const dots = map([[cols + 1, rows / 2], [cols / 2, rows + 1], [cols + 1, rows + 1]] as const, (s) => {
    const sprite = label(labels.dots, { color: palette.inkSoft, size: 0.42 }, k);
    sprite.position.copy(worldOf(s, 0.3));
    sprite.material.opacity = 0.75;
    return sprite;
  });

  addAll(group, slab, walkA, walkB, ...posts, ghostA, ghostB, ...dots);
  return { group };
}
