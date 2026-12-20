import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { belanga, cord, palung, sagoLog, type SagoMaterials } from "./sculpt-sago-materials";

/** A small clay sempe bowl of papeda. */
function sempe(materials: SagoMaterials) {
  const { clay, papeda } = materials;
  const group = new THREE.Group();
  const bowl = place(new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), clay, 0, 0.07, 0);
  group.add(bowl, place(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 14), papeda, 0, 0.062, 0));
  return group;
}

/** A pandan mat with `n` sempe bowls in rows of four, and a tally of `sticks` reed sticks at its edge. */
function feastMaterial(materials: SagoMaterials, bowlCount: number, sticks: number, x: number) {
  const { rattan, bamboo } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.78, 0.02, 0.5), rattan, 0, 0.01, 0));
  const placeSempeBowl = (index: number) => {
    const otherGroup = sempe(materials);
    otherGroup.position.set(-0.27 + (index % 4) * 0.18, 0.02, -0.1 + Math.floor(index / 4) * 0.2);
    group.add(otherGroup);
  };
  forEach(range(bowlCount), placeSempeBowl);
  const placeTallyStick = (stickIndex: number) => {
    const mesh = place(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), bamboo, -0.3 + stickIndex * 0.05, 0.03, 0.2);
    mesh.rotation.x = Math.PI / 2;
    group.add(mesh);
  };
  forEach(range(sticks), placeTallyStick);
  group.position.x = x;
  return group;
}

/**
 * Step 5 · order matters: two mats for three guest villages. On Mama Ruth's mat, g ∘ f: add the host village,
 * then two sempe each, 2(3 + 1) = 8 bowls. On Nelson's, f ∘ g: two each first, then one more, 2 · 3 + 1 = 7.
 */
export function makeTwoMaterials(materials: SagoMaterials) {
  const group = new THREE.Group();
  group.add(feastMaterial(materials, 8, 4, -0.44), feastMaterial(materials, 7, 3, 0.44));
  const marker = place(new THREE.SphereGeometry(0.035, 12, 8), materials.gold, -0.44, 0.06, 0.24);
  group.add(marker);
  return group;
}

/**
 * Step 6 · what carries over: the two families' line. Trunks m, t each get a trough of their own (f injective)
 * and each trough its own pot (g injective), so no two walks meet: g ∘ f is injective. The third pot w stays
 * cold and empty, so g ∘ f is not surjective; injective links guarantee no mixing, not that nothing is empty.
 */
export function makeTwoFamilies(materials: SagoMaterials) {
  const { ribbonTeal, ribbonCoral } = materials;
  const group = new THREE.Group();
  const zValues = [-0.32, 0, 0.32];
  const createLog = (z: number) => {
    const log = sagoLog(materials, 0.3, 0.06);
    log.position.set(-0.5, 0.06, z);
    return log;
  };
  const logs = map([-0.16, 0.16], createLog);
  const createTrough = (z: number) => {
    const group = palung(materials);
    group.scale.setScalar(0.7);
    group.position.set(0, 0, z);
    return group;
  };
  const troughs = map(zValues, createTrough);
  const createPot = (z: number, index: number) => {
    const pot = belanga(materials, index < 2);
    pot.scale.setScalar(0.7);
    pot.position.set(0.5, 0, z);
    return pot;
  };
  const pots = map(zValues, createPot);
  group.add(...logs, ...troughs, ...pots);
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const tieTroughToPot = (z: number) => cord(ribbonCoral, at(0.18, 0.13, z), at(0.4, 0.2, z), 0.1);
  group.add(
    cord(ribbonTeal, at(-0.35, 0.1, -0.16), at(-0.18, 0.13, zValues[0]), 0.1),
    cord(ribbonTeal, at(-0.35, 0.1, 0.16), at(-0.18, 0.13, zValues[1]), 0.1),
    ...map(zValues, tieTroughToPot)
  );
  return group;
}
