import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { RAFT, makeDeck, makeHouse, mesh, type RiverMaterials } from "./arithmetization-river-props";

export type RaftKey = "ulu" | "ilir";

export interface RaftBody {
  readonly key: RaftKey;
  readonly group: THREE.Group;
  /** The roof's own material, lit when the raft is hovered or picked. */
  readonly roof: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
}

/** The invisible box the pointer hits, around the whole raft and its house. */
function hitBox(materials: RiverMaterials, key: RaftKey) {
  const hit = mesh(new THREE.BoxGeometry(RAFT.width + 0.3, 0.95, RAFT.depth + 0.1), materials.hit, 0, 0.35, 0);
  hit.userData.raft = key;
  return hit;
}

const setRotationY = ({ rotation }: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
  rotation.y = Math.PI / 2;
};

/**
 * Tukang Ulu's raft: three bundles of four bamboo poles running lengthwise, lashed at both ends and in the
 * middle, three cross beams, the plank deck and a house with a red roof.
 */
export function makeUluRaft(materials: RiverMaterials): RaftBody {
  const group = new THREE.Group();
  const pole = new THREE.CylinderGeometry(0.048, 0.048, RAFT.width, 10);
  const createBundle = (z: number) => {
    const createOtherMesh = ([deltaZ, y]: number[]) => {
      const otherMesh = mesh(pole, materials.bamboo, 0, y, z + deltaZ);
      otherMesh.rotation.z = Math.PI / 2;
      return otherMesh;
    };
    return map(
      [
        [-0.05, -0.02],
        [0.05, -0.02],
        [-0.05, 0.07],
        [0.05, 0.07],
      ],
      createOtherMesh
    );
  };
  const bundles = flatMap([-0.42, 0, 0.42], createBundle);
  const createTieRow = (x: number) => {
    const createTie = (z: number) =>
      mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 14), materials.bambooTie, x, 0.025, z);
    return map([-0.42, 0, 0.42], createTie);
  };
  const ties = flatMap([-0.65, 0, 0.65], createTieRow);
  ties.forEach(setRotationY);
  const createCrossBeam = (x: number) =>
    mesh(new THREE.BoxGeometry(0.07, 0.05, RAFT.depth), materials.beam, x, 0.12, 0);
  const beams = map([-0.6, 0, 0.6], createCrossBeam);
  const roof = materials.roofUlu.clone();
  const house = makeHouse(materials.wallUlu, roof, materials.beam);
  house.position.set(0, RAFT.deck, -0.3);
  const hit = hitBox(materials, "ulu");
  addAll(group, ...bundles, ...ties, ...beams, makeDeck(materials), house, hit);
  return { key: "ulu", group, roof, hit };
}

/**
 * Tukang Ilir's raft: five squared timber logs (balok kayu) lying crosswise, locked to two long beams with wooden
 * pegs, the same plank deck, and a house of the same size with a green roof. Built another way, it floats exactly
 * as deep.
 */
export function makeIlirRaft(materials: RiverMaterials): RaftBody {
  const group = new THREE.Group();
  const xValues = [-0.64, -0.32, 0, 0.32, 0.64];
  const createLog = (x: number) =>
    mesh(new THREE.BoxGeometry(0.24, 0.17, RAFT.depth - 0.04), materials.log, x, 0.01, 0);
  const logs = map(xValues, createLog);
  const createLongBeam = (z: number) =>
    mesh(new THREE.BoxGeometry(RAFT.width, 0.06, 0.08), materials.beam, 0, 0.125, z);
  const beams = map([-0.45, 0.45], createLongBeam);
  const createPeg = (x: number) => {
    const createLockPeg = (z: number) =>
      mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8), materials.peg, x, 0.165, z);
    return map([-0.45, 0.45], createLockPeg);
  };
  const pegs = flatMap(xValues, createPeg);
  const roof = materials.roofIlir.clone();
  const house = makeHouse(materials.wallIlir, roof, materials.beam);
  house.position.set(0, RAFT.deck, -0.3);
  const hit = hitBox(materials, "ilir");
  addAll(group, ...logs, ...beams, ...pegs, makeDeck(materials), house, hit);
  return { key: "ilir", group, roof, hit };
}
