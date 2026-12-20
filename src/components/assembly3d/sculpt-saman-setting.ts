import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { makeSamanDancer } from "./sculpt-saman-dancer";
import { makeRow, type SamanMaterials } from "./sculpt-saman-boards";

type Index = 0 | 1 | 2 | 3;

/** A pine of the Gayo highlands: a trunk under three stacked cones. */
function pine(materials: SamanMaterials, needles: THREE.Material, x: number, z: number, height: number) {
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.035, 0.05, height * 0.5, 8), materials.darkTeak, 0, height * 0.25, 0));
  const addHeightRatio = (heightRatio: number, index: number) =>
    group.add(
      place(new THREE.ConeGeometry(0.3 - index * 0.07, height * 0.36, 10), needles, 0, height * heightRatio, 0)
    );
  forEach([0.42, 0.65, 0.86], addHeightRatio);
  group.position.set(x, 0, z);
  return group;
}

/**
 * The village yard by Lake Lut Tawar: a plank deck with a rattan edge, the lake along the back,
 * hills beyond it and pines at the corners. `top` is the height of the deck surface.
 */
export function buildLakeYard(root: THREE.Group, materials: SamanMaterials, top: number, half: number) {
  const { darkTeak, rattan } = materials;
  root.add(place(new THREE.BoxGeometry(half * 2, 0.3, half * 2), darkTeak, 0, top - 0.15, 0));
  const placeDeckBorder = (side: number) => {
    root.add(place(new THREE.BoxGeometry(half * 2 + 0.12, 0.08, 0.12), rattan, 0, top + 0.02, side * half));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, half * 2), rattan, side * half, top + 0.02, 0));
  };
  forEach([-1, 1], placeDeckBorder);
  const water = new THREE.MeshPhysicalMaterial({ color: 0x3f7f98, roughness: 0.15, clearcoat: 0.8 });
  const lake = place(new THREE.BoxGeometry(half * 2 + 1.6, 0.06, 1.4), water, 0, top - 0.22, -half - 0.75);
  const hillMaterial = new THREE.MeshStandardMaterial({ color: 0x3f6b4a, roughness: 0.95 });
  const createHill = (x: number, index: Index) =>
    place(
      new THREE.ConeGeometry(0.9 + (index % 2) * 0.3, 1.1 + (index % 2) * 0.4, 20),
      hillMaterial,
      x,
      top + 0.3,
      -half - 1.7
    );
  const hills = map([-2.2, -0.4, 1.6, 3.0], createHill);
  const needles = new THREE.MeshStandardMaterial({ color: 0x2f5d3a, roughness: 0.85 });
  const createPine = ([x, z, height]: number[]) => {
    const group = pine(materials, needles, x, z, height);
    group.position.y = top;
    return group;
  };
  const pines = map(
    [
      [-half + 0.25, -half + 0.25, 1.1],
      [half - 0.25, -half + 0.3, 0.9],
      [-half + 0.2, half - 0.3, 0.8],
    ],
    createPine
  );
  root.add(lake, ...hills, ...pines);
}

/** Aman Sabri, the pengangkat who leads the song, kneeling a little apart with a gold sash, facing the row. */
export function makePengangkat(materials: SamanMaterials) {
  const { figure, gold } = materials;
  const lead = makeSamanDancer(figure);
  lead.group.scale.setScalar(0.62);
  lead.torso.rotation.x = -0.12;
  const sash = place(new THREE.TorusGeometry(0.15, 0.018, 8, 24), gold, 0, 0.3, 0);
  sash.rotation.set(Math.PI / 2 - 0.5, 0, 0);
  lead.torso.add(sash);
  return lead.group;
}

const setRotationX = ({ rotation }: THREE.Object3D) => {
  rotation.x = Math.PI / 2;
};

/** A kerawang mat rolled up and tied with two rattan bands, lying along the row. */
function rolledMaterial(materials: SamanMaterials, kerawang: THREE.Material, x: number, z: number) {
  const group = new THREE.Group();
  const roll = place(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 18), kerawang, 0, 0, 0);
  group.add(roll);
  const placeRattanBand = (y: number) =>
    group.add(place(new THREE.TorusGeometry(0.052, 0.008, 6, 18), materials.rattan, 0, y, 0));
  forEach([-0.06, 0.06], placeRattanBand);
  forEach(group.children.slice(1), setRotationX);
  group.rotation.z = Math.PI / 2;
  group.position.set(x, 0.1, z);
  return group;
}

/** Step 4 · the induced surjection g′: four dancers on the four mats left, the empty fifth mat rolled up in front. */
export function makeRolledRow(materials: SamanMaterials) {
  const group = makeRow(materials, 4, [0, 1, 2, 3]);
  group.add(rolledMaterial(materials, materials.kerawang[0], 0.36, 0.25));
  return group;
}
