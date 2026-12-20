import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { PALLET_TOP, banyanPallet, knotAt, leafClump, limb, type BanyanMaterials } from "./sculpt-banyan-materials";

interface AddSideBranchInput {
  from: number;
  to: THREE.Vector3;
}

const pointAt = (x: number, y: number, z = 0) => new THREE.Vector3(x, PALLET_TOP + y, z);

const toKnotPoint = ([x, y, z]: number[]) => pointAt(x, y, z);

/**
 * Step 1 · the root: a flared stump whose buttress roots grip the ground, crowned by one golden knot;
 * ghost twigs reach from it to every knot above, since the root lies below all of them.
 */
export function makeRootKnot(materials: BanyanMaterials) {
  const { bark, gold, ribbonGhost, paleBark } = materials;
  const group = banyanPallet(materials);
  group.add(limb(pointAt(0, 0), pointAt(0, 0.3), 0.15, 0.09, bark));
  const createButtressRoot = (index: number) => {
    const angle = (index / 6) * Math.PI * 2 + 0.3;
    return limb(
      pointAt(Math.cos(angle) * 0.05, 0.16),
      pointAt(Math.cos(angle) * 0.32, 0.01, Math.sin(angle) * 0.32),
      0.04,
      0.012,
      bark
    );
  };
  group.add(...times(6, createButtressRoot));
  const crown = pointAt(0, 0.36);
  group.add(knotAt(crown, 0.09, gold));
  const above = map(
    [
      [-0.28, 0.72, 0.05],
      [0, 0.82, -0.12],
      [0.28, 0.72, 0.08],
    ],
    toKnotPoint
  );
  const addVector = (vector: THREE.Vector3) =>
    group.add(
      arcRibbon(crown.clone().add(new THREE.Vector3(0, 0.06, 0)), vector, ribbonGhost, 0.1, 0.03),
      knotAt(vector, 0.045, paleBark)
    );
  forEach(above, addVector);
  return group;
}

const createKnot = (height: number) => pointAt(0, height, 0.07);

/**
 * Step 2 · the ancestors of a knot form a chain: a straight trunk with four knots; teal ribbons climb
 * from each knot to the next, so any two knots below the top one compare.
 */
export function makeAncestorTrunk(materials: BanyanMaterials) {
  const { bark, gold, knotTeal, ribbonTeal, paleBark } = materials;
  const group = banyanPallet(materials);
  group.add(limb(pointAt(0, 0), pointAt(0, 1.05), 0.11, 0.06, bark));
  const heights = [0.18, 0.45, 0.72, 0.98];
  const knots = map(heights, createKnot);
  const addKnot = (knot: THREE.Vector3, index: number) =>
    group.add(knotAt(knot, 0.065, index === knots.length - 1 ? gold : knotTeal));
  forEach(knots, addKnot);
  const addIndex = (index: number) =>
    group.add(
      arcRibbon(
        knots[index].clone().add(new THREE.Vector3(0.05, 0, 0.03)),
        knots[index + 1].clone().add(new THREE.Vector3(0.05, 0, 0.03)),
        ribbonTeal,
        0.02,
        -0.12
      )
    );
  forEach(times(3), addIndex);
  const side = [
    { from: 0.45, to: pointAt(0.34, 0.66, -0.08) },
    { from: 0.72, to: pointAt(-0.32, 0.9, -0.05) },
  ];
  const addSideBranch = ({ from, to }: AddSideBranchInput) =>
    group.add(
      limb(pointAt(0, from), to, 0.035, 0.018, bark),
      knotAt(to, 0.04, paleBark),
      leafClump(to.clone().add(new THREE.Vector3(0, 0.08, 0)), 0.08, materials)
    );
  forEach(side, addSideBranch);
  return group;
}

const createKid = (side: number) => pointAt(side * 0.3, 0.86 - Math.abs(side) * 0.08, side === 0 ? -0.1 : 0.06);

/**
 * Step 3 · successors: one teal knot with three limbs rising straight to three golden knots. Nothing sits
 * between the knot and each of them, so each is an immediate successor, a child.
 */
export function makeThreeSuccessors(materials: BanyanMaterials) {
  const { bark, knotTeal, gold, ribbonGold } = materials;
  const group = banyanPallet(materials);
  const fork = pointAt(0, 0.42);
  group.add(limb(pointAt(0, 0), fork, 0.1, 0.07, bark), knotAt(fork, 0.08, knotTeal));
  const kids = map([-1, 0, 1], createKid);
  const addSuccessorLimb = (kid: THREE.Vector3) => {
    group.add(
      limb(fork, kid, 0.045, 0.025, bark),
      knotAt(kid, 0.06, gold),
      leafClump(kid.clone().add(new THREE.Vector3(0, 0.11, 0)), 0.09, materials)
    );
    group.add(
      arcRibbon(
        fork.clone().add(new THREE.Vector3(0, 0.05, 0.06)),
        kid.clone().add(new THREE.Vector3(0, -0.02, 0.06)),
        ribbonGold,
        0.06,
        0.04
      )
    );
  };
  forEach(kids, addSuccessorLimb);
  return group;
}
