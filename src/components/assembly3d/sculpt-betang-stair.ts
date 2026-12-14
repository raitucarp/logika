import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { BASE_Y, FLOOR_Y, type BetangMats } from "./sculpt-betang-mats";

/** Where the notched log rests on the bank, and where it meets the gallery at door 0. */
export const STAIR_FOOT = new THREE.Vector3(0, BASE_Y, 1.45);
export const STAIR_TOP = new THREE.Vector3(0, FLOOR_Y, 0.62);

/** A small person: a body in sarong or shirt colour, a head with hair; seated folds the legs forward. */
export function figure(mats: BetangMats, cloth: THREE.Material, hair: number, seated: boolean) {
  const g = new THREE.Group();
  const trousers = new THREE.MeshStandardMaterial({ color: 0x2b2b33, roughness: 0.8 });
  forEach([-1, 1], (s) => {
    const leg = place(new THREE.BoxGeometry(0.035, 0.15, 0.04), trousers, s * 0.03, 0.075, 0);
    if (seated) {
      leg.rotation.x = -Math.PI / 2;
      leg.position.set(s * 0.03, 0.02, 0.07);
    }
    g.add(leg);
  });
  const hip = seated ? 0.02 : 0.15;
  g.add(place(new THREE.BoxGeometry(0.11, 0.15, 0.07), cloth, 0, hip + 0.075, 0));
  g.add(place(new THREE.SphereGeometry(0.048, 14, 10), mats.skin, 0, hip + 0.2, 0));
  g.add(place(new THREE.SphereGeometry(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }), 0, hip + 0.21, -0.004));
  return g;
}

/**
 * Step 3 · the staircase at door 0: a notched ironwood log from the bank up to the gallery, the place where
 * every roll call begins. Tambi Ruhui sits at its head beside a small gong, keeper of the order.
 */
export function makeStairHead(mats: BetangMats) {
  const g = new THREE.Group();
  g.add(rod(mats.ulin, STAIR_FOOT, STAIR_TOP, 0.06));
  forEach(
    map(range(1, 6), (k) => STAIR_FOOT.clone().lerp(STAIR_TOP, k / 6)),
    (p) => g.add(place(new THREE.BoxGeometry(0.15, 0.022, 0.06), mats.darkTeak, p.x, p.y + 0.045, p.z))
  );
  const elder = figure(mats, mats.clothCoral, 0xd8d4cc, true);
  elder.position.set(-0.32, FLOOR_Y, 0.42);
  elder.rotation.y = 0.4;
  g.add(elder);
  const stand = new THREE.Group();
  stand.add(place(new THREE.BoxGeometry(0.02, 0.26, 0.02), mats.ulin, -0.09, 0.13, 0), place(new THREE.BoxGeometry(0.02, 0.26, 0.02), mats.ulin, 0.09, 0.13, 0));
  stand.add(place(new THREE.BoxGeometry(0.2, 0.02, 0.02), mats.ulin, 0, 0.26, 0));
  const gong = place(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 24), mats.gold, 0, 0.16, 0);
  gong.rotation.x = Math.PI / 2;
  stand.add(gong, place(new THREE.SphereGeometry(0.018, 10, 8), mats.gold, 0, 0.16, 0.012));
  stand.position.set(-0.55, FLOOR_Y, 0.3);
  stand.rotation.y = 0.3;
  g.add(stand);
  return g;
}
