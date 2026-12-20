import * as THREE from "three";
import { flatMap, map, range, times } from "lodash-es";
import { addAll } from "@/lib/three-add";
import {
  RAFT,
  crateSpot,
  floatSpot,
  makeCrate,
  makeFloat,
} from "@/components/formats/labs/arithmetization-river-props";
import { makeIlirRaft, makeUluRaft, type RaftKey } from "@/components/formats/labs/arithmetization-river-rafts";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate } from "./sculpt-muncar-materials";
import type { MusiMaterials } from "./sculpt-musi-materials";
import { CARGO, GAUGE, ILIR, POSTS_Z, RAFT_SCALE, ULU, ZERO_POSTS, postHeight } from "./sculpt-musi-example";

interface ZeroPost {
  depth: number;
  x: number;
  text: string;
  width: number;
}

const SCALE = RAFT_SCALE;
/** How far the loaded rafts sit below their empty waterline (the net load CARGO.crates − CARGO.floats). */
export const RIDE = -(CARGO.crates - CARGO.floats) * RAFT.sink * SCALE;
/** Height of both decks above the river's surface once loaded. */
export const DECK_Y = RAFT.deck * SCALE + RIDE;
const RAFT_KEYS: readonly RaftKey[] = ["ulu", "ilir"];
const AT: Readonly<Record<RaftKey, { readonly x: number; readonly z: number }>> = { ulu: ULU, ilir: ILIR };

/** Steps 2 and 3 · a raft house at the diorama's scale, already riding at the loaded depth. Origin at the river's surface. */
export function makeRaft(materials: MusiMaterials, key: RaftKey) {
  const body = key === "ulu" ? makeUluRaft(materials) : makeIlirRaft(materials);
  body.group.remove(body.hit);
  body.group.scale.setScalar(SCALE);
  body.group.position.y = RIDE;
  return new THREE.Group().add(body.group);
}

/**
 * Step 4 · the same cargo on both decks: three crates of pempek and one yellow float on each raft. Origin on the
 * river's surface midway between the two rafts.
 */
export function makeTwinCargo(materials: MusiMaterials) {
  const midX = (ULU.x + ILIR.x) / 2;
  const createItem = (key: RaftKey) => {
    const off = new THREE.Vector3(AT[key].x - midX, RIDE, AT[key].z - ULU.z);
    const createRaftCrate = (index: number) => {
      const group = makeCrate(materials);
      group.scale.setScalar(SCALE);
      group.position.copy(crateSpot(index).multiplyScalar(SCALE).add(off));
      return group;
    };
    const createRaftFloat = (index: number) => {
      const group = makeFloat(materials);
      group.scale.setScalar(SCALE);
      group.position.copy(floatSpot(index).multiplyScalar(SCALE).add(off));
      return group;
    };
    return [...times(CARGO.crates, createRaftCrate), ...times(CARGO.floats, createRaftFloat)];
  };
  const items = flatMap(RAFT_KEYS, createItem);
  return addAll(new THREE.Group(), ...items);
}

/**
 * Step 5 · the gauge post between the rafts, a white mark per unit, its plate showing the depth 2, and a gold rope
 * stretched across both decks: they ride exactly level. Origin on the river's surface at the gauge.
 */
export function makeWaterline(materials: MusiMaterials) {
  const group = new THREE.Group();
  const pole = place(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 10), materials.post, 0, 0.3, 0);
  const placeIndex = (index: number) =>
    place(
      new THREE.BoxGeometry(0.09, 0.008, 0.02),
      materials.sack,
      0,
      RAFT.deck * SCALE - index * RAFT.sink * SCALE,
      0.035
    );
  const marks = map(range(-2, 6), placeIndex);
  const plate = muncarPlate(String(CARGO.crates - CARGO.floats), 0.3, 0.32);
  plate.position.set(0, 0.88, 0.04);
  const span = ILIR.x - ULU.x + RAFT.width * SCALE * 0.8;
  const rope = place(
    new THREE.CylinderGeometry(0.012, 0.012, span, 8),
    materials.line,
    0,
    DECK_Y + 0.01,
    ULU.z - GAUGE.z + RAFT.depth * SCALE * 0.5
  );
  rope.rotation.z = Math.PI / 2;
  return addAll(group, pole, ...marks, plate, rope);
}

const setRotationX = ({ rotation }: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
  rotation.x = Math.PI / 2;
};

/**
 * Step 6 · three mooring posts for the three zeros, one brass band for each brace the zero hides: the natural 0
 * (none), 0_ℤ = [0, 0] (three) and 0_ℚ = [0_ℤ, 1_ℤ] (six), a painted plate on each. Origin on the river's surface
 * at the middle post.
 */
export function makeZeroPosts(materials: MusiMaterials) {
  const mid = ZERO_POSTS[1].x;
  const createMooringPost = (zeroPost: ZeroPost) => {
    const height = postHeight(zeroPost.depth);
    const x = zeroPost.x - mid;
    const plate = muncarPlate(zeroPost.text, zeroPost.width, 0.32);
    plate.position.set(x, height + 0.2, 0.06);
    const createBand = (index: number) =>
      place(new THREE.TorusGeometry(0.06, 0.014, 6, 16), materials.float, x, 0.12 + index * 0.08, 0);
    const bands = times(zeroPost.depth, createBand);
    bands.forEach(setRotationX);
    return [
      place(
        new THREE.CylinderGeometry(0.05, 0.055, height + 0.15, 12),
        materials.post,
        x,
        (height + 0.15) / 2 - 0.15,
        0
      ),
      ...bands,
      plate,
    ];
  };
  return addAll(new THREE.Group(), ...flatMap(ZERO_POSTS, createMooringPost));
}

export const POSTS_AT = { x: ZERO_POSTS[1].x, z: POSTS_Z };
