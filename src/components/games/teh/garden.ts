import * as THREE from "three";
import { filter, flatMap, forEach, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { gridX, GRID_Z, positionOf } from "./plan";
import { bushes, inWindow, keyOf } from "./rules";
import type { Pair, Specification } from "./types";

/**
 * The slopes of the garden: a north and a south terrace with the ravine
 * (water 0) between them, the bushes of the window as instanced meshes in
 * three shapes (ripe: a round bush with a golden tip; young: a small pale
 * sprout; picked: a low cut stump), a fading ring of ghost bushes just past
 * the window (the garden goes on), and the boulders.
 */

const LEAF = "#3f6b3a";
const SPROUT = "#a9c27f";
const STUMP = "#7d6b45";
const SOIL = "#a8b07a";
const WALL = "#6f5a43";
const ROCK = "#77736b";

export type BushLook = "ripe" | "young" | "picked";

const at = (pair: Pair, y: number, scale: number) => {
  const { x, z } = positionOf(pair);
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion(),
    new THREE.Vector3(scale, scale, scale)
  );
};

interface Options {
  readonly halftone?: number;
  readonly opacity?: number;
}

function instanced(geometry: THREE.BufferGeometry, color: string, count: number, options: Options = {}) {
  const material = makeRisoMaterial({
    color,
    halftone: options.halftone ?? 0.4,
    transparent: options.opacity !== undefined,
    opacity: options.opacity ?? 1,
  });
  const mesh = shadowed(
    new THREE.InstancedMesh(geometry, material, Math.max(1, count)),
    options.opacity === undefined,
    true
  );
  mesh.count = count;
  mesh.frustumCulled = false;
  return mesh;
}

function terraces(specification: Specification, palette: GamePalette) {
  const [minimumLeaves, maximumLeaves] = specification.window.leaves;
  const [minimumWater, maximumWater] = specification.window.water;
  const width = (maximumLeaves - minimumLeaves + 4) * gridX;
  const centerX = ((minimumLeaves + maximumLeaves) / 2) * gridX;
  const north = makeBlock(width, 0.3, (maximumWater + 1.6) * GRID_Z, { color: SOIL, halftone: 0.35 }, 0.2);
  north.position.set(centerX, -0.3, -((maximumWater + 1.6) * GRID_Z) / 2 - 0.45);
  const southDepth = Math.max(1.2, (-minimumWater + 1.6) * GRID_Z);
  const south = makeBlock(width, 0.3, southDepth, { color: SOIL, halftone: 0.35 }, 0.2);
  south.position.set(centerX, -0.3, southDepth / 2 + 0.45);
  const wall = makeBlock(width, 0.5, 0.9, { color: WALL, halftone: 0.5 }, 0.05);
  wall.position.set(centerX, -0.85, 0);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 6, 0.84),
    makeWaterMaterial(palette.nila, palette.water, 1)
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(centerX, -0.32, 0);
  return addAll(new THREE.Group(), north, south, wall, water);
}

const setNeedsUpdate = (
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial, THREE.InstancedMeshEventMap>
) => {
  mesh.instanceMatrix.needsUpdate = true;
};
const whenInPicked = () => "picked" as const;
const whenInRipeKeys = () => "ripe" as const;
const otherwiseYoung = () => "young" as const;

type LookFunction = (pair: Pair) => BushLook;

export function buildGarden(specification: Specification, palette: GamePalette) {
  const group = new THREE.Group();
  const points = bushes(specification);
  const ripe = instanced(new THREE.SphereGeometry(0.3, 14, 10), LEAF, points.length);
  const tips = instanced(new THREE.ConeGeometry(0.08, 0.2, 7), palette.gold, points.length, { halftone: 0.2 });
  const young = instanced(new THREE.ConeGeometry(0.16, 0.34, 8), SPROUT, points.length, { halftone: 0.3 });
  const stumps = instanced(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 10), STUMP, points.length, { halftone: 0.5 });
  const [minimumLeaves, maximumLeaves] = specification.window.leaves;
  const [minimumWater, maximumWater] = specification.window.water;
  const createBushRow = (index: number) => {
    const createBushPoint = (otherIndex: number): Pair => [otherIndex, index];
    return map(range(minimumLeaves - 1, maximumLeaves + 2), createBushPoint);
  };
  const isBushOutsideWindow = (pair: Pair) => pair[1] !== 0 && !inWindow(specification, pair);
  const ring = filter(flatMap(range(minimumWater - 1, maximumWater + 2), createBushRow), isBushOutsideWindow);
  const ghosts = instanced(new THREE.SphereGeometry(0.26, 10, 8), LEAF, ring.length, { opacity: 0.28, halftone: 0.2 });
  const placeGhostBush = (pair: Pair, index: number) => ghosts.setMatrixAt(index, at(pair, 0.12, 0.8));
  ring.forEach(placeGhostBush);
  const rockGeometry = new THREE.DodecahedronGeometry(0.32, 0);
  const rockMaterial = makeRisoMaterial({ color: ROCK, halftone: 0.55 });
  const createRock = (pair: Pair) => {
    const mesh = shadowed(new THREE.Mesh(rockGeometry, rockMaterial));
    const { x, z } = positionOf(pair);
    mesh.position.set(x, 0.18, z);
    mesh.scale.set(1.15, 0.8, 1);
    mesh.rotation.y = (pair[0] * 7 + pair[1] * 3) % 5;
    return mesh;
  };
  const rocks = map(specification.rocks ?? [], createRock);
  addAll(group, terraces(specification, palette), ripe, tips, young, stumps, ghosts, ...rocks);

  /** Shows every bush in its look; the ripe tips bob a little. */
  const looks = (look: LookFunction, elapsed = 0) => {
    const drawBush = (pair: Pair, index: number) => {
      const bushLook = look(pair);
      const sway = 1 + Math.sin(elapsed * 1.6 + pair[0] * 0.9 + pair[1] * 1.3) * 0.04;
      ripe.setMatrixAt(index, at(pair, 0.2, bushLook === "ripe" ? sway : 0));
      tips.setMatrixAt(index, at(pair, 0.45 + (sway - 1) * 2, bushLook === "ripe" ? 1 : 0));
      young.setMatrixAt(index, at(pair, 0.17, bushLook === "young" ? 1 : 0));
      stumps.setMatrixAt(index, at(pair, 0.05, bushLook === "picked" ? 1 : 0));
    };
    points.forEach(drawBush);
    forEach([ripe, tips, young, stumps], setNeedsUpdate);
  };
  const ripeKeys = map(specification.ripe, keyOf);
  const lookOf =
    (picked: string[]) =>
    (pair: Pair): BushLook => {
      const isInPicked = () => includes(picked, keyOf(pair));
      const isInRipeKeys = () => includes(ripeKeys, keyOf(pair));
      return match(pair).when(isInPicked, whenInPicked).when(isInRipeKeys, whenInRipeKeys).otherwise(otherwiseYoung);
    };
  looks(lookOf([]));

  return { group, looks, lookOf };
}

export type Garden = ReturnType<typeof buildGarden>;
