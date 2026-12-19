import * as THREE from "three";
import { flatMap, map, range, times } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { RAFT, crateSpot, floatSpot, makeCrate, makeFloat } from "@/components/formats/labs/arf-river-props";
import { makeIlirRaft, makeUluRaft, type RaftKey } from "@/components/formats/labs/arf-river-rafts";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate } from "./sculpt-muncar-mats";
import type { MusiMats } from "./sculpt-musi-mats";
import { CARGO, GAUGE, ILIR, POSTS_Z, RAFT_SCALE, ULU, ZERO_POSTS, postHeight } from "./sculpt-musi-example";

const S = RAFT_SCALE;
/** How far the loaded rafts sit below their empty waterline (the net load CARGO.crates − CARGO.floats). */
export const RIDE = -(CARGO.crates - CARGO.floats) * RAFT.sink * S;
/** Height of both decks above the river's surface once loaded. */
export const DECK_Y = RAFT.deck * S + RIDE;
const RAFT_KEYS: readonly RaftKey[] = ["ulu", "ilir"];
const AT: Readonly<Record<RaftKey, { readonly x: number; readonly z: number }>> = { ulu: ULU, ilir: ILIR };

/** Steps 2 and 3 · a raft house at the diorama's scale, already riding at the loaded depth. Origin at the river's surface. */
export function makeRaft(mats: MusiMats, key: RaftKey) {
  const body = key === "ulu" ? makeUluRaft(mats) : makeIlirRaft(mats);
  body.group.remove(body.hit);
  body.group.scale.setScalar(S);
  body.group.position.y = RIDE;
  return new THREE.Group().add(body.group);
}

/**
 * Step 4 · the same cargo on both decks: three crates of pempek and one yellow float on each raft. Origin on the
 * river's surface midway between the two rafts.
 */
export function makeTwinCargo(mats: MusiMats) {
  const midX = (ULU.x + ILIR.x) / 2;
  const items = flatMap(RAFT_KEYS, (key) => {
    const off = new THREE.Vector3(AT[key].x - midX, RIDE, AT[key].z - ULU.z);
    return [
      ...times(CARGO.crates, (k) => {
        const c = makeCrate(mats);
        c.scale.setScalar(S);
        c.position.copy(crateSpot(k).multiplyScalar(S).add(off));
        return c;
      }),
      ...times(CARGO.floats, (k) => {
        const f = makeFloat(mats);
        f.scale.setScalar(S);
        f.position.copy(floatSpot(k).multiplyScalar(S).add(off));
        return f;
      }),
    ];
  });
  return addAll(new THREE.Group(), ...items);
}

/**
 * Step 5 · the gauge post between the rafts, a white mark per unit, its plate showing the depth 2, and a gold rope
 * stretched across both decks: they ride exactly level. Origin on the river's surface at the gauge.
 */
export function makeWaterline(mats: MusiMats) {
  const group = new THREE.Group();
  const pole = place(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 10), mats.post, 0, 0.3, 0);
  const marks = map(range(-2, 6), (k) => place(new THREE.BoxGeometry(0.09, 0.008, 0.02), mats.sack, 0, RAFT.deck * S - k * RAFT.sink * S, 0.035));
  const plate = muncarPlate(String(CARGO.crates - CARGO.floats), 0.3, 0.32);
  plate.position.set(0, 0.88, 0.04);
  const span = ILIR.x - ULU.x + RAFT.w * S * 0.8;
  const rope = place(new THREE.CylinderGeometry(0.012, 0.012, span, 8), mats.line, 0, DECK_Y + 0.01, ULU.z - GAUGE.z + RAFT.d * S * 0.5);
  rope.rotation.z = Math.PI / 2;
  return addAll(group, pole, ...marks, plate, rope);
}

/**
 * Step 6 · three mooring posts for the three zeros, one brass band for each brace the zero hides: the natural 0
 * (none), 0_ℤ = [0, 0] (three) and 0_ℚ = [0_ℤ, 1_ℤ] (six), a painted plate on each. Origin on the river's surface
 * at the middle post.
 */
export function makeZeroPosts(mats: MusiMats) {
  const mid = ZERO_POSTS[1].x;
  return addAll(
    new THREE.Group(),
    ...flatMap(ZERO_POSTS, (p) => {
      const height = postHeight(p.depth);
      const x = p.x - mid;
      const plate = muncarPlate(p.text, p.w, 0.32);
      plate.position.set(x, height + 0.2, 0.06);
      const bands = times(p.depth, (k) => place(new THREE.TorusGeometry(0.06, 0.014, 6, 16), mats.float, x, 0.12 + k * 0.08, 0));
      bands.forEach(({ rotation }) => { rotation.x = Math.PI / 2; });
      return [place(new THREE.CylinderGeometry(0.05, 0.055, height + 0.15, 12), mats.post, x, (height + 0.15) / 2 - 0.15, 0), ...bands, plate];
    })
  );
}

export const POSTS_AT = { x: ZERO_POSTS[1].x, z: POSTS_Z };
