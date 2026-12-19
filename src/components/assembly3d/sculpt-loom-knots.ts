import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBoard, makePeg, tie, type LoomMats } from "./sculpt-loom-pegs";

/** Three pegs on a teak rail running front to back at x. */
function railPegs(mats: LoomMats, x: number) {
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.12, 0.05, 0.86), mats.darkTeak, x, 0.075, 0));
  const spots = map([-0.28, 0, 0.28], (z) => new THREE.Vector3(x, 0.05, z));
  forEach(spots, ({ x, z }) => group.add(makePeg(mats, x, z, 0.1)));
  const tieSpots = map(spots, (spot) => spot.clone().setY(0.05));
  return { rail: group, tieSpots };
}

const lifted = (p: THREE.Vector3, level: "low" | "high") => tie(p, level).add(new THREE.Vector3(0, 0.05, 0));

/**
 * Step 5 · relative product: three rails. Red ropes of P run from the left rail to the middle one,
 * black ropes of Q from the middle to the right; where they meet a gold knot ties them, and one gold
 * rope spans straight across: ⟨x, z⟩ ∈ P | Q because some y has Pxy and Qyz.
 */
export function makeKnotRack(mats: LoomMats) {
  const { ribbonRed, ribbonBlack, gold, ribbonGold } = mats;
  const group = new THREE.Group();
  group.add(makeBoard(mats, 1.3, 1.0));
  const [left, mid, right] = map([-0.48, 0, 0.48], (x) => railPegs(mats, x));
  group.add(left.rail, mid.rail, right.rail);
  const r: [number, number][] = [[0, 1], [2, 1], [1, 2]];
  const s: [number, number][] = [[1, 0], [2, 2]];
  group.add(...map(r, ([i, j]) => arcRibbon(lifted(left.tieSpots[i], "low"), lifted(mid.tieSpots[j], "low"), ribbonRed, 0.12, 0.03)));
  group.add(...map(s, ([j, k]) => arcRibbon(lifted(mid.tieSpots[j], "high"), lifted(right.tieSpots[k], "high"), ribbonBlack, 0.12, 0.03)));
  group.add(...map([1, 2], (j) => place(new THREE.SphereGeometry(0.05, 14, 10), gold, mid.tieSpots[j].x, 0.37, mid.tieSpots[j].z)));
  const joins: [number, number][] = [[0, 0], [2, 0], [1, 2]];
  group.add(...map(joins, ([i, k]) => arcRibbon(lifted(left.tieSpots[i], "high").setY(0.45), lifted(right.tieSpots[k], "high").setY(0.45), ribbonGold, 0.34, 0.08)));
  return group;
}

/**
 * Step 6 · transitive closure: a cloth beam wound with three bands (R, R², R³) and, in front, four pegs
 * in a row: red P steps from each to the next, gold shortcuts skip one or two, and teal
 * rings on every peg add Id_A for R*.
 */
export function makeClosureBeam(mats: LoomMats) {
  const { darkTeak, teak, ribbonRed, ribbonGold, ribbonCoral, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(makeBoard(mats, 1.5, 0.95));
  forEach([-0.62, 0.62], (x) => {
    group.add(place(new THREE.BoxGeometry(0.08, 0.5, 0.1), darkTeak, x, 0.3, -0.26));
  });
  const roller = place(new THREE.CylinderGeometry(0.075, 0.075, 1.3, 20), teak, 0, 0.5, -0.26);
  roller.rotation.z = Math.PI / 2;
  group.add(roller);
  const bands = [ribbonRed, ribbonGold, ribbonCoral];
  group.add(
    ...map(bands, (mat, i) => {
      const band = place(new THREE.CylinderGeometry(0.1 + i * 0.012, 0.1 + i * 0.012, 0.3 - i * 0.07, 24), mat, -0.36 + i * 0.36, 0.5, -0.26);
      band.rotation.z = Math.PI / 2;
      return band;
    })
  );
  const pegs = map(range(4), (i) => new THREE.Vector3(-0.54 + i * 0.36, 0, 0.2));
  forEach(pegs, ({ x, z }) => group.add(makePeg(mats, x, z)));
  const hop = (i: number, j: number, mat: THREE.Material, lift: number) => arcRibbon(tie(pegs[i], "low"), tie(pegs[j], "low"), mat, lift, 0.04);
  group.add(...map(range(3), (i) => hop(i, i + 1, ribbonRed, 0.12)));
  group.add(hop(0, 2, ribbonGold, 0.3), hop(1, 3, ribbonGold, 0.3), hop(0, 3, ribbonGold, 0.5));
  group.add(...flatMap(pegs, (p) => [loopRibbon(tie(p, "high"), new THREE.Vector3(0, 0, 1), ribbonTeal, 0.1)]));
  return group;
}
