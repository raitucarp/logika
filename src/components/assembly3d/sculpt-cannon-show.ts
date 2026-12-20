import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { inSet } from "@/components/formats/labs/red-math";
import {
  AXIS_Y,
  COUNT,
  DECK_HEIGHT,
  LOG_RADIUS,
  TILT,
  cannonX,
  muzzleOf,
  type CannonMaterials,
} from "./sculpt-cannon-materials";

const isEvenCannon = (index: number) => inSet({ kind: "evens" }, index);

/** The set played on the cannons: the positive even numbers, so cannons 2, 4, 6 fire (pattern 010101…). */
const EVENS = filter(range(1, COUNT + 1), isEvenCannon);

/** Step 3 · Iman's set Z = {2, 4, 6, …}: a yellow ribbon tied round each cannon whose number is in Z. */
export function makeRibbons(materials: CannonMaterials) {
  const { ribbonGold } = materials;
  const group = new THREE.Group();
  const tieCannonRibbon = (even: number) => {
    const knot = new THREE.Group();
    knot.add(place(new THREE.TorusGeometry(LOG_RADIUS + 0.018, 0.02, 6, 20), ribbonGold, 0, 0, 0));
    const createTail = (side: number) => {
      const tail = place(new THREE.BoxGeometry(0.03, 0.16, 0.006), ribbonGold, side * 0.03, -LOG_RADIUS - 0.08, 0.01);
      tail.rotation.z = side * 0.25;
      return tail;
    };
    knot.add(...map([-1, 1], createTail));
    knot.rotation.x = TILT;
    knot.position.set(cannonX(even), DECK_HEIGHT + AXIS_Y + Math.sin(TILT) * 0.12, -Math.cos(TILT) * 0.12);
    group.add(knot);
  };
  forEach(EVENS, tieCannonRibbon);
  return group;
}

/** Step 4 · the volley f(Z) = 010101…: light, a rising plume of smoke and a ring of sound at the mouths of cannons 2, 4, 6. */
export function makeVolley(materials: CannonMaterials) {
  const { flame, smoke, ring: ringMaterial } = materials;
  const group = new THREE.Group();
  const fireCannonVolley = (even: number) => {
    const vector = muzzleOf(even).add(new THREE.Vector3(0, DECK_HEIGHT, 0));
    group.add(place(new THREE.SphereGeometry(0.09, 16, 12), flame, vector.x, vector.y + 0.02, vector.z - 0.06));
    const placeSmokePuff = (index: number) =>
      place(
        new THREE.SphereGeometry(0.07 + index * 0.035, 12, 10),
        smoke,
        vector.x + (index - 1) * 0.04,
        vector.y + 0.12 + index * 0.13,
        vector.z - 0.1 - index * 0.06
      );
    group.add(...map(range(3), placeSmokePuff));
    const ring = place(
      new THREE.TorusGeometry(0.2, 0.01, 6, 36),
      ringMaterial,
      vector.x,
      vector.y + 0.03,
      vector.z - 0.12
    );
    ring.rotation.x = TILT;
    group.add(ring);
  };
  forEach(EVENS, fireCannonVolley);
  return group;
}
