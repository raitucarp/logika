import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { createLoomMats, makePegBoard, makeTurntable, type LoomMats } from "./sculpt-loom-pegs";
import { makeFencedPegs, makeImageBasket } from "./sculpt-loom-cuts";
import { makeClosureBeam, makeKnotRack } from "./sculpt-loom-knots";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "relation-loom";
const DECK_TOP = -0.6;
const HALF = 2.5;
const WARP_COLORS = [0x2bb3a3, 0xe6be5c, 0xf06449, 0x3b3f8f];

/** Labels live in `copy/assembly3d.json` under `parts["relation-loom"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The workshop floor: a teak deck with a rattan border, and a big upright loom along the back edge. */
function buildWorkshop(root: THREE.Group, mats: LoomMats) {
  const { darkTeak, rattan, teak } = mats;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), darkTeak, 0, DECK_TOP - 0.15, 0));
  forEach([-1, 1], (side) => {
    root.add(place(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.08, 0.12), rattan, 0, DECK_TOP + 0.02, side * HALF));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, HALF * 2), rattan, side * HALF, DECK_TOP + 0.02, 0));
  });
  const backZ = -HALF + 0.22;
  forEach([-1.9, 1.9], (x) => root.add(place(new THREE.BoxGeometry(0.12, 1.5, 0.12), teak, x, DECK_TOP + 0.75, backZ)));
  forEach([0.35, 1.35], (y) => {
    const beam = place(new THREE.CylinderGeometry(0.06, 0.06, 3.9, 16), darkTeak, 0, DECK_TOP + y, backZ);
    beam.rotation.z = Math.PI / 2;
    root.add(beam);
  });
  const warp = map(WARP_COLORS, (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
  root.add(
    ...map(range(28), (i) =>
      place(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 5), warp[i % 4], -1.75 + i * 0.13, DECK_TOP + 0.85, backZ)
    )
  );
}

/**
 * "Bengkel Penenun Relasi": a weaving workshop where relations are ropes between pegs. Steps:
 * a peg board with R and S → the turntable of the converse → the bamboo fence of restriction →
 * the basket of application R[C] → the knot rack of the relative product → the cloth beam of R⁺ and R*.
 */
export function buildRelationLoomDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createLoomMats(pbr);
  buildWorkshop(root, mats);

  registerPart(1, labelFor(1), makePegBoard(mats), at(-1.6, -1.25), at(-2.3, -1.9, 1.0), 0.8);
  registerPart(2, labelFor(2), makeTurntable(mats), at(1.6, -1.25), at(2.3, -1.9, 1.0), 0.8);

  const fence = makeFencedPegs(mats);
  fence.rotation.y = 0.25;
  registerPart(3, labelFor(3), fence, at(-1.65, 0.6), at(-2.5, 1.1, 0.9), 0.8);

  const basket = makeImageBasket(mats);
  basket.rotation.y = -0.25;
  registerPart(4, labelFor(4), basket, at(1.65, 0.6), at(2.5, 1.1, 0.9), 0.8);

  registerPart(5, labelFor(5), makeKnotRack(mats), at(0, 1.75), at(0, 2.7, 0.9), 0.8);
  registerPart(6, labelFor(6), makeClosureBeam(mats), at(0, -0.4), at(0, -0.4, 1.6), 0.9);
}
