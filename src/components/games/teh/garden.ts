import * as THREE from "three";
import { filter, flatMap, forEach, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { GX, GZ, posOf } from "./plan";
import { bushes, inWindow, keyOf } from "./rules";
import type { Pair, Spec } from "./types";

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

const at = (pair: Pair, y: number, s: number) => {
  const { x, z } = posOf(pair);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
};

function instanced(geometry: THREE.BufferGeometry, color: string, count: number, opts: { readonly halftone?: number; readonly opacity?: number } = {}) {
  const material = makeRisoMaterial({ color, halftone: opts.halftone ?? 0.4, transparent: opts.opacity !== undefined, opacity: opts.opacity ?? 1 });
  const mesh = shadowed(new THREE.InstancedMesh(geometry, material, Math.max(1, count)), opts.opacity === undefined, true);
  mesh.count = count;
  mesh.frustumCulled = false;
  return mesh;
}

function terraces(spec: Spec, palette: GamePalette) {
  const [a0, a1] = spec.window.a;
  const [b0, b1] = spec.window.b;
  const width = (a1 - a0 + 4) * GX;
  const cx = ((a0 + a1) / 2) * GX;
  const north = makeBlock(width, 0.3, (b1 + 1.6) * GZ, { color: SOIL, halftone: 0.35 }, 0.2);
  north.position.set(cx, -0.3, -((b1 + 1.6) * GZ) / 2 - 0.45);
  const southDepth = Math.max(1.2, (-b0 + 1.6) * GZ);
  const south = makeBlock(width, 0.3, southDepth, { color: SOIL, halftone: 0.35 }, 0.2);
  south.position.set(cx, -0.3, southDepth / 2 + 0.45);
  const wall = makeBlock(width, 0.5, 0.9, { color: WALL, halftone: 0.5 }, 0.05);
  wall.position.set(cx, -0.85, 0);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(width + 6, 0.84), makeWaterMaterial(palette.nila, palette.water, 1));
  water.rotation.x = -Math.PI / 2;
  water.position.set(cx, -0.32, 0);
  return addAll(new THREE.Group(), north, south, wall, water);
}

export function buildGarden(spec: Spec, palette: GamePalette) {
  const group = new THREE.Group();
  const points = bushes(spec);
  const ripe = instanced(new THREE.SphereGeometry(0.3, 14, 10), LEAF, points.length);
  const tips = instanced(new THREE.ConeGeometry(0.08, 0.2, 7), palette.gold, points.length, { halftone: 0.2 });
  const young = instanced(new THREE.ConeGeometry(0.16, 0.34, 8), SPROUT, points.length, { halftone: 0.3 });
  const stumps = instanced(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 10), STUMP, points.length, { halftone: 0.5 });
  const [a0, a1] = spec.window.a;
  const [b0, b1] = spec.window.b;
  const ring = filter(
    flatMap(range(b0 - 1, b1 + 2), (b) => map(range(a0 - 1, a1 + 2), (a): Pair => [a, b])),
    (pair) => pair[1] !== 0 && !inWindow(spec, pair)
  );
  const ghosts = instanced(new THREE.SphereGeometry(0.26, 10, 8), LEAF, ring.length, { opacity: 0.28, halftone: 0.2 });
  ring.forEach((pair, index) => ghosts.setMatrixAt(index, at(pair, 0.12, 0.8)));
  const rockGeo = new THREE.DodecahedronGeometry(0.32, 0);
  const rockMat = makeRisoMaterial({ color: ROCK, halftone: 0.55 });
  const rocks = map(spec.rocks ?? [], (pair) => {
    const mesh = shadowed(new THREE.Mesh(rockGeo, rockMat));
    const { x, z } = posOf(pair);
    mesh.position.set(x, 0.18, z);
    mesh.scale.set(1.15, 0.8, 1);
    mesh.rotation.y = (pair[0] * 7 + pair[1] * 3) % 5;
    return mesh;
  });
  addAll(group, terraces(spec, palette), ripe, tips, young, stumps, ghosts, ...rocks);

  /** Shows every bush in its look; the ripe tips bob a little. */
  const looks = (look: (pair: Pair) => BushLook, elapsed = 0) => {
    points.forEach((pair, index) => {
      const bushLook = look(pair);
      const sway = 1 + Math.sin(elapsed * 1.6 + pair[0] * 0.9 + pair[1] * 1.3) * 0.04;
      ripe.setMatrixAt(index, at(pair, 0.2, bushLook === "ripe" ? sway : 0));
      tips.setMatrixAt(index, at(pair, 0.45 + (sway - 1) * 2, bushLook === "ripe" ? 1 : 0));
      young.setMatrixAt(index, at(pair, 0.17, bushLook === "young" ? 1 : 0));
      stumps.setMatrixAt(index, at(pair, 0.05, bushLook === "picked" ? 1 : 0));
    });
    forEach([ripe, tips, young, stumps], (mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
  const ripeKeys = map(spec.ripe, keyOf);
  const lookOf = (picked: string[]) => (pair: Pair): BushLook =>
    match(pair)
      .when(() => includes(picked, keyOf(pair)), () => "picked" as const)
      .when(() => includes(ripeKeys, keyOf(pair)), () => "ripe" as const)
      .otherwise(() => "young" as const);
  looks(lookOf([]));

  return { group, looks, lookOf };
}

export type Garden = ReturnType<typeof buildGarden>;
