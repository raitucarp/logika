import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { RIDGE, makeKinHouse, makeKinPallet, type KinMaterials } from "./sculpt-kin-house";

const BASE = 0.05;
const top = (x: number, z = 0) => new THREE.Vector3(x, BASE + RIDGE, z);

/** Stands houses on the pallet at the given x positions (each facing front). */
function standHouses(group: THREE.Group, materials: KinMaterials, xValues: number[], roofs: THREE.Material[]) {
  const placeKinHouse = (x: number, index: number) => {
    const otherGroup = makeKinHouse(materials, roofs[index % roofs.length]);
    otherGroup.position.set(x, BASE, 0);
    group.add(otherGroup);
  };
  forEach(xValues, placeKinHouse);
}

/** Step 1 · reflexive: two houses, each with a kin rope that leaves its ridge and comes back, ⟨x, x⟩. */
export function makeLoopHouses(materials: KinMaterials) {
  const { ikatNila, ikatKunyit, ribbonTeal, ribbonCoral } = materials;
  const group = new THREE.Group();
  group.add(makeKinPallet(materials, 1.0, 0.55));
  standHouses(group, materials, [-0.26, 0.26], [ikatNila, ikatKunyit]);
  group.add(loopRibbon(top(-0.32), new THREE.Vector3(-0.6, 0, 0.3), ribbonTeal, 0.26));
  group.add(loopRibbon(top(0.32), new THREE.Vector3(0.6, 0, 0.3), ribbonCoral, 0.26));
  return group;
}

/** Step 2 · symmetric: a bamboo footbridge between two Mengkudu houses with a rope each way, ⟨x, y⟩ and ⟨y, x⟩. */
export function makeTwoWayTitian(materials: KinMaterials) {
  const { ikatMengkudu, rattan, ribbonCoral, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(makeKinPallet(materials, 1.3, 0.5));
  const ends = [-0.42, 0.42];
  standHouses(group, materials, ends, [ikatMengkudu, ikatMengkudu]);
  const createSlat = (x: number) => {
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), rattan);
    slat.rotation.x = Math.PI / 2;
    slat.position.set(x, BASE + 0.2, 0);
    return slat;
  };
  const slats = map([-0.15, -0.05, 0.05, 0.15], createSlat);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), rattan);
  rail.position.set(0, BASE + 0.21, 0.07);
  group.add(...slats, rail);
  group.add(arcRibbon(top(ends[0]), top(ends[1]), ribbonCoral, 0.34, 0.12));
  group.add(arcRibbon(top(ends[1]), top(ends[0]), ribbonTeal, 0.34, 0.12));
  return group;
}

/** Step 3 · transitive: three Nila houses (Bhoki, Meze, Dopo); x→y and y→z earn the long gold shortcut x→z. */
export function makeShortcutTrio(materials: KinMaterials) {
  const { ikatNila, ribbonTeal, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(makeKinPallet(materials, 1.25, 0.6));
  const xValues = [-0.42, 0, 0.42];
  const zValues = [0.08, -0.12, 0.08];
  const placeTrioHouse = (x: number, index: number) => {
    const otherGroup = makeKinHouse(materials, ikatNila);
    otherGroup.position.set(x, BASE, zValues[index]);
    otherGroup.scale.setScalar(0.85);
    group.add(otherGroup);
  };
  forEach(xValues, placeTrioHouse);
  const peak = (index: number) => new THREE.Vector3(xValues[index], BASE + RIDGE * 0.85, zValues[index]);
  group.add(arcRibbon(peak(0), peak(1), ribbonTeal, 0.16, 0.05), arcRibbon(peak(1), peak(2), ribbonTeal, 0.16, 0.05));
  group.add(arcRibbon(peak(0), peak(2), ribbonGold, 0.5, 0.06));
  return group;
}
