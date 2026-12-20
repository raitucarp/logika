import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import { floorSquareRoot2 } from "@/components/formats/labs/real-line-math";
import { TAG, type TongkonanMaterials } from "./sculpt-tongkonan-materials";

type Index = 0 | 1;

/** The measuring panel has side S (one unit); the ruler is marked every 1/D and reaches REACH units. */
const UNIT_SIDE = 0.8;
const DIVISIONS = 10;
const REACH = 1.6;
const TOP = 0.32;
const DIRECTION = new THREE.Vector3(1, 0, -1).normalize();
const ACROSS = new THREE.Vector3(1, 0, 1).normalize();
const START = new THREE.Vector3(-UNIT_SIDE / 2, 0, UNIT_SIDE / 2);
const along = (distance: number, off: number, y: number) =>
  START.clone()
    .addScaledVector(DIRECTION, distance * UNIT_SIDE)
    .addScaledVector(ACROSS, off)
    .setY(y);
const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? first : greatestCommonDivisor(second, first % second);
const reduced = (numerator: number) =>
  `${numerator / greatestCommonDivisor(numerator, DIVISIONS)}/${DIVISIONS / greatestCommonDivisor(numerator, DIVISIONS)}`;

/** A bar from a to b. */
function bar(firstVector: THREE.Vector3, secondVector: THREE.Vector3, thickness: number, material: THREE.Material) {
  const mesh = place(
    new THREE.BoxGeometry(thickness, thickness, firstVector.distanceTo(secondVector)),
    material,
    (firstVector.x + secondVector.x) / 2,
    (firstVector.y + secondVector.y) / 2,
    (firstVector.z + secondVector.z) / 2
  );
  mesh.lookAt(secondVector);
  return mesh;
}

const createPlate = (tickNumber: number, index: Index) => {
  const plate = card(reduced(tickNumber), "#f4e6c4", "#8a1f16", TAG.width, TAG.height);
  plate.position.copy(along(tickNumber / DIVISIONS + (index === 0 ? -0.2 : 0.2), 0.3, TOP + 0.1));
  return plate;
};

/**
 * Step 6 · Ambe Tandi's measuring bench: a carved panel of side 1 on a trestle, a bamboo batten laid on its
 * diagonal (length √2), and a bamboo ruler beside it marked in tenths. The batten ends between 14/10 = 7/5 and
 * 15/10 = 3/2, which carry red marks and plates: 7² = 49 < 50 = 2·5², 3² = 9 > 8 = 2·2². Origin on the yard under
 * the panel's centre.
 */
export function makeMeasure(materials: TongkonanMaterials) {
  const { darkTeak, carvedFirst, bamboo, hot, ink } = materials;
  const group = new THREE.Group();
  const addLegZ = (legZ: number) =>
    group.add(place(new THREE.BoxGeometry(0.75, TOP - 0.03, 0.05), darkTeak, 0, (TOP - 0.03) / 2, legZ));
  forEach([-0.26, 0.26], addLegZ);
  group.add(place(new THREE.BoxGeometry(UNIT_SIDE, 0.04, UNIT_SIDE), carvedFirst, 0, TOP - 0.01, 0));
  const batten = place(new THREE.CylinderGeometry(0.018, 0.018, Math.SQRT2 * UNIT_SIDE, 12), bamboo, 0, 0, 0);
  batten.position.copy(along(Math.SQRT2 / 2, 0, TOP + 0.03));
  batten.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIRECTION);
  const strip = bar(along(0, 0.09, TOP + 0.016), along(REACH, 0.09, TOP + 0.016), 0.06, bamboo);
  strip.scale.set(1, 0.25, 1);
  const lowerTick = floorSquareRoot2(DIVISIONS);
  const createRulerTick = (index: number) => {
    const isBracketing = index === lowerTick || index === lowerTick + 1;
    const tickEnd = index % 5 === 0 ? 0.13 : 0.1;
    const tickWidth = isBracketing ? 0.012 : 0.007;
    return bar(
      along(index / DIVISIONS, 0.06, TOP + 0.026),
      along(index / DIVISIONS, tickEnd, TOP + 0.026),
      tickWidth,
      isBracketing ? hot : ink
    );
  };
  const ticks = map(range(0, REACH * DIVISIONS + 1), createRulerTick);
  const plates = map([lowerTick, lowerTick + 1], createPlate);
  group.add(batten, strip, ...ticks, ...plates);
  return group;
}
