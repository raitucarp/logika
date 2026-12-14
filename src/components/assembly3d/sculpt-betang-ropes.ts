import * as THREE from "three";
import { filter, forEach, includes, map, reduce } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { numberStrip, type BetangMats } from "./sculpt-betang-mats";

/** Tingang's hurried call of the garantung keepers: some doors were knotted twice. */
const RAW = [9, 4, 9, 1, 4, 25, 16, 9];
const KNOT_GAP = 0.13;
const SPAN = 1.25;

/** Each knot of the hurried rope: its door and whether that door is knotted here for the first time. */
const marks = reduce(
  RAW,
  (acc, v) => ({ seen: [...acc.seen, v], out: [...acc.out, { v, fresh: !includes(acc.seen, v) }] }),
  { seen: [] as number[], out: [] as { v: number; fresh: boolean }[] }
).out;
const CLEAN = map(filter(marks, "fresh"), "v");

/** A rattan rope stretched between the posts at height y, with a knot per call: tight for a first call, a loose loop for a repeat. */
function rope(mats: BetangMats, y: number, knots: { v: number; fresh: boolean }[], knotMat: THREE.Material) {
  const g = new THREE.Group();
  g.add(rod(mats.rattan, new THREE.Vector3(-SPAN / 2, y, 0), new THREE.Vector3(SPAN / 2, y, 0), 0.008));
  const x0 = -((knots.length - 1) * KNOT_GAP) / 2;
  forEach(knots, (k, i) => {
    const x = x0 + i * KNOT_GAP;
    if (k.fresh) {
      g.add(place(new THREE.SphereGeometry(0.026, 12, 10), knotMat, x, y, 0));
      return;
    }
    const loop = place(new THREE.TorusGeometry(0.03, 0.006, 6, 16), mats.ribbonCoral, x, y - 0.028, 0);
    g.add(loop);
  });
  const tags = numberStrip(map(knots, (k) => String(k.v)), "#fdf3dc", "#3b2a1e", KNOT_GAP, 0.07);
  tags.position.set(0, y - 0.1, 0);
  g.add(tags);
  return g;
}

/**
 * Step 6 · Tambi Ruhui's ropes on a rack by the bank: above, the hurried rope 9, 4, 9, 1, 4, 25, 16, 9 with
 * its repeated knots worked loose; below, the clean rope 9, 4, 1, 25, 16: one knot per family, one family per
 * knot, a bijection from {1, …, 5} to the garantung keepers.
 */
export function makeKnotRopes(mats: BetangMats) {
  const g = new THREE.Group();
  forEach([-1, 1], (s) => g.add(place(new THREE.BoxGeometry(0.05, 0.9, 0.05), mats.ulin, s * (SPAN / 2 + 0.03), 0.45, 0)));
  g.add(place(new THREE.BoxGeometry(SPAN + 0.2, 0.05, 0.07), mats.ulin, 0, 0.9, 0));
  g.add(rope(mats, 0.72, marks, mats.rattan));
  g.add(rope(mats, 0.38, map(CLEAN, (v) => ({ v, fresh: true })), mats.ribbonTeal));
  return g;
}
