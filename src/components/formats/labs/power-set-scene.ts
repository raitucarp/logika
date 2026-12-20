import * as THREE from "three";
import { flatMap, map, range, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeLabelSprite } from "./three-label";

interface CollectNodePartsInput {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  sprite: THREE.Sprite;
}

interface ReadMeshInput {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
}

/** The eight subsets of {a, b, c}, indexed by bitmask. */
export const LABELS = ["∅", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"];
const POSITION_MAP: Record<number, [number, number]> = {
  0: [0, 0],
  1: [-2.1, 0.4],
  2: [0.0, -1.7],
  4: [2.1, 0.5],
  3: [-1.9, -1.1],
  5: [0.1, 1.85],
  6: [2.0, -0.9],
  7: [0, 0],
};

function coordinates(mask: number) {
  const level = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
  const [x, z] = POSITION_MAP[mask] ?? [0, 0];
  return new THREE.Vector3(x, (level - 1.5) * 1.25, z);
}

/** One line per pair of subsets that differ by a single member; those inside the chosen subset shine. */
const latticeEdges = (activeMask: number) => {
  const createLatticeEdge = (mask: number) => {
    const isMissingMember = (bit: number) => (mask & (1 << bit)) === 0;
    const createLine = (bit: number) => {
      const target = mask | (1 << bit);
      const isInSubset = (target & activeMask) === target;
      const look = isInSubset ? { color: 0x68b88a, opacity: 0.95 } : { color: 0x475569, opacity: 0.45 };
      return new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([coordinates(mask), coordinates(target)]),
        new THREE.LineBasicMaterial({ ...look, transparent: true })
      );
    };
    return map(range(3).filter(isMissingMember), createLine);
  };
  return flatMap(range(8), createLatticeEdge);
};

const whenChosen = () => ({ color: 0xe88058, emissive: 0x7c2d12, labelColor: "#c85a32", scale: 1.3 });
const whenSubset = () => ({ color: 0x57be8e, emissive: 0, labelColor: "#2d6a4f", scale: 1 });
const otherwisePlainNode = () => ({ color: 0x475569, emissive: 0, labelColor: "#1e293b", scale: 1 });

const nodeLook = (mask: number, activeMask: number) =>
  match({ isChosen: mask === activeMask, isSubset: (mask & activeMask) === mask })
    .with({ isChosen: true }, whenChosen)
    .with({ isSubset: true }, whenSubset)
    .otherwise(otherwisePlainNode);

const collectNodeParts = ({ mesh, sprite }: CollectNodePartsInput) => [mesh, sprite];
const readMesh = ({ mesh }: ReadMeshInput) => mesh;

/** Builds the lattice of ℘({a, b, c}) and returns the spheres a pointer can pick. */
export function addLattice(root: THREE.Group, activeMask: number) {
  root.add(...latticeEdges(activeMask));
  const sphereGeometry = new THREE.SphereGeometry(0.25, 24, 24);
  const createNode = (mask: number) => {
    const { color, emissive, labelColor, scale } = nodeLook(mask, activeMask);
    const { x, y, z } = coordinates(mask);
    const mesh = new THREE.Mesh(sphereGeometry, new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.3 }));
    mesh.position.set(x, y, z);
    mesh.userData.mask = mask;
    mesh.scale.setScalar(scale);
    const sprite = makeLabelSprite(LABELS[mask], labelColor, "#ffffff");
    sprite.position.set(x, y + 0.48, z);
    return { mesh, sprite };
  };
  const nodes = times(8, createNode);
  root.add(...flatMap(nodes, collectNodeParts));
  return map(nodes, readMesh);
}
