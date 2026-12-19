import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBoard, makePeg, ropes, squarePegs, tie, type LoomMats } from "./sculpt-loom-pegs";

/** A low bamboo fence along an arc of a circle round (cx, cz). */
function bambooFence(mats: LoomMats, cx: number, cz: number, radius: number, from: number, to: number) {
  const { bamboo } = mats;
  const n = 13;
  const posts = map(range(n), (i) => {
    const a = from + ((to - from) * i) / (n - 1);
    return place(new THREE.CylinderGeometry(0.018, 0.02, 0.2, 8), bamboo, cx + Math.cos(a) * radius, 0.15, cz + Math.sin(a) * radius);
  });
  const rails = map([0.12, 0.2], (y) => {
    const rail = place(new THREE.TorusGeometry(radius, 0.009, 6, 40, to - from), bamboo, cx, y, cz);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = from;
    return rail;
  });
  return [...posts, ...rails];
}

/** A small iron-handled blade lying across a rope where it leaves the fence. */
function blade(mats: LoomMats, at: THREE.Vector3, turn: number) {
  const { blade: bladeMat, darkTeak } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.16, 0.012, 0.045), bladeMat, 0.06, 0, 0));
  group.add(place(new THREE.BoxGeometry(0.08, 0.03, 0.035), darkTeak, -0.06, 0, 0));
  group.position.copy(at);
  group.rotation.set(0, turn, 0.35);
  return group;
}

/**
 * Step 3 · restriction: a bamboo fence round the three pegs of B. Ropes with both ends inside stay;
 * ropes reaching the peg outside are cut and hang on as ghosts: R ↾ B = R ∩ B².
 */
export function makeFencedPegs(mats: LoomMats) {
  const { ribbonRed, ribbonGhost } = mats;
  const group = new THREE.Group();
  group.add(makeBoard(mats, 1.25, 1.0));
  const spots = squarePegs(0.3);
  forEach(Object.values(spots), ({ x, z }) => group.add(makePeg(mats, x, z)));
  group.add(...ropes(spots, [["a", "b"], ["b", "c"], ["c", "a"]], ribbonRed, "low"));
  group.add(...ropes(spots, [["c", "d"], ["d", "a"], ["d", "d"]], ribbonGhost, "low"));
  group.add(...bambooFence(mats, 0.12, -0.12, 0.5, Math.PI * 0.87, Math.PI * 2.63));
  group.add(blade(mats, tie(spots.c, "low").lerp(tie(spots.d, "low"), 0.5).setY(0.36), 0.2));
  return group;
}

/**
 * Step 4 · application: pegs of A in a row, the two of C wearing gold collars. Ropes leave only
 * from C and drop their beads into the rattan basket: those beads are R[C].
 */
export function makeImageBasket(mats: LoomMats) {
  const { gold, rattan, ribbonCoral, ribbonTeal, ribbonRed, ribbonGhost } = mats;
  const group = new THREE.Group();
  group.add(makeBoard(mats, 1.3, 0.8));
  const pegs = map(range(4), (i) => new THREE.Vector3(-0.5, 0, -0.3 + i * 0.2));
  const inC = [true, true, false, false];
  forEach(pegs, ({ x, z }, i) => {
    group.add(makePeg(mats, x, z));
    if (inC[i]) {
      const collar = place(new THREE.TorusGeometry(0.05, 0.013, 8, 20), gold, x, 0.27, z);
      collar.rotation.x = Math.PI / 2;
      group.add(collar);
    }
  });
  const weave = rattan.clone();
  weave.side = THREE.DoubleSide;
  const basket = place(new THREE.CylinderGeometry(0.24, 0.18, 0.2, 24, 1, true), weave, 0.32, 0.15, 0);
  group.add(basket, place(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), rattan, 0.32, 0.06, 0));
  const beads = [new THREE.Vector3(0.26, 0.12, -0.06), new THREE.Vector3(0.38, 0.12, 0.06)];
  group.add(...map(beads, ({ x, y, z }, i) => place(new THREE.SphereGeometry(0.055, 16, 12), i === 0 ? ribbonCoral : ribbonTeal, x, y, z)));
  group.add(arcRibbon(tie(pegs[0], "high"), beads[0].clone().setY(0.2), ribbonRed, 0.32, 0.05));
  group.add(arcRibbon(tie(pegs[1], "high"), beads[1].clone().setY(0.2), ribbonRed, 0.28, -0.05));
  group.add(arcRibbon(tie(pegs[3], "low"), tie(pegs[2], "low"), ribbonGhost, 0.12, 0.04));
  return group;
}
