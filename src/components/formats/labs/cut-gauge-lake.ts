import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { POST_FOOT, mesh, type GaugeMaterials } from "./cut-gauge-props";

/** Floor of a stilt house above the bottom of the window: tanda 2 on the whole post, the bound no flood reaches. */
export const HOUSE_FLOOR = 2.4;

const createHill = ([x, z, hillSize, material]:
  | readonly [-3.6, -4.4, 1.5, THREE.MeshStandardMaterial]
  | readonly [-1.2, -4.9, 1.9, THREE.MeshStandardMaterial]
  | readonly [1.8, -4.6, 1.6, THREE.MeshStandardMaterial]
  | readonly [4, -4.2, 1.3, THREE.MeshStandardMaterial]) => {
  const otherMesh = mesh(new THREE.SphereGeometry(1, 20, 12), material, x, POST_FOOT, z);
  otherMesh.scale.set(hillSize * 1.6, hillSize * 1.4, hillSize);
  return otherMesh;
};

/** Lights, the lake bed, the water sheet (returned, it rises and falls) and the hills round Lake Limboto. */
export function addLake(scene: THREE.Scene, root: THREE.Group, materials: GaugeMaterials) {
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
  sun.position.set(3, 7, 5);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7a5a, 1.25), sun);
  const bed = mesh(new THREE.PlaneGeometry(10, 7), materials.bed, 0.3, POST_FOOT, -1.2);
  bed.rotation.x = -Math.PI / 2;
  const water = mesh(new THREE.PlaneGeometry(10, 7), materials.water, 0.3, 0, -1.2);
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = 2;
  const hills = map(
    [
      [-3.6, -4.4, 1.5, materials.hill],
      [-1.2, -4.9, 1.9, materials.farHill],
      [1.8, -4.6, 1.6, materials.hill],
      [4.0, -4.2, 1.3, materials.farHill],
    ] as const,
    createHill
  );
  addAll(root, bed, water, ...hills);
  return water;
}

/** A gable roof: a triangular prism `w` wide and `d` deep with its ridge `h` above the eaves. */
function gable(width: number, depth: number, height: number, material: THREE.Material) {
  const shape = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0),
    new THREE.Vector2(width / 2, 0),
    new THREE.Vector2(0, height),
  ]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, material);
}

/** A Gorontalo stilt house over the shallows: nine stilts, a plank floor, walls, a door, a ladder and a zinc gable roof. */
export function makeStiltHouse(materials: GaugeMaterials) {
  const group = new THREE.Group();
  const length = HOUSE_FLOOR - POST_FOOT;
  const createStilt = (x: number) => {
    const createHouseStilt = (z: number) =>
      mesh(new THREE.CylinderGeometry(0.035, 0.04, length, 8), materials.darkPlank, x, POST_FOOT + length / 2, z);
    return map([-0.3, 0, 0.3], createHouseStilt);
  };
  const stilts = flatMap([-0.45, 0, 0.45], createStilt);
  const floor = mesh(new THREE.BoxGeometry(1.1, 0.07, 0.8), materials.darkPlank, 0, HOUSE_FLOOR, 0);
  const walls = mesh(new THREE.BoxGeometry(0.95, 0.55, 0.66), materials.plank, 0, HOUSE_FLOOR + 0.31, 0);
  const door = mesh(new THREE.BoxGeometry(0.2, 0.36, 0.02), materials.darkPlank, 0.15, HOUSE_FLOOR + 0.22, 0.335);
  const roof = gable(1.2, 0.86, 0.45, materials.zinc);
  roof.position.set(0, HOUSE_FLOOR + 0.58, 0);
  const createRung = (index: number) =>
    mesh(new THREE.BoxGeometry(0.22, 0.025, 0.04), materials.bamboo, 0.15, HOUSE_FLOOR - 0.12 - index * 0.16, 0.5);
  const rungs = map(range(5), createRung);
  addAll(group, ...stilts, floor, walls, door, roof, ...rungs);
  return group;
}

/** Arfan's keramba: a 2 × 2 frame of bamboo cages on blue drums, nets hanging below, a little guard hut at one corner. */
export function makeKeramba(materials: GaugeMaterials) {
  const group = new THREE.Group();
  const CAGE_SIZE = 0.42;
  const addCageBars = (barOffset: number) => {
    group.add(
      mesh(new THREE.BoxGeometry(2 * CAGE_SIZE + 0.05, 0.04, 0.05), materials.bamboo, 0, 0.03, barOffset * CAGE_SIZE)
    );
    group.add(
      mesh(new THREE.BoxGeometry(0.05, 0.04, 2 * CAGE_SIZE + 0.05), materials.bamboo, barOffset * CAGE_SIZE, 0.03, 0)
    );
  };
  forEach([-1, 0, 1], addCageBars);
  const createDrum = ([x, z]:
    | readonly [number, number]
    | readonly [0.42, number]
    | readonly [number, 0.42]
    | readonly [0.42, 0.42]
    | readonly [0, 0]) => {
    const otherMesh = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), materials.drum, x, -0.01, z);
    otherMesh.rotation.z = Math.PI / 2;
    return otherMesh;
  };
  const drums = map(
    [
      [-CAGE_SIZE, -CAGE_SIZE],
      [CAGE_SIZE, -CAGE_SIZE],
      [-CAGE_SIZE, CAGE_SIZE],
      [CAGE_SIZE, CAGE_SIZE],
      [0, 0],
    ] as const,
    createDrum
  );
  const createNet = (columnOffset: number) => {
    const createCageNet = (rowOffset: number) =>
      mesh(
        new THREE.BoxGeometry(CAGE_SIZE - 0.06, 0.4, CAGE_SIZE - 0.06),
        materials.net,
        columnOffset * CAGE_SIZE,
        -0.2,
        rowOffset * CAGE_SIZE
      );
    return map([-0.5, 0.5], createCageNet);
  };
  const nets = flatMap([-0.5, 0.5], createNet);
  const hut = mesh(new THREE.BoxGeometry(0.3, 0.24, 0.26), materials.plank, CAGE_SIZE - 0.05, 0.17, -CAGE_SIZE + 0.05);
  const hutRoof = gable(0.38, 0.32, 0.16, materials.roof);
  hutRoof.position.set(CAGE_SIZE - 0.05, 0.29, -CAGE_SIZE + 0.05);
  addAll(group, ...drums, ...nets, hut, hutRoof);
  return group;
}

/** A floating raft of water hyacinth (eceng gondok), the plant that covers much of Lake Limboto. */
export function makeHyacinth(materials: GaugeMaterials, leafCount: number, seed: number) {
  const group = new THREE.Group();
  const addHyacinthLeaf = (index: number) => {
    const angle = seed + index * 2.4;
    const radius = 0.08 + (index % 3) * 0.07;
    const leaf = mesh(
      new THREE.SphereGeometry(0.07, 8, 6),
      index % 4 === 0 ? materials.flower : materials.leaf,
      Math.cos(angle) * radius,
      0.02,
      Math.sin(angle) * radius
    );
    leaf.scale.set(1, 0.45, 1);
    group.add(leaf);
  };
  forEach(range(leafCount), addHyacinthLeaf);
  return group;
}
