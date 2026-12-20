import * as THREE from "three";
import { flatMap, map, range, uniq } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { wideCard } from "./sculpt-wide-card";
import { addAll } from "@/lib/three-add";
import { toNumber } from "@/components/formats/labs/cauchy-rational";
import {
  ABOVE,
  BELOW,
  HALVING,
  TUBE,
  TUNINGS,
  Y,
  around,
  rod,
  stringAngle,
  type SasandoMaterials,
} from "./sculpt-sasando-materials";
import type { CauchyBisectRow } from "@/components/formats/labs/cauchy-bisect";

/** Height on the difference rack for a difference d: a tenth of a tuning step is drawn 0.9 tall. */
const RACK = { gap: 0.11, scale: 0.9, foot: 0.04 };
/**
 * The class tag hangs from the left lip of the leaf's opening, turned to the studio's opening camera. Behind the tube
 * the part handles covered it, and zooming in pushed it out of the picture.
 */
const CLASS_TAG = { text: "[f] = [k] = [g]", paper: "#f4e6c4", ink: "#3b2414", width: 0.5, height: 0.142 };
const CLASS_TAG_AT = { x: -0.456, y: 1.2, z: 0.49 };
const CLASS_TAG_TURN = 0.73;

/**
 * Step 4 · Ita's tunings 2; 1,5; 1,42; 1,415; … as teal bridges on the right strings, and beside the tube a rack
 * of red cords, one per turn n, each as long as Ita's lead k(n) − f(n) = 1/10ⁿ: 1, 1/10, 1/100, … — it tends to 0.
 * Origin under the tube; the rack stands in front, to the right.
 */
export function makeAbove(materials: SasandoMaterials) {
  const { above, teak, cord } = materials;
  const createBridge = (tuningIndex: number) => {
    const angle = stringAngle(tuningIndex, 1);
    const mesh = place(new THREE.BoxGeometry(0.035, 0.03, 0.03), above, 0, 0, 0);
    mesh.position.copy(around(angle, TUBE.radius + 0.014, Y(ABOVE[tuningIndex])));
    mesh.rotation.y = angle;
    return mesh;
  };
  const bridges = map(range(TUNINGS), createBridge);
  const plank = place(new THREE.BoxGeometry(RACK.gap * TUNINGS + 0.06, 0.03, 0.1), teak, 0, 0.015, 0);
  const createCord = (tuningIndex: number) => {
    const height = Math.max(0.006, (ABOVE[tuningIndex] - BELOW[tuningIndex]) * RACK.scale);
    return place(
      new THREE.BoxGeometry(0.035, height, 0.035),
      cord,
      (tuningIndex - (TUNINGS - 1) / 2) * RACK.gap,
      0.03 + height / 2,
      0
    );
  };
  const cords = map(range(TUNINGS), createCord);
  const rack = addAll(new THREE.Group(), plank, ...cords);
  rack.position.set(0.75, 0, 0.55);
  rack.rotation.y = 0.35;
  return addAll(new THREE.Group(), ...bridges, rack);
}

/**
 * Step 5 · the lontar resonator, folded into a curved fan open at the front: it takes every tuning of one note,
 * Bapa Lodo's f, Ita's k and Om Dami's g alike. The tag on its lip reads [f] = [k] = [g], one class, one real number.
 */
export function makeResonator(materials: SasandoMaterials) {
  const { lontar, rattan } = materials;
  const leaf = new THREE.SphereGeometry(1, 40, 18, 0.72 * Math.PI, 1.56 * Math.PI, 0.18 * Math.PI, 0.7 * Math.PI);
  const fan = place(leaf, lontar, 0, (TUBE.y0 + TUBE.y1) / 2, 0);
  fan.scale.set(0.5, 0.82, 0.42);
  const createRib = (index: number) => {
    const angle = 0.72 * Math.PI + ((index + 0.5) / 9) * 1.56 * Math.PI;
    return rod(around(angle, 0.12, TUBE.y0 + 0.05), around(angle, 0.5, (TUBE.y0 + TUBE.y1) / 2), 0.006, rattan);
  };
  const ribs = map(range(9), createRib);
  const { text, paper, ink, width, height } = CLASS_TAG;
  const { x, y, z } = CLASS_TAG_AT;
  const tag = wideCard(text, paper, ink, width, height);
  tag.position.set(x, y, z);
  tag.rotation.y = CLASS_TAG_TURN;
  return addAll(new THREE.Group(), fan, ...ribs, tag);
}

/** A cone pointing at the rail from the right (towards −x), at the height of tuning v. */
const pointer = (tuning: number, material: THREE.Material) =>
  place(new THREE.ConeGeometry(0.035, 0.1, 12), material, 0.07, Y(tuning), 0).rotateZ(Math.PI / 2);

const readUpperBound = ({ upper }: CauchyBisectRow) => toNumber(upper);
const readLowerBound = ({ lower }: CauchyBisectRow) => toNumber(lower);

/**
 * Step 6 · Ita's halving rail: a slat beside the tube with a teal pointer coming down from 2 (above, like her
 * tunings) and an amber one coming up from 1 (below, like Bapa Lodo's). Faint rings mark where they stood at earlier turns (1 → 5/4 → 11/8 and 2 → 3/2 → 23/16); the solid
 * pair is turn 4, 1/16 apart, and the gold bead between them is √2, the least upper bound of {x : x² < 2}.
 */
export function makeHalving(materials: SasandoMaterials) {
  const { darkTeak, gold, ghostAbove, ghostBelow, above, below } = materials;
  const slat = place(new THREE.BoxGeometry(0.04, Y(2.05) - Y(0.95), 0.04), darkTeak, 0, (Y(2.05) + Y(0.95)) / 2, 0);
  const foot = place(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 20), darkTeak, 0, 0.02, 0);
  const pole = place(new THREE.CylinderGeometry(0.012, 0.012, Y(0.95), 8), darkTeak, 0, Y(0.95) / 2, 0);
  const placeIndex = (index: number) =>
    place(new THREE.BoxGeometry(0.03, 0.006, 0.05), gold, -0.03, Y(1 + index / 10), 0);
  const ticks = map(range(11), placeIndex);
  const last = HALVING[HALVING.length - 1];
  const ghostAt = (values: number[], material: THREE.Material) => {
    const rotateXTuning = (tuning: number) =>
      place(new THREE.TorusGeometry(0.04, 0.008, 6, 20), material, 0, Y(tuning), 0).rotateX(Math.PI / 2);
    return map(uniq(values), rotateXTuning);
  };
  const earlier = HALVING.slice(0, -1);
  const ghosts = flatMap([
    ghostAt(map(earlier, readUpperBound), ghostAbove),
    ghostAt(map(earlier, readLowerBound), ghostBelow),
  ]);
  const bead = place(new THREE.SphereGeometry(0.028, 16, 12), gold, 0, Y(Math.SQRT2), 0);
  return addAll(
    new THREE.Group(),
    slat,
    foot,
    pole,
    ...ticks,
    ...ghosts,
    pointer(toNumber(last.upper), above),
    pointer(toNumber(last.lower), below),
    bead
  );
}
