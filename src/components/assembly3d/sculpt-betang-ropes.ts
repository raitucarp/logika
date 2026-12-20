import * as THREE from "three";
import { filter, forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { numberStrip, type BetangMaterials } from "./sculpt-betang-materials";

/** Tingang's hurried call of the garantung keepers: some doors were knotted twice. */
const RAW = [9, 4, 9, 1, 4, 25, 16, 9];
const KNOT_GAP = 0.13;
const SPAN = 1.25;

interface Knot {
  readonly door: number;
  readonly isFresh: boolean;
}

const createRawKnot = (door: number, callIndex: number) => {
  const isFresh = RAW.indexOf(door) === callIndex;
  return { door, isFresh };
};

/** Each knot of the hurried rope: its door and whether that door is knotted here for the first time. */
const RAW_KNOTS: readonly Knot[] = map(RAW, createRawKnot);
/** The clean rope keeps only the first knot of every door. */
const CLEAN_KNOTS = filter(RAW_KNOTS, "isFresh");

const formatKnotDoor = ({ door }: Knot) => String(door);

/** A rattan rope stretched between the posts at height y, with a knot per call: tight for a first call, a loose loop for a repeat. */
function rope(materials: BetangMaterials, y: number, knots: readonly Knot[], knotMaterial: THREE.Material) {
  const { rattan, ribbonCoral } = materials;
  const group = new THREE.Group();
  group.add(rod(rattan, new THREE.Vector3(-SPAN / 2, y, 0), new THREE.Vector3(SPAN / 2, y, 0), 0.008));
  const x0 = -((knots.length - 1) * KNOT_GAP) / 2;
  const tieRollCallKnot = ({ isFresh }: Knot, index: number) => {
    const x = x0 + index * KNOT_GAP;
    if (isFresh) {
      group.add(place(new THREE.SphereGeometry(0.026, 12, 10), knotMaterial, x, y, 0));
      return;
    }
    const loop = place(new THREE.TorusGeometry(0.03, 0.006, 6, 16), ribbonCoral, x, y - 0.028, 0);
    group.add(loop);
  };
  forEach(knots, tieRollCallKnot);
  const tags = numberStrip(map(knots, formatKnotDoor), "#fdf3dc", "#3b2a1e", KNOT_GAP, 0.07);
  tags.position.set(0, y - 0.1, 0);
  group.add(tags);
  return group;
}

/**
 * Step 6 · Tambi Ruhui's ropes on a rack by the bank: above, the hurried rope 9, 4, 9, 1, 4, 25, 16, 9 with
 * its repeated knots worked loose; below, the clean rope 9, 4, 1, 25, 16: one knot per family, one family per
 * knot, a bijection from {1, …, 5} to the garantung keepers.
 */
export function makeKnotRopes(materials: BetangMaterials) {
  const { ulin, rattan, ribbonTeal } = materials;
  const group = new THREE.Group();
  const addSide = (side: number) =>
    group.add(place(new THREE.BoxGeometry(0.05, 0.9, 0.05), ulin, side * (SPAN / 2 + 0.03), 0.45, 0));
  forEach([-1, 1], addSide);
  group.add(place(new THREE.BoxGeometry(SPAN + 0.2, 0.05, 0.07), ulin, 0, 0.9, 0));
  group.add(rope(materials, 0.72, RAW_KNOTS, rattan));
  group.add(rope(materials, 0.38, CLEAN_KNOTS, ribbonTeal));
  return group;
}
