import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import { ribbon } from "./sculpt-limboto-post";
import { stiltHouse } from "./sculpt-limboto-house";
import { lift, type LimbotoMaterials } from "./sculpt-limboto-materials";

/**
 * Lake Limboto (not a part): the muddy lake bed, the water at its dry-season level (tanda nol), a sandy shore at
 * the back with a neighbour's stilt house, green hills beyond, and rafts of water hyacinth.
 */
export function buildLake(root: THREE.Group, floorY: number, materials: LimbotoMaterials) {
  const { bed, lake, shore, hill: hillMaterial, leaf: leafMaterial } = materials;
  root.add(place(new THREE.BoxGeometry(6.4, 0.12, 4.6), bed, 0, floorY - 0.06, 0.1));
  const water = place(new THREE.BoxGeometry(6.4, 0.02, 3.6), lake, 0, floorY + lift(0), 0.6);
  water.renderOrder = 2;
  root.add(water, place(new THREE.BoxGeometry(6.4, 0.3, 1.0), shore, 0, floorY + lift(0) - 0.1, -1.7));
  const neighbour = stiltHouse(materials, 0.55, 0.8, 0.56);
  neighbour.position.set(1.9, floorY + lift(0) + 0.05, -1.75);
  root.add(neighbour);
  const placeGreenHill = ([x, z, hillScale]: number[]) => {
    const hill = place(new THREE.SphereGeometry(1, 20, 12), hillMaterial, x, floorY, z);
    hill.scale.set(hillScale * 1.5, hillScale, hillScale * 0.8);
    root.add(hill);
  };
  forEach(
    [
      [-2.6, -3.0, 1.1],
      [-0.6, -3.3, 1.4],
      [1.6, -3.1, 1.2],
      [3.2, -2.8, 0.9],
    ],
    placeGreenHill
  );
  const scatterHyacinthRaft = ([x, z]: number[], index: number) => {
    const placeHyacinthLeaf = (otherIndex: number) => {
      const angle = index * 1.3 + otherIndex * 2.4;
      const leaf = place(
        new THREE.SphereGeometry(0.06, 8, 6),
        leafMaterial,
        x + Math.cos(angle) * (0.06 + (otherIndex % 3) * 0.06),
        floorY + lift(0) + 0.02,
        z + Math.sin(angle) * 0.1
      );
      leaf.scale.set(1, 0.45, 1);
      root.add(leaf);
    };
    forEach(range(6), placeHyacinthLeaf);
  };
  forEach(
    [
      [-1.9, 1.3],
      [0.5, 1.7],
      [2.4, 1.2],
    ],
    scatterHyacinthRaft
  );
}

const setRotationY = ({ rotation }: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
  rotation.y = -0.6;
};

/**
 * Step 6 · the mirror at tanda nol: Nenek Hadija's small mirror leaning on the post, and the reflected level −1/2
 * tied round the post below the water: −(1/2)_ℝ = {p − q : p < 0, q ∉ (1/2)_ℝ} = (−1/2)_ℝ. A dry mark q is mirrored
 * to −q and lowered a little. Origin as the post's.
 */
export function makeMirror(materials: LimbotoMaterials) {
  const { darkTeak, mirror, ribbonRed } = materials;
  const group = new THREE.Group();
  const frame = place(new THREE.BoxGeometry(0.26, 0.2, 0.02), darkTeak, 0.24, lift(0), 0.06);
  const glass = place(new THREE.BoxGeometry(0.22, 0.16, 0.012), mirror, 0.24, lift(0), 0.072);
  forEach([frame, glass], setRotationY);
  const createArrow = (side: number) => {
    const mesh = place(new THREE.ConeGeometry(0.03, 0.08, 10), ribbonRed, 0.42, lift(0) + side * 0.14, 0.1);
    if (side < 0) mesh.rotation.z = Math.PI;
    return mesh;
  };
  const arrows = map([1, -1], createArrow);
  const reflected = ribbon(materials, -1 / 2, fractionText(fraction(-1, 2)), ribbonRed, 0.34);
  const source = card(fractionText(fraction(1, 2)), "#fbf3e2", "#8a1f16", 0.22, 0.14);
  source.position.set(0.66, lift(1 / 2), 0.05);
  group.add(frame, glass, ...arrows, reflected, source);
  return group;
}
