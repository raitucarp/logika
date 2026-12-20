import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { TerraceMaterials } from "./sculpt-terrace-materials";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { STUPA_TOP, makeStupa, stairBetween, stupaOnBlock } from "./sculpt-terrace-stones";

type StupaOnBlock = ReturnType<typeof stupaOnBlock>;

/**
 * Step 3 · anti-symmetric: a split gate (candi bentar) of andesite. The ribbon climbs one way only;
 * the way back is a ghost ribbon barred by iron. A ring on one stupa is still allowed.
 */
export function makeOneWayGate(materials: TerraceMaterials) {
  const { darkAndesite, andesite, ribbonTeal, ribbonGhost, iron, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.4, 0.05, 0.6), darkAndesite, 0, 0.025, 0));
  const widths = [0.22, 0.18, 0.14, 0.1];
  const stackSplitGateTower = (side: number) => {
    const placeWidth = (width: number, index: number) =>
      place(
        new THREE.BoxGeometry(width, 0.15, 0.2),
        index % 2 ? darkAndesite : andesite,
        side * (0.17 + index * 0.012),
        0.125 + index * 0.15,
        0
      );
    return map(widths, placeWidth);
  };
  group.add(...flatMap([-1, 1], stackSplitGateTower));
  const low = stupaOnBlock(materials, -0.52, 0, 0.06, 0.28);
  const high = stupaOnBlock(materials, 0.52, 0, 0.2, 0.28);
  group.add(...low.parts, ...high.parts);
  group.add(arcRibbon(low.top, high.top, ribbonTeal, 0.4, 0.1));
  group.add(arcRibbon(high.top, low.top, ribbonGhost, 0.4, 0.1));
  const bar = place(new THREE.BoxGeometry(0.05, 0.05, 0.4), iron, 0, 0.56, -0.12);
  bar.rotation.y = 0.5;
  group.add(bar, loopRibbon(high.top, new THREE.Vector3(1, 0, 0.3), ribbonGold, 0.17));
  return group;
}

/** An iron cross between two stupas that cannot be compared. */
function apartMark(materials: TerraceMaterials, at: THREE.Vector3) {
  const createBar = (tilt: number) => {
    const bar = place(new THREE.BoxGeometry(0.2, 0.035, 0.035), materials.iron, at.x, at.y, at.z);
    bar.rotation.z = tilt;
    return bar;
  };
  return map([0.8, -0.8], createBar);
}

/**
 * Step 4 · partial order: a branching terrace. One stupa at the foot, two side by side in the middle,
 * one at the top. The two middle stupas sit at the same height, and neither climbs to the other.
 */
export function makeBranchTerrace(materials: TerraceMaterials) {
  const { darkAndesite, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.66, 0.66, 0.05, 6), darkAndesite, 0, 0.025, 0));
  const foot = stupaOnBlock(materials, 0, 0.38, 0.06, 0.28);
  const left = stupaOnBlock(materials, -0.38, 0, 0.22, 0.28);
  const right = stupaOnBlock(materials, 0.38, 0, 0.22, 0.28);
  const top = stupaOnBlock(materials, 0, -0.38, 0.38, 0.28);
  const addStupaParts = ({ parts }: StupaOnBlock) => group.add(...parts);
  forEach([foot, left, right, top], addStupaParts);
  const climbs: [THREE.Vector3, THREE.Vector3][] = [
    [foot.top, left.top],
    [foot.top, right.top],
    [left.top, top.top],
    [right.top, top.top],
  ];
  const createClimbRibbon = ([firstVector, secondVector]: [THREE.Vector3, THREE.Vector3]) =>
    arcRibbon(firstVector, secondVector, ribbonTeal, 0.16, 0.04);
  group.add(...map(climbs, createClimbRibbon));
  group.add(...apartMark(materials, new THREE.Vector3(0, left.top.y, 0)));
  return group;
}

/** Step 5 · linear order: one straight staircase; every stupa is above or below every other. */
export function makeSingleStair(materials: TerraceMaterials) {
  const { darkAndesite, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.35, 0.05, 0.46), darkAndesite, 0, 0.025, 0));
  const createSpot = (index: number) => stupaOnBlock(materials, -0.48 + index * 0.32, 0, 0.06 + index * 0.13, 0.26);
  const spots = map(range(4), createSpot);
  const addSpot = ({ parts }: StupaOnBlock) => group.add(...parts);
  forEach(spots, addSpot);
  const addStairFlight = (index: number) => {
    const firstVector = spots[index].top
      .clone()
      .setY(spots[index].top.y - STUPA_TOP)
      .setZ(0.18);
    const secondVector = spots[index + 1].top
      .clone()
      .setY(spots[index + 1].top.y - STUPA_TOP)
      .setZ(0.18);
    group.add(
      ...stairBetween(materials, firstVector, secondVector, 3),
      arcRibbon(spots[index].top, spots[index + 1].top, ribbonTeal, 0.12, 0.03)
    );
  };
  forEach(range(3), addStairFlight);
  return group;
}

/**
 * Step 6 · strict order: the summit stupa on its round terrace, ringed by eight small stupas.
 * Three golden rings float up off the peak: R \ Id takes every loop away and leaves the climb.
 */
export function makeSummitStupa(materials: TerraceMaterials) {
  const { darkAndesite, andesite, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 32), darkAndesite, 0, 0.04, 0));
  group.add(place(new THREE.CylinderGeometry(0.5, 0.54, 0.08, 32), andesite, 0, 0.12, 0));
  const createGroup = (index: number) => {
    const angle = (index / 8) * Math.PI * 2;
    const group = makeStupa(materials);
    group.position.set(Math.cos(angle) * 0.5, 0.08, Math.sin(angle) * 0.5);
    group.scale.setScalar(0.62);
    return group;
  };
  group.add(...map(range(8), createGroup));
  const big = makeStupa(materials);
  big.position.y = 0.16;
  big.scale.setScalar(2.1);
  group.add(big);
  const createRing = (index: number) => {
    const ring = place(new THREE.TorusGeometry(0.14 - index * 0.025, 0.012, 10, 36), gold, 0, 0.95 + index * 0.13, 0);
    ring.rotation.x = Math.PI / 2 + (index - 1) * 0.25;
    return ring;
  };
  group.add(...map(range(3), createRing));
  return group;
}
