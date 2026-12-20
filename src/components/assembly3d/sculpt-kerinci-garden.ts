import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { KerinciMaterials } from "./sculpt-kerinci-materials";

/** The bench's top, its size, and how high it stands above the terrace. */
export const BENCH_HEIGHT = 0.5;
export const BENCH_WIDTH = 3.0;
export const BENCH_DEPTH = 1.4;

/**
 * The tea garden of Kayu Aro (not a part): a terrace of red-brown soil, clipped tea bushes in rows along the
 * contour behind it, a few shade trees, and the blue cone of Gunung Kerinci with a wisp at its crater.
 */
export function buildGarden(root: THREE.Group, materials: KerinciMaterials, floorY: number) {
  const { soil, bushDark, bush, darkTeak, mountain } = materials;
  root.add(place(new THREE.BoxGeometry(6.4, 0.16, 4.6), soil, 0, floorY - 0.08, 0.1));
  const plantBushRow = (index: number) => {
    const row = place(
      new THREE.CapsuleGeometry(0.2, 5.2, 6, 12),
      index % 2 ? bushDark : bush,
      0,
      floorY + 0.2 + index * 0.12,
      -1.75 - index * 0.42
    );
    row.rotation.z = Math.PI / 2;
    root.add(row);
  };
  forEach(range(3), plantBushRow);
  const plantShadeTree = (x: number) => {
    root.add(place(new THREE.CylinderGeometry(0.035, 0.05, 0.9, 8), darkTeak, x, floorY + 0.45, -1.4));
    root.add(place(new THREE.SphereGeometry(0.36, 16, 12), bushDark, x, floorY + 1.0, -1.4));
  };
  forEach([-2.6, 2.6], plantShadeTree);
  const kerinci = place(new THREE.ConeGeometry(1.9, 1.5, 28), mountain, 1.2, floorY + 0.75, -3.6);
  const wisp = place(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 1, transparent: true, opacity: 0.8 }),
    1.3,
    floorY + 1.65,
    -3.6
  );
  wisp.scale.set(1.6, 0.6, 1);
  root.add(kerinci, wisp);
}

/** Step 1 · Nek Saniah's teak bench: a thick top on four legs, with a stretcher between the legs. Origin on the terrace. */
export function makeBench(materials: KerinciMaterials) {
  const { teak, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(BENCH_WIDTH, 0.07, BENCH_DEPTH), teak, 0, BENCH_HEIGHT - 0.035, 0));
  group.add(
    place(new THREE.BoxGeometry(BENCH_WIDTH + 0.06, 0.04, BENCH_DEPTH + 0.06), darkTeak, 0, BENCH_HEIGHT - 0.09, 0)
  );
  const placeBenchLeg = ([screenX, size]: number[]) =>
    place(
      new THREE.BoxGeometry(0.08, BENCH_HEIGHT - 0.1, 0.08),
      darkTeak,
      screenX * (BENCH_WIDTH / 2 - 0.12),
      (BENCH_HEIGHT - 0.1) / 2,
      size * (BENCH_DEPTH / 2 - 0.12)
    );
  group.add(
    ...map(
      [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ],
      placeBenchLeg
    ),
    place(new THREE.BoxGeometry(BENCH_WIDTH - 0.3, 0.05, 0.05), darkTeak, 0, 0.12, 0)
  );
  return group;
}
