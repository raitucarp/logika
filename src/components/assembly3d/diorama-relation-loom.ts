import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { makePegBoard, makeTurntable } from "./sculpt-loom-pegs";
import { createLoomMaterials, type LoomMaterials } from "./sculpt-loom-materials";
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

const createMeshStandardMaterial = (warpColor: number) =>
  new THREE.MeshStandardMaterial({ color: warpColor, roughness: 0.7 });

/** The workshop floor: a teak deck with a rattan border, and a big upright loom along the back edge. */
function buildWorkshop(root: THREE.Group, materials: LoomMaterials) {
  const { darkTeak, rattan, teak } = materials;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), darkTeak, 0, DECK_TOP - 0.15, 0));
  const placeDeckBorder = (side: number) => {
    root.add(place(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.08, 0.12), rattan, 0, DECK_TOP + 0.02, side * HALF));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, HALF * 2), rattan, side * HALF, DECK_TOP + 0.02, 0));
  };
  forEach([-1, 1], placeDeckBorder);
  const backZ = -HALF + 0.22;
  const addRoot = (x: number) =>
    root.add(place(new THREE.BoxGeometry(0.12, 1.5, 0.12), teak, x, DECK_TOP + 0.75, backZ));
  forEach([-1.9, 1.9], addRoot);
  const placeLoomBeam = (y: number) => {
    const beam = place(new THREE.CylinderGeometry(0.06, 0.06, 3.9, 16), darkTeak, 0, DECK_TOP + y, backZ);
    beam.rotation.z = Math.PI / 2;
    root.add(beam);
  };
  forEach([0.35, 1.35], placeLoomBeam);
  const warp = map(WARP_COLORS, createMeshStandardMaterial);
  const placeIndex = (index: number) =>
    place(
      new THREE.CylinderGeometry(0.008, 0.008, 1.0, 5),
      warp[index % 4],
      -1.75 + index * 0.13,
      DECK_TOP + 0.85,
      backZ
    );
  root.add(...map(range(28), placeIndex));
}

/**
 * "Bengkel Penenun Relasi": a weaving workshop where relations are ropes between pegs. Steps:
 * a peg board with R and S → the turntable of the converse → the bamboo fence of restriction →
 * the basket of application R[C] → the knot rack of the relative product → the cloth beam of R⁺ and R*.
 */
export function buildRelationLoomDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createLoomMaterials(surface);
  buildWorkshop(root, materials);

  registerPart(1, labelFor(1), makePegBoard(materials), at(-1.6, -1.25), at(-2.3, -1.9, 1.0), 0.8);
  registerPart(2, labelFor(2), makeTurntable(materials), at(1.6, -1.25), at(2.3, -1.9, 1.0), 0.8);

  const fence = makeFencedPegs(materials);
  fence.rotation.y = 0.25;
  registerPart(3, labelFor(3), fence, at(-1.65, 0.6), at(-2.5, 1.1, 0.9), 0.8);

  const basket = makeImageBasket(materials);
  basket.rotation.y = -0.25;
  registerPart(4, labelFor(4), basket, at(1.65, 0.6), at(2.5, 1.1, 0.9), 0.8);

  registerPart(5, labelFor(5), makeKnotRack(materials), at(0, 1.75), at(0, 2.7, 0.9), 0.8);
  registerPart(6, labelFor(6), makeClosureBeam(materials), at(0, -0.4), at(0, -0.4, 1.6), 0.9);
}
