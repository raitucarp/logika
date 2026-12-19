import * as THREE from "three";
import { flatMap, map, range, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeLabelSprite } from "./three-label";

/** The eight subsets of {a, b, c}, indexed by bitmask. */
export const LABELS = ["∅", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"];
const POS_MAP: Record<number, [number, number]> = {
  0: [0, 0], 1: [-2.1, 0.4], 2: [0.0, -1.7], 4: [2.1, 0.5],
  3: [-1.9, -1.1], 5: [0.1, 1.85], 6: [2.0, -0.9], 7: [0, 0],
};

function coords(mask: number) {
  const level = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
  const [x, z] = POS_MAP[mask] ?? [0, 0];
  return new THREE.Vector3(x, (level - 1.5) * 1.25, z);
}

/** One line per pair of subsets that differ by a single member; those inside the chosen subset shine. */
const latticeEdges = (activeMask: number) =>
  flatMap(range(8), (mask) =>
    map(range(3).filter((bit) => (mask & (1 << bit)) === 0), (bit) => {
      const target = mask | (1 << bit);
      const isInSubset = (target & activeMask) === target;
      const look = isInSubset ? { color: 0x68b88a, opacity: 0.95 } : { color: 0x475569, opacity: 0.45 };
      return new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([coords(mask), coords(target)]),
        new THREE.LineBasicMaterial({ ...look, transparent: true })
      );
    })
  );

const nodeLook = (mask: number, activeMask: number) =>
  match({ isChosen: mask === activeMask, isSubset: (mask & activeMask) === mask })
    .with({ isChosen: true }, () => ({ color: 0xe88058, emissive: 0x7c2d12, labelColor: "#c85a32", scale: 1.3 }))
    .with({ isSubset: true }, () => ({ color: 0x57be8e, emissive: 0, labelColor: "#2d6a4f", scale: 1 }))
    .otherwise(() => ({ color: 0x475569, emissive: 0, labelColor: "#1e293b", scale: 1 }));

/** Builds the lattice of ℘({a, b, c}) and returns the spheres a pointer can pick. */
export function addLattice(root: THREE.Group, activeMask: number) {
  root.add(...latticeEdges(activeMask));
  const sphereGeo = new THREE.SphereGeometry(0.25, 24, 24);
  const nodes = times(8, (mask) => {
    const { color, emissive, labelColor, scale } = nodeLook(mask, activeMask);
    const { x, y, z } = coords(mask);
    const mesh = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.3 }));
    mesh.position.set(x, y, z);
    mesh.userData.mask = mask;
    mesh.scale.setScalar(scale);
    const sprite = makeLabelSprite(LABELS[mask], labelColor, "#ffffff");
    sprite.position.set(x, y + 0.48, z);
    return { mesh, sprite };
  });
  root.add(...flatMap(nodes, ({ mesh, sprite }) => [mesh, sprite]));
  return map(nodes, ({ mesh }) => mesh);
}
