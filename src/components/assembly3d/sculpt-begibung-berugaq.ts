import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { FLOOR_DEPTH, FLOOR_HEIGHT, FLOOR_WIDTH, type BegibungMaterials } from "./sculpt-begibung-materials";

/**
 * The village yard at the foot of Rinjani (not a part): sandy ground, a lumbung rice barn behind, a low stone
 * wall, and a far blue cone of the mountain.
 */
export function buildYard(root: THREE.Group, floorY: number, materials: BegibungMaterials) {
  const { ground, darkTeak, rattan, stone } = materials;
  root.add(place(new THREE.BoxGeometry(6.4, 0.16, 4.6), ground, 0, floorY - 0.08, 0.2));
  const barn = new THREE.Group();
  const addBarn = ([screenX, size]: number[]) =>
    barn.add(place(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), darkTeak, screenX * 0.22, 0.27, size * 0.22));
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    addBarn
  );
  barn.add(place(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 20), darkTeak, 0, 0.56, 0));
  const roof = place(new THREE.SphereGeometry(0.4, 18, 12), rattan, 0, 0.9, 0);
  roof.scale.set(0.9, 1.25, 0.9);
  barn.add(roof);
  barn.position.set(-2.4, floorY, -1.6);
  root.add(barn);
  const placeIndex = (index: number) =>
    place(new THREE.BoxGeometry(0.85, 0.24, 0.2), stone, index * 0.9, floorY + 0.12, -2.0);
  root.add(...map(range(-3, 4), placeIndex));
  const rinjani = place(
    new THREE.ConeGeometry(1.6, 1.2, 24),
    new THREE.MeshStandardMaterial({ color: 0x8aa6c4, roughness: 1 }),
    1.4,
    floorY + 0.6,
    -3.4
  );
  root.add(rinjani);
}

/**
 * Step 1 · the berugaq: a raised teak floor on short legs, six tall posts (the thatch is left off so
 * the feast shows), and a pandan mat with woven rings where the dulang will stand. Origin on the yard; the
 * floor's top is at FLOOR_H.
 */
export function makeBerugaq(materials: BegibungMaterials) {
  const { teak, darkTeak, pandan, rattan } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(FLOOR_WIDTH, 0.06, FLOOR_DEPTH), teak, 0, FLOOR_HEIGHT - 0.03, 0));
  const placeBerugaqPost = ([screenX, size]: number[]) => {
    group.add(
      place(
        new THREE.BoxGeometry(0.08, FLOOR_HEIGHT, 0.08),
        darkTeak,
        (screenX * (FLOOR_WIDTH - 0.1)) / 2,
        FLOOR_HEIGHT / 2,
        (size * (FLOOR_DEPTH - 0.1)) / 2
      )
    );
    group.add(
      place(
        new THREE.CylinderGeometry(0.035, 0.04, 1.1, 10),
        darkTeak,
        (screenX * (FLOOR_WIDTH - 0.1)) / 2,
        FLOOR_HEIGHT + 0.55,
        (size * (FLOOR_DEPTH - 0.1)) / 2
      )
    );
  };
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 1],
    ],
    placeBerugaqPost
  );
  group.add(place(new THREE.CylinderGeometry(0.85, 0.85, 0.012, 48), pandan, 0, FLOOR_HEIGHT + 0.006, 0));
  const placeWovenRing = (index: number) => {
    const ring = place(new THREE.TorusGeometry(index * 0.26, 0.008, 4, 64), rattan, 0, FLOOR_HEIGHT + 0.013, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  };
  forEach(range(1, 4), placeWovenRing);
  group.add(place(new THREE.BoxGeometry(0.5, 0.05, 0.22), darkTeak, 0, 0.1, FLOOR_DEPTH / 2 + 0.16));
  return group;
}
