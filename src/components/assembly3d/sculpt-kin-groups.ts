import * as THREE from "three";
import { flatMap, map, times } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { makeKinHouse, makeKinPallet, type KinMaterials } from "./sculpt-kin-house";

const woeDyes = ({ ikatNila, ikatMengkudu, ikatKunyit }: KinMaterials) => [ikatNila, ikatMengkudu, ikatKunyit];

/** Step 4 · kin groups: three ikat spreads that never touch, holding 4, 3 and 2 houses = the classes [x]. */
export function makeKinMaterials(materials: KinMaterials) {
  const group = new THREE.Group();
  const dyes = woeDyes(materials);
  const createKinGroup = (count: number, index: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 3;
    const vector = new THREE.Vector3(Math.cos(angle) * 0.42, 0, Math.sin(angle) * 0.42);
    const spread = place(new THREE.CylinderGeometry(0.31, 0.31, 0.025, 36), dyes[index], vector.x, 0.0125, vector.z);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 8, 40), materials.gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(vector.x, 0.026, vector.z);
    const createHouse = (otherIndex: number) => {
      const houseAngle = (otherIndex * 2 * Math.PI) / count + index;
      const group = makeKinHouse(materials, dyes[index]);
      group.scale.setScalar(0.48);
      group.position.set(vector.x + Math.cos(houseAngle) * 0.16, 0.025, vector.z + Math.sin(houseAngle) * 0.16);
      group.rotation.y = -houseAngle;
      return group;
    };
    const houses = times(count, createHouse);
    return [spread, rim, ...houses];
  };
  group.add(...flatMap([4, 3, 2], createKinGroup));
  return group;
}

/** One ngadhu: a carved forked post under a thatch parasol, bound with its woe's rope, beside a little bhaga. */
function makeNgadhu(materials: KinMaterials, dye: THREE.Material) {
  const { plank, thatch } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.028, 0.036, 0.5, 10), plank, 0, 0.275, 0));
  group.add(place(new THREE.ConeGeometry(0.2, 0.2, 14), thatch, 0, 0.62, 0));
  const rope = place(new THREE.TorusGeometry(0.042, 0.014, 8, 20), dye, 0, 0.3, 0);
  rope.rotation.x = Math.PI / 2;
  const bhagaRoof = place(new THREE.ConeGeometry(0.08, 0.14, 4), thatch, 0.14, 0.16, 0.06);
  bhagaRoof.rotation.y = Math.PI / 4;
  group.add(rope, place(new THREE.BoxGeometry(0.1, 0.07, 0.08), plank, 0.14, 0.06, 0.06), bhagaRoof);
  return group;
}

/** Step 5 · the quotient A/R: three ngadhu on a stone terrace, one per woe, whatever the house count. */
export function makeNgadhuRow(materials: KinMaterials) {
  const group = new THREE.Group();
  group.add(makeKinPallet(materials, 1.2, 0.5));
  const createGroup = (dye: THREE.MeshPhysicalMaterial, index: number) => {
    const group = makeNgadhu(materials, dye);
    group.position.set(-0.4 + index * 0.4, 0.05, 0);
    return group;
  };
  group.add(...map(woeDyes(materials), createGroup));
  return group;
}

/**
 * Step 6 · same remainder: three clay water jars for the turns at the spring (Nila, Mengkudu, Kunyit), each
 * with the notched day-sticks whose number leaves its remainder on division by 3 (0, 3, 6 · 1, 4, 7 · 2, 5, 8).
 */
export function makeWaterTurnJars(materials: KinMaterials) {
  const { clay, rattan } = materials;
  const group = new THREE.Group();
  group.add(makeKinPallet(materials, 1.2, 0.55));
  const createWaterTurnJar = (dye: THREE.MeshPhysicalMaterial, index: number) => {
    const x = -0.38 + index * 0.38;
    const jar = place(new THREE.SphereGeometry(0.13, 20, 16), clay, x, 0.17, -0.05);
    jar.scale.set(1, 1.1, 1);
    const neck = place(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 16), clay, x, 0.32, -0.05);
    const band = place(new THREE.TorusGeometry(0.128, 0.014, 8, 28), dye, x, 0.19, -0.05);
    band.rotation.x = Math.PI / 2;
    const createStick = (index: number) => {
      const mesh = place(
        new THREE.CylinderGeometry(0.012, 0.012, 0.18 + index * 0.03, 6),
        rattan,
        x - 0.06 + index * 0.06,
        0.14 + index * 0.015,
        0.15
      );
      mesh.rotation.x = -0.25;
      return mesh;
    };
    const sticks = times(3, createStick);
    return [jar, neck, band, ...sticks];
  };
  group.add(...flatMap(woeDyes(materials), createWaterTurnJar));
  return group;
}
