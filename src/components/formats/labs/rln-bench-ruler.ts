import * as THREE from "three";
import { floor, map, range } from "lodash-es";
import { box, carvedTexture, std } from "./rln-bench-props";

/** The measuring panel (side 1) sits on a trestle at x = MX; the ruler reaches 2.1 sides. */
export const MX = 1.75;
const SIDE = 1;
const REACH = 2.1;
const TOP = 0.06;
/** Unit vectors along the diagonal (front-left → back-right) and across it (towards front-right). */
const DIR = new THREE.Vector3(1, 0, -1).normalize();
const ACROSS = new THREE.Vector3(1, 0, 1).normalize();
const START = new THREE.Vector3(MX - SIDE / 2, 0, SIDE / 2);
const along = (t: number, off: number, y: number) => START.clone().addScaledVector(DIR, t * SIDE).addScaledVector(ACROSS, off).setY(y);

export interface RulerParts {
  readonly meshes: THREE.Object3D[];
  readonly targets: THREE.Mesh[];
  readonly glow: Record<"batten" | "ruler", THREE.MeshStandardMaterial[]>;
  readonly labels: THREE.Sprite[];
  readonly points: THREE.Vector3[];
}

/** A thin bar from a to b (for leader lines and ticks). */
function bar(a: THREE.Vector3, b: THREE.Vector3, thick: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = box(thick, thick, len, mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.lookAt(b);
  return m;
}

/**
 * A carved panel of side 1 on a trestle, the diagonal batten laid corner to corner (length √2), and a bamboo ruler
 * beside it marked every 1/d; the batten ends between the marks a/d and (a+1)/d, which are tagged with leaders.
 */
export function buildRuler(d: number, a: number, tags: { readonly side: string; readonly lo: string; readonly hi: string }, label: (t: string) => THREE.Sprite): RulerParts {
  const wood = std(0x6b4226);
  const panel = box(SIDE, 0.05, SIDE, std(0xffffff, { map: carvedTexture("#a8322a", "#e8b84a") }), MX, TOP - 0.025, 0);
  const trestle = map([-0.32, 0.32], (dz) => box(0.9, 0.3, 0.06, wood, MX, -0.17, dz));
  const battenMat = std(0xd9b66a, { roughness: 0.5 });
  const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, Math.SQRT2 * SIDE, 12), battenMat);
  batten.position.copy(along(Math.SQRT2 / 2, 0, TOP + 0.025));
  batten.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR);
  batten.userData.key = "batten";

  const rulerMat = std(0xc9a35d, { roughness: 0.55 });
  const strip = box(0.08, 0.014, REACH * SIDE, rulerMat, 0, 0, 0);
  strip.position.copy(along(REACH / 2, 0.1, TOP + 0.008));
  strip.lookAt(along(REACH, 0.1, TOP + 0.008));
  strip.userData.key = "ruler";

  const ink = std(0x2b1a0e);
  const hot = std(0xc0392b, { emissive: 0x5a120a, emissiveIntensity: 0.5 });
  const ticks = map(range(0, floor(REACH * d) + 1), (k) => {
    const isLong = k % d === 0;
    const mat = k === a || k === a + 1 ? hot : ink;
    return bar(along(k / d, 0.06, TOP + 0.017), along(k / d, isLong ? 0.14 : 0.1, TOP + 0.017), isLong ? 0.012 : 0.007, mat);
  });

  const loAt = along(a / d - 0.36, 0.42, 0.2);
  const hiAt = along((a + 1) / d + 0.36, 0.42, 0.2);
  const lo = label(tags.lo);
  const hi = label(tags.hi);
  lo.position.copy(loAt);
  hi.position.copy(hiAt);
  const leaders = [bar(along(a / d, 0.14, TOP + 0.02), loAt, 0.008, hot), bar(along((a + 1) / d, 0.14, TOP + 0.02), hiAt, 0.008, hot)];
  const side = label(tags.side);
  side.position.set(MX, 0.12, SIDE / 2 + 0.16);

  const points = [
    new THREE.Vector3(MX - SIDE / 2, -0.3, -SIDE / 2), new THREE.Vector3(MX + SIDE / 2, 0.1, SIDE / 2 + 0.2),
    along(REACH, 0.2, 0.05), loAt, hiAt,
  ];
  panel.userData.key = "batten";
  return {
    meshes: [panel, ...trestle, batten, strip, ...ticks, ...leaders, lo, hi, side],
    targets: [batten, strip, panel],
    glow: { batten: [battenMat], ruler: [rulerMat] },
    labels: [lo, hi, side],
    points,
  };
}
