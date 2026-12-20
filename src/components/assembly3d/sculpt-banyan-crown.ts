import * as THREE from "three";
import { filter, flatMap, forEach, map, maxBy } from "lodash-es";
import { arcRibbon, ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { PALLET_TOP, banyanPallet, knotAt, leafClump, limb, type BanyanMaterials } from "./sculpt-banyan-materials";

const pointAt = (x: number, y: number, z = 0) => new THREE.Vector3(x, PALLET_TOP + y, z);

/**
 * Step 4 · at most one parent: a knot grows from one limb; a second stump reaches for it with an aerial
 * root, but an iron cuff and a coral cross stop it. Two parents would have to compare.
 */
export function makeOneParent(materials: BanyanMaterials) {
  const { bark, paleBark, knotTeal, ribbonTeal, ribbonGhost, iron, ribbonCoral } = materials;
  const group = banyanPallet(materials);
  const parent = pointAt(-0.12, 0.42);
  const child = pointAt(0.04, 0.86);
  const rival = pointAt(0.3, 0.46, 0.05);
  group.add(limb(pointAt(-0.18, 0), parent, 0.09, 0.06, bark), knotAt(parent, 0.065, paleBark));
  group.add(
    limb(parent, child, 0.05, 0.03, bark),
    knotAt(child, 0.075, knotTeal),
    leafClump(child.clone().add(new THREE.Vector3(0, 0.12, 0)), 0.09, materials)
  );
  group.add(
    arcRibbon(
      parent.clone().add(new THREE.Vector3(-0.04, 0.04, 0.05)),
      child.clone().add(new THREE.Vector3(-0.04, -0.04, 0.05)),
      ribbonTeal,
      0.04,
      0.06
    )
  );
  group.add(limb(pointAt(0.32, 0), rival, 0.07, 0.05, bark), knotAt(rival, 0.055, paleBark));
  const stop = rival.clone().lerp(child, 0.55);
  group.add(limb(rival, stop, 0.02, 0.012, paleBark), arcRibbon(stop, child, ribbonGhost, 0.05, 0.02));
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 20), iron);
  cuff.position.copy(stop);
  cuff.lookAt(child);
  const createBar = (side: number) => {
    const bar = place(
      new THREE.BoxGeometry(0.16, 0.025, 0.025),
      ribbonCoral,
      stop.x + 0.02,
      stop.y + 0.1,
      stop.z + 0.06
    );
    bar.rotation.z = (side * Math.PI) / 4;
    return bar;
  };
  const cross = map([1, -1], createBar);
  group.add(cuff, ...cross);
  return group;
}

/**
 * Step 5 · a branch is a maximal chain: a small tree with four leaf tips, a lantern at each. A golden
 * ribbon runs from the root all the way to one lantern; four lanterns, four branches.
 */
export function makeBranchRibbon(materials: BanyanMaterials) {
  const { bark, paleBark, iron, gold, lantern, ribbonGold } = materials;
  const group = banyanPallet(materials);
  const fork = pointAt(0, 0.34);
  const mids = [pointAt(-0.2, 0.6, 0.02), pointAt(0.2, 0.62, -0.02)];
  const tips = [
    pointAt(-0.34, 0.86, 0.06),
    pointAt(-0.1, 0.92, -0.08),
    pointAt(0.12, 0.9, 0.08),
    pointAt(0.34, 0.84, -0.04),
  ];
  group.add(limb(pointAt(0, 0), fork, 0.09, 0.06, bark));
  const growMiddleLimb = (mid: THREE.Vector3, index: number) => {
    group.add(limb(fork, mid, 0.05, 0.035, bark), knotAt(mid, 0.045, paleBark));
    const addVector = (vector: THREE.Vector3) =>
      group.add(
        limb(mid, vector, 0.03, 0.02, bark),
        leafClump(vector.clone().add(new THREE.Vector3(0, 0.07, 0)), 0.065, materials)
      );
    forEach([tips[index * 2], tips[index * 2 + 1]], addVector);
  };
  forEach(mids, growMiddleLimb);
  const hangTipLantern = (tip: THREE.Vector3, index: number) => {
    group.add(limb(tip, tip.clone().add(new THREE.Vector3(0, -0.1, 0)), 0.004, 0.004, iron));
    group.add(place(new THREE.SphereGeometry(0.045, 14, 10), index === 3 ? gold : lantern, tip.x, tip.y - 0.13, tip.z));
  };
  forEach(tips, hangTipLantern);
  const lift = new THREE.Vector3(0, 0, 0.07);
  const raisePathPoint = (vector: THREE.Vector3) => vector.clone().add(lift);
  const path = map([pointAt(0, 0.04), fork, mids[1], tips[3]], raisePathPoint);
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
  const length = 0.32 * 0.68 ** depth;
  const turn = depth % 2 === 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  const createBinaryLimb = (branch: number) => {
    const to = from
      .clone()
      .add(turn.clone().multiplyScalar((branch === 0 ? -1 : 1) * length * 0.75))
      .add(new THREE.Vector3(0, length, 0));
    const isLimbOnPath = isOnPath && path[depth] === branch;
    return [{ from, to, depth, isOnPath: isLimbOnPath }, ...binaryLimbs(to, depth + 1, max, isLimbOnPath, path)];
  };
  return flatMap([0, 1], createBinaryLimb);
}

const readLimbY = ({ to }: Fork) => to.y;

/**
 * Step 6 · the endless binary crown: every knot forks into a 0-limb and a 1-limb, ever shorter. A golden
 * path keeps choosing a limb with endless growth above it and ends in a glowing bud that never stops.
 */
export function makeBinaryCrown(materials: BanyanMaterials) {
  const { bark, gold, paleBark, lantern } = materials;
  const group = banyanPallet(materials);
  const base = pointAt(0, 0.3);
  group.add(limb(pointAt(0, 0), base, 0.08, 0.06, bark));
  const limbs = binaryLimbs(base, 0, 4, true, [0, 1, 1, 0]);
  const addCrownLimb = ({ from, to, depth, isOnPath }: Fork) => {
    const taper = 0.75 ** depth;
    const limbMaterial = isOnPath ? gold : bark;
    const knotMaterial = isOnPath ? gold : paleBark;
    group.add(limb(from, to, 0.03 * taper, 0.022 * taper, limbMaterial), knotAt(to, 0.03 * 0.8 ** depth, knotMaterial));
  };
  forEach(limbs, addCrownLimb);
  group.add(knotAt(base, 0.05, gold));
  const top = maxBy(filter(limbs, "isOnPath"), readLimbY)?.to ?? base;
  group.add(place(new THREE.SphereGeometry(0.05, 16, 12), lantern, top.x, top.y + 0.07, top.z));
  group.add(place(new THREE.ConeGeometry(0.025, 0.08, 10), gold, top.x, top.y + 0.17, top.z));
  return group;
}
