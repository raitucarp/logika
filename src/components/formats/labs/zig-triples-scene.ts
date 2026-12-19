import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { panText, zigCode, zigPan } from "./zig-math";
import { addAll } from "@/lib/three-add";

/** Distance between pan centres, and the size of a pan. */
export const PITCH = 0.66;
const PAN = 0.56;

export interface TripleCellRig {
  readonly row: number;
  readonly k: number;
  readonly code: number;
  readonly heap: THREE.Mesh;
  readonly tag: THREE.Sprite;
  readonly hit: THREE.Mesh;
  /** Eased heap size 0 → 1. */
  s: number;
}

export interface TriplesRig {
  readonly cells: TripleCellRig[];
  readonly ring: THREE.Mesh;
  readonly rake: THREE.Group;
  /** Every screen label (row pairs, column k, heap numbers), sized in CSS pixels each frame. */
  readonly labels: THREE.Sprite[];
  /** Box (in the field's own frame) holding the dikes, heaps, rake and labels: what the camera must show. */
  readonly bounds: THREE.Box3;
}

const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** Centre of the pan in row `row` (a pair, front to back) and column k (left to right). */
export const cellAt = (rows: number, columns: number, row: number, k: number) =>
  new THREE.Vector3((k - (columns - 1) / 2) * PITCH, 0, (row - (rows - 1) / 2) * PITCH);

/** The salt farmer's rake (garu): a long handle and a toothed wooden head. */
function makeRake() {
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.7 });
  const g = new THREE.Group();
  const handle = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), wood, -0.22, 0.42, 0);
  handle.rotation.z = 0.55;
  g.add(handle, mesh(new THREE.BoxGeometry(0.05, 0.05, 0.34), wood, 0, 0.06, 0));
  forEach(range(6), (i) => g.add(mesh(new THREE.BoxGeometry(0.015, 0.07, 0.015), wood, 0, 0.01, -0.14 + i * 0.056)));
  return g;
}

/** Sun, the earthen dikes, one brine pan per cell, a hidden salt heap and number tag in each, row and column labels. */
export function buildTriplesScene(scene: THREE.Scene, root: THREE.Group, rows: number, columns: number): TriplesRig {
  scene.add(new THREE.HemisphereLight(0xf4f1e6, 0x8a6f55, 1.0));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.3);
  sun.position.set(3, 6, 4);
  scene.add(sun);

  const earth = new THREE.MeshStandardMaterial({ color: 0x8a6f55, roughness: 0.95 });
  const brine = new THREE.MeshStandardMaterial({ color: 0x8fbcc4, roughness: 0.12, metalness: 0.1 });
  const salt = new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.85, flatShading: true });
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  root.add(mesh(new THREE.BoxGeometry(columns * PITCH + 0.3, 0.12, rows * PITCH + 0.3), earth, 0, -0.06, 0));

  const brineGeo = new THREE.BoxGeometry(PAN, 0.02, PAN);
  const heapGeo = new THREE.ConeGeometry(0.2, 0.26, 9);
  const hitGeo = new THREE.BoxGeometry(PITCH, 0.3, PITCH);
  const cells = flatMap(range(rows), (row) =>
    map(range(columns), (k) => {
      const at = cellAt(rows, columns, row, k);
      root.add(mesh(brineGeo, brine, at.x, 0.005, at.z));
      const heap = mesh(heapGeo, salt, at.x, 0.13, at.z);
      heap.scale.setScalar(0.001);
      const code = zigCode({ n: row, m: k });
      const tag = makeScreenLabel(String(code), "#5b4632");
      tag.position.set(at.x, 0.42, at.z);
      tag.visible = false;
      const hit = mesh(hitGeo, hitMat, at.x, 0.1, at.z);
      hit.userData.key = `${row},${k}`;
      root.add(heap, tag, hit);
      return { row, k, code, heap, tag, hit, s: 0 };
    })
  );

  const rowLabels = map(range(rows), (row) => {
    const label = makeScreenLabel(panText(zigPan(row)), "#1f5c6e");
    label.position.copy(cellAt(rows, columns, row, -1.15)).setY(0.12);
    return label;
  });
  const columnLabels = map(range(columns), (k) => {
    const label = makeScreenLabel(String(k), "#8a3b2b");
    label.position.copy(cellAt(rows, columns, -0.8, k)).setY(0.12);
    return label;
  });
  addAll(root, ...rowLabels, ...columnLabels);

  const ring = mesh(new THREE.TorusGeometry(PAN * 0.62, 0.025, 8, 32), new THREE.MeshStandardMaterial({ color: 0x1f8f8a, emissive: 0x1f8f8a, emissiveIntensity: 0.6 }), 0, 0.03, 0);
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  const rake = makeRake();
  root.add(ring, rake);
  const corner = (row: number, k: number, y: number) => cellAt(rows, columns, row, k).setY(y);
  const bounds = new THREE.Box3(corner(-1.15, -1.85, -0.12), corner(rows - 0.5, columns - 0.5, 0.85));
  return { cells, ring, rake, labels: [...rowLabels, ...columnLabels, ...map(cells, "tag")], bounds };
}
