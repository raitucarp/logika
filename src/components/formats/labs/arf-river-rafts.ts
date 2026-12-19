import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { RAFT, makeDeck, makeHouse, mesh, type RiverMats } from "./arf-river-props";

export type RaftKey = "ulu" | "ilir";

export interface RaftBody {
  readonly key: RaftKey;
  readonly group: THREE.Group;
  /** The roof's own material, lit when the raft is hovered or picked. */
  readonly roof: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
}

/** The invisible box the pointer hits, around the whole raft and its house. */
function hitBox(mats: RiverMats, key: RaftKey) {
  const hit = mesh(new THREE.BoxGeometry(RAFT.w + 0.3, 0.95, RAFT.d + 0.1), mats.hit, 0, 0.35, 0);
  hit.userData.raft = key;
  return hit;
}

/**
 * Tukang Ulu's raft: three bundles of four bamboo poles running lengthwise, lashed at both ends and in the
 * middle, three cross beams, the plank deck and a house with a red roof.
 */
export function makeUluRaft(mats: RiverMats): RaftBody {
  const g = new THREE.Group();
  const pole = new THREE.CylinderGeometry(0.048, 0.048, RAFT.w, 10);
  const bundles = flatMap([-0.42, 0, 0.42], (z) =>
    map([[-0.05, -0.02], [0.05, -0.02], [-0.05, 0.07], [0.05, 0.07]], ([dz, y]) => {
      const m = mesh(pole, mats.bamboo, 0, y, z + dz);
      m.rotation.z = Math.PI / 2;
      return m;
    })
  );
  const ties = flatMap([-0.65, 0, 0.65], (x) => map([-0.42, 0, 0.42], (z) => mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 14), mats.bambooTie, x, 0.025, z)));
  ties.forEach(({ rotation }) => { rotation.y = Math.PI / 2; });
  const beams = map([-0.6, 0, 0.6], (x) => mesh(new THREE.BoxGeometry(0.07, 0.05, RAFT.d), mats.beam, x, 0.12, 0));
  const roof = mats.roofUlu.clone();
  const house = makeHouse(mats.wallUlu, roof, mats.beam);
  house.position.set(0, RAFT.deck, -0.3);
  const hit = hitBox(mats, "ulu");
  addAll(g, ...bundles, ...ties, ...beams, makeDeck(mats), house, hit);
  return { key: "ulu", group: g, roof, hit };
}

/**
 * Tukang Ilir's raft: five squared timber logs (balok kayu) lying crosswise, locked to two long beams with wooden
 * pegs, the same plank deck, and a house of the same size with a green roof. Built another way, it floats exactly
 * as deep.
 */
export function makeIlirRaft(mats: RiverMats): RaftBody {
  const g = new THREE.Group();
  const xs = [-0.64, -0.32, 0, 0.32, 0.64];
  const logs = map(xs, (x) => mesh(new THREE.BoxGeometry(0.24, 0.17, RAFT.d - 0.04), mats.log, x, 0.01, 0));
  const beams = map([-0.45, 0.45], (z) => mesh(new THREE.BoxGeometry(RAFT.w, 0.06, 0.08), mats.beam, 0, 0.125, z));
  const pegs = flatMap(xs, (x) => map([-0.45, 0.45], (z) => mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8), mats.peg, x, 0.165, z)));
  const roof = mats.roofIlir.clone();
  const house = makeHouse(mats.wallIlir, roof, mats.beam);
  house.position.set(0, RAFT.deck, -0.3);
  const hit = hitBox(mats, "ilir");
  addAll(g, ...logs, ...beams, ...pegs, makeDeck(mats), house, hit);
  return { key: "ilir", group: g, roof, hit };
}
