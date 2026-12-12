import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { placeObj, type ObjectionMats } from "./sculpt-objection-mats";

const STEP_X = [-0.45, -0.15, 0.15, 0.45];
const STEP_H = [0.12, 0.24, 0.36, 0.48];

/** Part 1: a four-step teak stair 0 < 1 < 2 < 3; a gold arc joins every lower step to every higher one. */
export function makeOrderStair(mats: ObjectionMats) {
  const g = new THREE.Group();
  g.add(placeObj(new THREE.BoxGeometry(1.24, 0.04, 0.52), mats.darkTeak, 0, 0.02, 0));
  const beads = map(STEP_X, (x, i) => new THREE.Vector3(x, 0.04 + STEP_H[i] + 0.065, 0));
  g.add(
    ...map(STEP_X, (x, i) =>
      placeObj(new THREE.BoxGeometry(0.27, STEP_H[i], 0.38), i % 2 === 0 ? mats.teak : mats.clay, x, 0.04 + STEP_H[i] / 2, 0)
    ),
    ...map(beads, (p) => placeObj(new THREE.SphereGeometry(0.065, 20, 16), mats.teal, p.x, p.y, p.z))
  );
  const arcs = flatMap(range(4), (n) =>
    flatMap(range(n + 1, 4), (m) => {
      const a = beads[n];
      const b = beads[m];
      const lift = 0.14 + (m - n) * 0.09;
      const curve = new THREE.QuadraticBezierCurve3(
        a,
        new THREE.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + lift, -0.04 * (m - n)),
        b
      );
      return [new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.011, 6, false), mats.gold)];
    })
  );
  g.add(...arcs);
  return g;
}

/** One open chest: the small cup holds the lone entry, the long tray holds both entries. */
function makeChest(mats: ObjectionMats, trim: THREE.Material, loneMat: THREE.Material) {
  const g = new THREE.Group();
  g.add(
    placeObj(new THREE.BoxGeometry(0.62, 0.22, 0.44), mats.darkTeak, 0, 0.11, 0),
    placeObj(new THREE.BoxGeometry(0.64, 0.035, 0.46), trim, 0, 0.225, 0)
  );
  const lid = placeObj(new THREE.BoxGeometry(0.62, 0.04, 0.44), mats.teak, 0, 0.36, -0.3);
  lid.rotation.x = -1.15;
  g.add(lid);

  const beadGeo = new THREE.SphereGeometry(0.05, 18, 14);
  const cup = placeObj(new THREE.CylinderGeometry(0.075, 0.065, 0.07, 20), mats.clay, -0.17, 0.278, 0.03);
  const tray = placeObj(new THREE.BoxGeometry(0.28, 0.05, 0.13), mats.clay, 0.1, 0.268, 0.03);
  g.add(
    cup,
    tray,
    placeObj(beadGeo, loneMat, -0.17, 0.34, 0.03),
    placeObj(beadGeo, mats.cream, 0.04, 0.33, 0.03),
    placeObj(beadGeo, mats.gold, 0.16, 0.33, 0.03)
  );
  return g;
}

/**
 * Part 2: twin chests R and S. Both store "first = cream bead, second = gold bead"; R puts the
 * first entry alone in the cup, S puts the second there. Same reading, different contents.
 */
export function makeTwinChests(mats: ObjectionMats) {
  const g = new THREE.Group();
  const chestR = makeChest(mats, mats.coral, mats.cream);
  chestR.position.x = -0.38;
  chestR.rotation.y = 0.12;
  const chestS = makeChest(mats, mats.teal, mats.gold);
  chestS.position.x = 0.38;
  chestS.rotation.y = -0.12;
  g.add(chestR, chestS);
  return g;
}
