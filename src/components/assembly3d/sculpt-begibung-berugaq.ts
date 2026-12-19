import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { FLOOR_D, FLOOR_H, FLOOR_W, type BegibungMats } from "./sculpt-begibung-mats";

/**
 * The village yard at the foot of Rinjani (not a part): sandy ground, a lumbung rice barn behind, a low stone
 * wall, and a far blue cone of the mountain.
 */
export function buildYard(root: THREE.Group, floorY: number, mats: BegibungMats) {
  const { ground, darkTeak, rattan, stone } = mats;
  root.add(place(new THREE.BoxGeometry(6.4, 0.16, 4.6), ground, 0, floorY - 0.08, 0.2));
  const barn = new THREE.Group();
  forEach([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) => barn.add(place(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), darkTeak, sx * 0.22, 0.27, sz * 0.22)));
  barn.add(place(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 20), darkTeak, 0, 0.56, 0));
  const roof = place(new THREE.SphereGeometry(0.4, 18, 12), rattan, 0, 0.9, 0);
  roof.scale.set(0.9, 1.25, 0.9);
  barn.add(roof);
  barn.position.set(-2.4, floorY, -1.6);
  root.add(barn);
  root.add(...map(range(-3, 4), (i) => place(new THREE.BoxGeometry(0.85, 0.24, 0.2), stone, i * 0.9, floorY + 0.12, -2.0)));
  const rinjani = place(new THREE.ConeGeometry(1.6, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0x8aa6c4, roughness: 1 }), 1.4, floorY + 0.6, -3.4);
  root.add(rinjani);
}

/**
 * Step 1 · the berugaq: a raised teak floor on short legs, six tall posts (the thatch is left off so
 * the feast shows), and a pandan mat with woven rings where the dulang will stand. Origin on the yard; the
 * floor's top is at FLOOR_H.
 */
export function makeBerugaq(mats: BegibungMats) {
  const { teak, darkTeak, pandan, rattan } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(FLOOR_W, 0.06, FLOOR_D), teak, 0, FLOOR_H - 0.03, 0));
  forEach([[-1, -1], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 1]], ([sx, sz]) => {
    group.add(place(new THREE.BoxGeometry(0.08, FLOOR_H, 0.08), darkTeak, (sx * (FLOOR_W - 0.1)) / 2, FLOOR_H / 2, (sz * (FLOOR_D - 0.1)) / 2));
    group.add(place(new THREE.CylinderGeometry(0.035, 0.04, 1.1, 10), darkTeak, (sx * (FLOOR_W - 0.1)) / 2, FLOOR_H + 0.55, (sz * (FLOOR_D - 0.1)) / 2));
  });
  group.add(place(new THREE.CylinderGeometry(0.85, 0.85, 0.012, 48), pandan, 0, FLOOR_H + 0.006, 0));
  forEach(range(1, 4), (k) => {
    const ring = place(new THREE.TorusGeometry(k * 0.26, 0.008, 4, 64), rattan, 0, FLOOR_H + 0.013, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  });
  group.add(place(new THREE.BoxGeometry(0.5, 0.05, 0.22), darkTeak, 0, 0.1, FLOOR_D / 2 + 0.16));
  return group;
}
