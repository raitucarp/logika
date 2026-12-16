import * as THREE from "three";
import { flatMap, forEach, map, range, toPairs } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { addYard, box, carvedTexture, frame, hitPlane, std, type BenchKey } from "./rln-bench-props";
import { buildRuler } from "./rln-bench-ruler";
import { addAll } from "@/lib/three-add";

/** What the bench shows: floor m, panels n, ruler marked every 1/d (batten between a/d and (a+1)/d), and tag texts. */
export interface BenchSpec {
  m: number;
  n: number;
  d: number;
  a: number;
  tags: { floor: string; panel: string; overlap: string; corner: string; side: string; lo: string; hi: string };
}

export interface BenchRig {
  targets: THREE.Mesh[];
  glow: Record<BenchKey, THREE.MeshStandardMaterial[]>;
  labels: THREE.Sprite[];
  /** Box (root frame) round everything that must stay in view. */
  bounds: THREE.Box3;
  /** The two panels, lowered into place after a rebuild. */
  drops: THREE.Group[];
}

/** The floor is F wide, centred at x = FX. */
const F = 2.4;
const FX = -0.85;
const HALF = F / 2;
const label = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");

/** One carved panel of side w at (x, z), in its own group so it can be lowered in. */
function panel(w: number, x: number, z: number, y: number, ground: string, accent: string, key: BenchKey) {
  const mat = std(0xffffff, { map: carvedTexture(ground, accent) });
  const mesh = box(w, 0.05, w, mat, x, y, z);
  mesh.userData.key = key;
  return { group: addAll(new THREE.Group(), mesh), mesh, mat };
}

/**
 * The carpenters' bench by the tongkonan: a plank floor of side m (unit grid when small) on short stilts, panel A
 * (side n) in its front-left corner and panel B in the back-right, the overlap (side p = 2n − m) framed in orange,
 * the two bare corners (side q = m − n) framed in teal, and beside it the measuring panel with batten and ruler.
 */
export function buildBenchScene(scene: THREE.Scene, root: THREE.Group, spec: BenchSpec): BenchRig {
  const u = F / spec.m;
  const nw = spec.n * u;
  const qw = (spec.m - spec.n) * u;
  const pw = (2 * spec.n - spec.m) * u;
  addYard(scene, root, FX, HALF);

  const floorMat = std(0xe2c08a, { roughness: 0.8 });
  const floorMesh = box(F, 0.1, F, floorMat, FX, -0.05, 0);
  floorMesh.userData.key = "floor";
  const seam = std(0x8a5a32);
  const grid = spec.m <= 17 ? flatMap(range(1, spec.m), (i) => [box(0.012, 0.004, F, seam, FX - HALF + i * u, 0.002, 0), box(F, 0.004, 0.012, seam, FX, 0.002, -HALF + i * u)]) : [];

  const a = panel(nw, FX - HALF + nw / 2, HALF - nw / 2, 0.03, "#a8322a", "#e8b84a", "panelA");
  const b = panel(nw, FX + HALF - nw / 2, -HALF + nw / 2, 0.085, "#d9a43a", "#a8322a", "panelB");
  const orange = std(0xe98a3a, { emissive: 0x7a3a0a, emissiveIntensity: 0.3 });
  const overlapHit = hitPlane(pw, FX, 0.118, 0, "overlap", 0xe98a3a, 0.35);
  const teal = std(0x1f7f78);
  const corners = map([[-1, -1, "cornerL"], [1, 1, "cornerR"]] as [number, number, BenchKey][], ([sx, sz, key]) =>
    hitPlane(qw, FX + sx * (HALF - qw / 2), 0.006, sz * (HALF - qw / 2), key, 0x2a9d8f, 0.28)
  );
  addAll(root, floorMesh, ...grid, a.group, b.group, frame(pw, orange, FX, 0.12, 0), overlapHit, ...corners,
    ...map(corners, (c) => frame(qw, teal, c.position.x, 0.012, c.position.z, 0.018)));

  const tagAt = (text: string, x: number, y: number, z: number) => {
    const s = label(text);
    s.position.set(x, y, z);
    return s;
  };
  const floorLabels = [
    tagAt(spec.tags.floor, FX, 0.06, HALF + 0.22),
    tagAt(spec.tags.panel, FX - HALF + qw / 2, 0.2, HALF - qw / 2),
    tagAt(spec.tags.panel, FX + HALF - qw / 2, 0.26, -HALF + qw / 2),
    tagAt(spec.tags.overlap, FX, 0.3, 0),
    ...map(corners, (c) => tagAt(spec.tags.corner, c.position.x, 0.18, c.position.z)),
  ];
  const ruler = buildRuler(spec.d, spec.a, { side: spec.tags.side, lo: spec.tags.lo, hi: spec.tags.hi }, label);
  addAll(root, ...floorLabels, ...ruler.meshes);

  const glow: Record<BenchKey, THREE.MeshStandardMaterial[]> = {
    floor: [floorMat], panelA: [a.mat], panelB: [b.mat], overlap: [overlapHit.material as THREE.MeshStandardMaterial],
    cornerL: [corners[0].material as THREE.MeshStandardMaterial], cornerR: [corners[1].material as THREE.MeshStandardMaterial],
    batten: [], ruler: [],
  };
  forEach(toPairs(ruler.glow), ([k, mats]) => { glow[k as BenchKey] = mats ?? []; });
  const bounds = new THREE.Box3().setFromPoints([
    new THREE.Vector3(FX - HALF, -0.36, -HALF), new THREE.Vector3(FX + HALF, 0.32, HALF + 0.3), ...ruler.points,
  ]);
  return {
    targets: [overlapHit, ...corners, a.mesh, b.mesh, floorMesh, ...ruler.targets],
    glow,
    labels: [...floorLabels, ...ruler.labels],
    bounds,
    drops: [a.group, b.group],
  };
}
