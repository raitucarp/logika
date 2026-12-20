import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { mesh } from "./rational-glass";

/** A low teak rack along z, holding one class of glasses: one rack, one rational number. */
export function makeTray(length: number) {
  const group = new THREE.Group();
  const weave = new THREE.MeshStandardMaterial({ color: 0xb07a44, roughness: 0.7, transparent: true, opacity: 0 });
  const rim = new THREE.MeshStandardMaterial({ color: 0x5e3a20, roughness: 0.7, transparent: true, opacity: 0 });
  addAll(group, mesh(new THREE.BoxGeometry(0.62, 0.025, length), weave, 0, -0.005, 0));
  const addAllSide = (side: number) =>
    addAll(
      group,
      mesh(new THREE.BoxGeometry(0.04, 0.05, length), rim, side * 0.31, 0.01, 0),
      mesh(new THREE.BoxGeometry(0.62, 0.05, 0.04), rim, 0, 0.01, (side * length) / 2)
    );
  forEach([-1, 1], addAllSide);
  return { group, materials: [weave, rim] };
}

/** Rows of clipped tea bushes on the slope behind the bench, the way Kayu Aro's gardens run along the contour. */
function teaRows(halfWidth: number) {
  const leaf = new THREE.MeshStandardMaterial({ color: 0x5f8f3e, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a7432, roughness: 0.9 });
  const createRow = (index: number) => {
    const row = mesh(
      new THREE.CapsuleGeometry(0.28, halfWidth * 2 + 2.6, 6, 12),
      index % 2 ? dark : leaf,
      0,
      -0.35 + index * 0.32,
      -2.3 - index * 0.85
    );
    row.rotation.z = Math.PI / 2;
    return row;
  };
  return map(range(3), createRow);
}

/**
 * The bench in warm morning light: a teak table on a terrace of the tea garden, the bush rows behind it, and the
 * blue cone of Gunung Kerinci far off.
 */
export function addBench(scene: THREE.Scene, root: THREE.Group, halfWidth: number, halfDepth: number) {
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xfff0d6, 1.5);
  sun.position.set(2.5, 5, 3.5);
  scene.add(sun);
  const teak = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.6 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x5e3a20, roughness: 0.7 });
  const ground = mesh(
    new THREE.PlaneGeometry(40, 30),
    new THREE.MeshStandardMaterial({ color: 0xc9b07a, roughness: 0.95 }),
    0,
    -0.62,
    -4
  );
  ground.rotation.x = -Math.PI / 2;
  const kerinci = mesh(
    new THREE.ConeGeometry(4.5, 3.4, 40),
    new THREE.MeshStandardMaterial({ color: 0x8aa0b4, roughness: 0.95 }),
    1.5,
    1.0,
    -12
  );
  const createBenchLeg = ([screenX, size]: number[]) =>
    mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), edge, screenX * (halfWidth - 0.12), -0.37, size * (halfDepth - 0.12));
  addAll(
    root,
    ground,
    kerinci,
    mesh(new THREE.BoxGeometry(halfWidth * 2, 0.08, halfDepth * 2), teak, 0, -0.04, 0),
    mesh(new THREE.BoxGeometry(halfWidth * 2 + 0.08, 0.05, halfDepth * 2 + 0.08), edge, 0, -0.1, 0),
    ...map(
      [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ],
      createBenchLeg
    ),
    ...teaRows(halfWidth)
  );
}
