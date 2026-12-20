import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBoard, makePeg, squarePegs } from "./sculpt-loom-pegs";
import { type LoomMaterials } from "./sculpt-loom-materials";
import { ropes, tie } from "./sculpt-loom-ropes";

/** A low bamboo fence along an arc of a circle round (cx, cz). */
function bambooFence(
  materials: LoomMaterials,
  centerX: number,
  centerZ: number,
  radius: number,
  from: number,
  to: number
) {
  const { bamboo } = materials;
  const postCount = 13;
  const placeIndex = (index: number) => {
    const angle = from + ((to - from) * index) / (postCount - 1);
    return place(
      new THREE.CylinderGeometry(0.018, 0.02, 0.2, 8),
      bamboo,
      centerX + Math.cos(angle) * radius,
      0.15,
      centerZ + Math.sin(angle) * radius
    );
  };
  const posts = map(range(postCount), placeIndex);
  const createRail = (y: number) => {
    const rail = place(new THREE.TorusGeometry(radius, 0.009, 6, 40, to - from), bamboo, centerX, y, centerZ);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = from;
    return rail;
  };
  const rails = map([0.12, 0.2], createRail);
  return [...posts, ...rails];
}

/** A small iron-handled blade lying across a rope where it leaves the fence. */
function blade(materials: LoomMaterials, at: THREE.Vector3, turn: number) {
  const { blade: bladeMaterial, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.16, 0.012, 0.045), bladeMaterial, 0.06, 0, 0));
  group.add(place(new THREE.BoxGeometry(0.08, 0.03, 0.035), darkTeak, -0.06, 0, 0));
  group.position.copy(at);
  group.rotation.set(0, turn, 0.35);
  return group;
}

/**
 * Step 3 · restriction: a bamboo fence round the three pegs of B. Ropes with both ends inside stay;
 * ropes reaching the peg outside are cut and hang on as ghosts: R ↾ B = R ∩ B².
 */
export function makeFencedPegs(materials: LoomMaterials) {
  const { ribbonRed, ribbonGhost } = materials;
  const group = new THREE.Group();
  group.add(makeBoard(materials, 1.25, 1.0));
  const spots = squarePegs(0.3);
  const addSpot = ({ x, z }: THREE.Vector3) => group.add(makePeg(materials, x, z));
  forEach(Object.values(spots), addSpot);
  group.add(
    ...ropes(
      spots,
      [
        ["a", "b"],
        ["b", "c"],
        ["c", "a"],
      ],
      ribbonRed,
      "low"
    )
  );
  group.add(
    ...ropes(
      spots,
      [
        ["c", "d"],
        ["d", "a"],
        ["d", "d"],
      ],
      ribbonGhost,
      "low"
    )
  );
  group.add(...bambooFence(materials, 0.12, -0.12, 0.5, Math.PI * 0.87, Math.PI * 2.63));
  group.add(blade(materials, tie(spots.c, "low").lerp(tie(spots.d, "low"), 0.5).setY(0.36), 0.2));
  return group;
}

const createPeg = (index: number) => new THREE.Vector3(-0.5, 0, -0.3 + index * 0.2);

/**
 * Step 4 · application: pegs of A in a row, the two of C wearing gold collars. Ropes leave only
 * from C and drop their beads into the rattan basket: those beads are R[C].
 */
export function makeImageBasket(materials: LoomMaterials) {
  const { gold, rattan, ribbonCoral, ribbonTeal, ribbonRed, ribbonGhost } = materials;
  const group = new THREE.Group();
  group.add(makeBoard(materials, 1.3, 0.8));
  const pegs = map(range(4), createPeg);
  const isCollared = [true, true, false, false];
  const placePegWithCollar = ({ x, z }: THREE.Vector3, index: number) => {
    group.add(makePeg(materials, x, z));
    if (isCollared[index]) {
      const collar = place(new THREE.TorusGeometry(0.05, 0.013, 8, 20), gold, x, 0.27, z);
      collar.rotation.x = Math.PI / 2;
      group.add(collar);
    }
  };
  forEach(pegs, placePegWithCollar);
  const weave = rattan.clone();
  weave.side = THREE.DoubleSide;
  const basket = place(new THREE.CylinderGeometry(0.24, 0.18, 0.2, 24, 1, true), weave, 0.32, 0.15, 0);
  group.add(basket, place(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), rattan, 0.32, 0.06, 0));
  const beads = [new THREE.Vector3(0.26, 0.12, -0.06), new THREE.Vector3(0.38, 0.12, 0.06)];
  const placeBead = ({ x, y, z }: THREE.Vector3, index: number) =>
    place(new THREE.SphereGeometry(0.055, 16, 12), index === 0 ? ribbonCoral : ribbonTeal, x, y, z);
  group.add(...map(beads, placeBead));
  group.add(arcRibbon(tie(pegs[0], "high"), beads[0].clone().setY(0.2), ribbonRed, 0.32, 0.05));
  group.add(arcRibbon(tie(pegs[1], "high"), beads[1].clone().setY(0.2), ribbonRed, 0.28, -0.05));
  group.add(arcRibbon(tie(pegs[3], "low"), tie(pegs[2], "low"), ribbonGhost, 0.12, 0.04));
  return group;
}
