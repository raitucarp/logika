import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { RIDGE, makeKinHouse, makeKinPallet, type KinMats } from "./sculpt-kin-house";

const BASE = 0.05;
const top = (x: number, z = 0) => new THREE.Vector3(x, BASE + RIDGE, z);

/** Stands houses on the pallet at the given x positions (each facing front). */
function standHouses(g: THREE.Group, mats: KinMats, xs: number[], roofs: THREE.Material[]) {
  forEach(xs, (x, i) => {
    const h = makeKinHouse(mats, roofs[i % roofs.length]);
    h.position.set(x, BASE, 0);
    g.add(h);
  });
}

/** Step 1 · reflexive: two houses, each with a kin rope that leaves its ridge and comes back, ⟨x, x⟩. */
export function makeLoopHouses(mats: KinMats) {
  const g = new THREE.Group();
  g.add(makeKinPallet(mats, 1.0, 0.55));
  standHouses(g, mats, [-0.26, 0.26], [mats.ikatNila, mats.ikatKunyit]);
  g.add(loopRibbon(top(-0.32), new THREE.Vector3(-0.6, 0, 0.3), mats.ribbonTeal, 0.26));
  g.add(loopRibbon(top(0.32), new THREE.Vector3(0.6, 0, 0.3), mats.ribbonCoral, 0.26));
  return g;
}

/** Step 2 · symmetric: a bamboo footbridge between two Mengkudu houses with a rope each way, ⟨x, y⟩ and ⟨y, x⟩. */
export function makeTwoWayTitian(mats: KinMats) {
  const g = new THREE.Group();
  g.add(makeKinPallet(mats, 1.3, 0.5));
  const ends = [-0.42, 0.42];
  standHouses(g, mats, ends, [mats.ikatMengkudu, mats.ikatMengkudu]);
  const slats = map([-0.15, -0.05, 0.05, 0.15], (x) => {
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), mats.rattan);
    slat.rotation.x = Math.PI / 2;
    slat.position.set(x, BASE + 0.2, 0);
    return slat;
  });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), mats.rattan);
  rail.position.set(0, BASE + 0.21, 0.07);
  g.add(...slats, rail);
  g.add(arcRibbon(top(ends[0]), top(ends[1]), mats.ribbonCoral, 0.34, 0.12));
  g.add(arcRibbon(top(ends[1]), top(ends[0]), mats.ribbonTeal, 0.34, 0.12));
  return g;
}

/** Step 3 · transitive: three Nila houses (Bhoki, Meze, Dopo); x→y and y→z earn the long gold shortcut x→z. */
export function makeShortcutTrio(mats: KinMats) {
  const g = new THREE.Group();
  g.add(makeKinPallet(mats, 1.25, 0.6));
  const xs = [-0.42, 0, 0.42];
  const zs = [0.08, -0.12, 0.08];
  forEach(xs, (x, i) => {
    const h = makeKinHouse(mats, mats.ikatNila);
    h.position.set(x, BASE, zs[i]);
    h.scale.setScalar(0.85);
    g.add(h);
  });
  const peak = (i: number) => new THREE.Vector3(xs[i], BASE + RIDGE * 0.85, zs[i]);
  g.add(arcRibbon(peak(0), peak(1), mats.ribbonTeal, 0.16, 0.05), arcRibbon(peak(1), peak(2), mats.ribbonTeal, 0.16, 0.05));
  g.add(arcRibbon(peak(0), peak(2), mats.ribbonGold, 0.5, 0.06));
  return g;
}
