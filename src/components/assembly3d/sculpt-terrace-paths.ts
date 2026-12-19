import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { TerraceMats } from "./sculpt-terrace-mats";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { STUPA_TOP, makeStupa, stairBetween, stupaOnBlock } from "./sculpt-terrace-stones";

/**
 * Step 3 · anti-symmetric: a split gate (candi bentar) of andesite. The ribbon climbs one way only;
 * the way back is a ghost ribbon barred by iron. A ring on one stupa is still allowed.
 */
export function makeOneWayGate(mats: TerraceMats) {
  const { darkAndesite, andesite, ribbonTeal, ribbonGhost, iron, ribbonGold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.4, 0.05, 0.6), darkAndesite, 0, 0.025, 0));
  const widths = [0.22, 0.18, 0.14, 0.1];
  group.add(
    ...flatMap([-1, 1], (side) =>
      map(widths, (w, i) => place(new THREE.BoxGeometry(w, 0.15, 0.2), i % 2 ? darkAndesite : andesite, side * (0.17 + i * 0.012), 0.125 + i * 0.15, 0))
    )
  );
  const low = stupaOnBlock(mats, -0.52, 0, 0.06, 0.28);
  const high = stupaOnBlock(mats, 0.52, 0, 0.2, 0.28);
  group.add(...low.parts, ...high.parts);
  group.add(arcRibbon(low.top, high.top, ribbonTeal, 0.4, 0.1));
  group.add(arcRibbon(high.top, low.top, ribbonGhost, 0.4, 0.1));
  const bar = place(new THREE.BoxGeometry(0.05, 0.05, 0.4), iron, 0, 0.56, -0.12);
  bar.rotation.y = 0.5;
  group.add(bar, loopRibbon(high.top, new THREE.Vector3(1, 0, 0.3), ribbonGold, 0.17));
  return group;
}

/** An iron cross between two stupas that cannot be compared. */
function apartMark(mats: TerraceMats, at: THREE.Vector3) {
  return map([0.8, -0.8], (r) => {
    const bar = place(new THREE.BoxGeometry(0.2, 0.035, 0.035), mats.iron, at.x, at.y, at.z);
    bar.rotation.z = r;
    return bar;
  });
}

/**
 * Step 4 · partial order: a branching terrace. One stupa at the foot, two side by side in the middle,
 * one at the top. The two middle stupas sit at the same height, and neither climbs to the other.
 */
export function makeBranchTerrace(mats: TerraceMats) {
  const { darkAndesite, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.66, 0.66, 0.05, 6), darkAndesite, 0, 0.025, 0));
  const foot = stupaOnBlock(mats, 0, 0.38, 0.06, 0.28);
  const left = stupaOnBlock(mats, -0.38, 0, 0.22, 0.28);
  const right = stupaOnBlock(mats, 0.38, 0, 0.22, 0.28);
  const top = stupaOnBlock(mats, 0, -0.38, 0.38, 0.28);
  forEach([foot, left, right, top], ({ parts }) => group.add(...parts));
  const climbs: [THREE.Vector3, THREE.Vector3][] = [[foot.top, left.top], [foot.top, right.top], [left.top, top.top], [right.top, top.top]];
  group.add(...map(climbs, ([a, b]) => arcRibbon(a, b, ribbonTeal, 0.16, 0.04)));
  group.add(...apartMark(mats, new THREE.Vector3(0, left.top.y, 0)));
  return group;
}

/** Step 5 · linear order: one straight staircase; every stupa is above or below every other. */
export function makeSingleStair(mats: TerraceMats) {
  const { darkAndesite, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.35, 0.05, 0.46), darkAndesite, 0, 0.025, 0));
  const spots = map(range(4), (i) => stupaOnBlock(mats, -0.48 + i * 0.32, 0, 0.06 + i * 0.13, 0.26));
  forEach(spots, ({ parts }) => group.add(...parts));
  forEach(range(3), (i) => {
    const a = spots[i].top.clone().setY(spots[i].top.y - STUPA_TOP).setZ(0.18);
    const b = spots[i + 1].top.clone().setY(spots[i + 1].top.y - STUPA_TOP).setZ(0.18);
    group.add(...stairBetween(mats, a, b, 3), arcRibbon(spots[i].top, spots[i + 1].top, ribbonTeal, 0.12, 0.03));
  });
  return group;
}

/**
 * Step 6 · strict order: the summit stupa on its round terrace, ringed by eight small stupas.
 * Three golden rings float up off the peak: R \ Id takes every loop away and leaves the climb.
 */
export function makeSummitStupa(mats: TerraceMats) {
  const { darkAndesite, andesite, gold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 32), darkAndesite, 0, 0.04, 0));
  group.add(place(new THREE.CylinderGeometry(0.5, 0.54, 0.08, 32), andesite, 0, 0.12, 0));
  group.add(
    ...map(range(8), (i) => {
      const angle = (i / 8) * Math.PI * 2;
      const s = makeStupa(mats);
      s.position.set(Math.cos(angle) * 0.5, 0.08, Math.sin(angle) * 0.5);
      s.scale.setScalar(0.62);
      return s;
    })
  );
  const big = makeStupa(mats);
  big.position.y = 0.16;
  big.scale.setScalar(2.1);
  group.add(big);
  group.add(
    ...map(range(3), (i) => {
      const ring = place(new THREE.TorusGeometry(0.14 - i * 0.025, 0.012, 10, 36), gold, 0, 0.95 + i * 0.13, 0);
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.25;
      return ring;
    })
  );
  return group;
}
