import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { PALLET_TOP, banyanPallet, knotAt, leafClump, limb, type BanyanMats } from "./sculpt-banyan-mats";

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, PALLET_TOP + y, z);

/**
 * Step 1 · the root: a flared stump whose buttress roots grip the ground, crowned by one golden knot;
 * ghost twigs reach from it to every knot above, since the root lies below all of them.
 */
export function makeRootKnot(mats: BanyanMats) {
  const { bark, gold, ribbonGhost, paleBark } = mats;
  const group = banyanPallet(mats);
  group.add(limb(v(0, 0), v(0, 0.3), 0.15, 0.09, bark));
  group.add(
    ...times(6, (i) => {
      const angle = (i / 6) * Math.PI * 2 + 0.3;
      return limb(v(Math.cos(angle) * 0.05, 0.16), v(Math.cos(angle) * 0.32, 0.01, Math.sin(angle) * 0.32), 0.04, 0.012, bark);
    })
  );
  const crown = v(0, 0.36);
  group.add(knotAt(crown, 0.09, gold));
  const above = map([[-0.28, 0.72, 0.05], [0, 0.82, -0.12], [0.28, 0.72, 0.08]], ([x, y, z]) => v(x, y, z));
  forEach(above, (p) => group.add(arcRibbon(crown.clone().add(new THREE.Vector3(0, 0.06, 0)), p, ribbonGhost, 0.1, 0.03), knotAt(p, 0.045, paleBark)));
  return group;
}

/**
 * Step 2 · the ancestors of a knot form a chain: a straight trunk with four knots; teal ribbons climb
 * from each knot to the next, so any two knots below the top one compare.
 */
export function makeAncestorTrunk(mats: BanyanMats) {
  const { bark, gold, knotTeal, ribbonTeal, paleBark } = mats;
  const group = banyanPallet(mats);
  group.add(limb(v(0, 0), v(0, 1.05), 0.11, 0.06, bark));
  const heights = [0.18, 0.45, 0.72, 0.98];
  const knots = map(heights, (h) => v(0, h, 0.07));
  forEach(knots, (p, i) => group.add(knotAt(p, 0.065, i === knots.length - 1 ? gold : knotTeal)));
  forEach(times(3), (i) => group.add(arcRibbon(knots[i].clone().add(new THREE.Vector3(0.05, 0, 0.03)), knots[i + 1].clone().add(new THREE.Vector3(0.05, 0, 0.03)), ribbonTeal, 0.02, -0.12)));
  const side = [
    { from: 0.45, to: v(0.34, 0.66, -0.08) },
    { from: 0.72, to: v(-0.32, 0.9, -0.05) },
  ];
  forEach(side, ({ from, to }) => group.add(limb(v(0, from), to, 0.035, 0.018, bark), knotAt(to, 0.04, paleBark), leafClump(to.clone().add(new THREE.Vector3(0, 0.08, 0)), 0.08, mats)));
  return group;
}

/**
 * Step 3 · successors: one teal knot with three limbs rising straight to three golden knots. Nothing sits
 * between the knot and each of them, so each is an immediate successor, a child.
 */
export function makeThreeSuccessors(mats: BanyanMats) {
  const { bark, knotTeal, gold, ribbonGold } = mats;
  const group = banyanPallet(mats);
  const fork = v(0, 0.42);
  group.add(limb(v(0, 0), fork, 0.1, 0.07, bark), knotAt(fork, 0.08, knotTeal));
  const kids = map([-1, 0, 1], (k) => v(k * 0.3, 0.86 - Math.abs(k) * 0.08, k === 0 ? -0.1 : 0.06));
  forEach(kids, (p) => {
    group.add(limb(fork, p, 0.045, 0.025, bark), knotAt(p, 0.06, gold), leafClump(p.clone().add(new THREE.Vector3(0, 0.11, 0)), 0.09, mats));
    group.add(arcRibbon(fork.clone().add(new THREE.Vector3(0, 0.05, 0.06)), p.clone().add(new THREE.Vector3(0, -0.02, 0.06)), ribbonGold, 0.06, 0.04));
  });
  return group;
}
