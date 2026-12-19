import * as THREE from "three";
import { filter, flatMap, forEach, map, maxBy } from "lodash-es";
import { arcRibbon, ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { PALLET_TOP, banyanPallet, knotAt, leafClump, limb, type BanyanMats } from "./sculpt-banyan-mats";

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, PALLET_TOP + y, z);

/**
 * Step 4 · at most one parent: a knot grows from one limb; a second stump reaches for it with an aerial
 * root, but an iron cuff and a coral cross stop it. Two parents would have to compare.
 */
export function makeOneParent(mats: BanyanMats) {
  const { bark, paleBark, knotTeal, ribbonTeal, ribbonGhost, iron, ribbonCoral } = mats;
  const group = banyanPallet(mats);
  const parent = v(-0.12, 0.42);
  const child = v(0.04, 0.86);
  const rival = v(0.3, 0.46, 0.05);
  group.add(limb(v(-0.18, 0), parent, 0.09, 0.06, bark), knotAt(parent, 0.065, paleBark));
  group.add(limb(parent, child, 0.05, 0.03, bark), knotAt(child, 0.075, knotTeal), leafClump(child.clone().add(new THREE.Vector3(0, 0.12, 0)), 0.09, mats));
  group.add(arcRibbon(parent.clone().add(new THREE.Vector3(-0.04, 0.04, 0.05)), child.clone().add(new THREE.Vector3(-0.04, -0.04, 0.05)), ribbonTeal, 0.04, 0.06));
  group.add(limb(v(0.32, 0), rival, 0.07, 0.05, bark), knotAt(rival, 0.055, paleBark));
  const stop = rival.clone().lerp(child, 0.55);
  group.add(limb(rival, stop, 0.02, 0.012, paleBark), arcRibbon(stop, child, ribbonGhost, 0.05, 0.02));
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 20), iron);
  cuff.position.copy(stop);
  cuff.lookAt(child);
  const cross = map([1, -1], (s) => {
    const bar = place(new THREE.BoxGeometry(0.16, 0.025, 0.025), ribbonCoral, stop.x + 0.02, stop.y + 0.1, stop.z + 0.06);
    bar.rotation.z = s * Math.PI / 4;
    return bar;
  });
  group.add(cuff, ...cross);
  return group;
}

/**
 * Step 5 · a branch is a maximal chain: a small tree with four leaf tips, a lantern at each. A golden
 * ribbon runs from the root all the way to one lantern; four lanterns, four branches.
 */
export function makeBranchRibbon(mats: BanyanMats) {
  const { bark, paleBark, iron, gold, lantern, ribbonGold } = mats;
  const group = banyanPallet(mats);
  const fork = v(0, 0.34);
  const mids = [v(-0.2, 0.6, 0.02), v(0.2, 0.62, -0.02)];
  const tips = [v(-0.34, 0.86, 0.06), v(-0.1, 0.92, -0.08), v(0.12, 0.9, 0.08), v(0.34, 0.84, -0.04)];
  group.add(limb(v(0, 0), fork, 0.09, 0.06, bark));
  forEach(mids, (m, i) => {
    group.add(limb(fork, m, 0.05, 0.035, bark), knotAt(m, 0.045, paleBark));
    forEach([tips[i * 2], tips[i * 2 + 1]], (tp) => group.add(limb(m, tp, 0.03, 0.02, bark), leafClump(tp.clone().add(new THREE.Vector3(0, 0.07, 0)), 0.065, mats)));
  });
  forEach(tips, (tp, i) => {
    group.add(limb(tp, tp.clone().add(new THREE.Vector3(0, -0.1, 0)), 0.004, 0.004, iron));
    group.add(place(new THREE.SphereGeometry(0.045, 14, 10), i === 3 ? gold : lantern, tp.x, tp.y - 0.13, tp.z));
  });
  const lift = new THREE.Vector3(0, 0, 0.07);
  const path = map([v(0, 0.04), fork, mids[1], tips[3]], (p) => p.clone().add(lift));
  group.add(ribbonAlong(new THREE.CatmullRomCurve3(path), ribbonGold, 0.022));
  return group;
}

interface Fork {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly depth: number;
  readonly isOnPath: boolean;
}

/** Every limb of a binary tree of the given depth; each level is shorter and turns a quarter round. */
function binaryLimbs(from: THREE.Vector3, depth: number, max: number, isOnPath: boolean, path: number[]): Fork[] {
  if (depth === max) return [];
  const len = 0.32 * 0.68 ** depth;
  const turn = depth % 2 === 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  return flatMap([0, 1], (b) => {
    const to = from.clone().add(turn.clone().multiplyScalar((b === 0 ? -1 : 1) * len * 0.75)).add(new THREE.Vector3(0, len, 0));
    const isLimbOnPath = isOnPath && path[depth] === b;
    return [{ from, to, depth, isOnPath: isLimbOnPath }, ...binaryLimbs(to, depth + 1, max, isLimbOnPath, path)];
  });
}

/**
 * Step 6 · the endless binary crown: every knot forks into a 0-limb and a 1-limb, ever shorter. A golden
 * path keeps choosing a limb with endless growth above it and ends in a glowing bud that never stops.
 */
export function makeBinaryCrown(mats: BanyanMats) {
  const { bark, gold, paleBark, lantern } = mats;
  const group = banyanPallet(mats);
  const base = v(0, 0.3);
  group.add(limb(v(0, 0), base, 0.08, 0.06, bark));
  const limbs = binaryLimbs(base, 0, 4, true, [0, 1, 1, 0]);
  forEach(limbs, ({ from, to, depth, isOnPath }) => {
    const taper = 0.75 ** depth;
    const limbMat = isOnPath ? gold : bark;
    const knotMat = isOnPath ? gold : paleBark;
    group.add(limb(from, to, 0.03 * taper, 0.022 * taper, limbMat), knotAt(to, 0.03 * 0.8 ** depth, knotMat));
  });
  group.add(knotAt(base, 0.05, gold));
  const top = maxBy(filter(limbs, "isOnPath"), ({ to }) => to.y)?.to ?? base;
  group.add(place(new THREE.SphereGeometry(0.05, 16, 12), lantern, top.x, top.y + 0.07, top.z));
  group.add(place(new THREE.ConeGeometry(0.025, 0.08, 10), gold, top.x, top.y + 0.17, top.z));
  return group;
}
