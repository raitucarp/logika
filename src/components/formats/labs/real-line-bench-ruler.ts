import * as THREE from "three";
import { floor, map, range } from "lodash-es";
import { box, carvedTexture, standard } from "./real-line-bench-props";

/** The measuring panel (side 1) sits on a trestle at x = MX; the ruler reaches 2.1 sides. */
export const PANEL_X = 1.75;
const SIDE = 1;
const REACH = 2.1;
const TOP = 0.06;
/** Unit vectors along the diagonal (front-left → back-right) and across it (towards front-right). */
const DIRECTION = new THREE.Vector3(1, 0, -1).normalize();
const ACROSS = new THREE.Vector3(1, 0, 1).normalize();
const START = new THREE.Vector3(PANEL_X - SIDE / 2, 0, SIDE / 2);
const along = (sideLengths: number, off: number, y: number) =>
  START.clone()
    .addScaledVector(DIRECTION, sideLengths * SIDE)
    .addScaledVector(ACROSS, off)
    .setY(y);

export interface RulerParts {
  readonly meshes: THREE.Object3D[];
  readonly targets: THREE.Mesh[];
  readonly glow: Record<"batten" | "ruler", THREE.MeshStandardMaterial[]>;
  readonly labels: THREE.Sprite[];
  readonly points: THREE.Vector3[];
}

/** A thin bar from a to b (for leader lines and ticks). */
function bar(firstVector: THREE.Vector3, secondVector: THREE.Vector3, thick: number, material: THREE.Material) {
  const length = firstVector.distanceTo(secondVector);
  const mesh = box(
    thick,
    thick,
    length,
    material,
    (firstVector.x + secondVector.x) / 2,
    (firstVector.y + secondVector.y) / 2,
    (firstVector.z + secondVector.z) / 2
  );
  mesh.lookAt(secondVector);
  return mesh;
}

interface Tags {
  readonly side: string;
  readonly low: string;
  readonly high: string;
}

type LabelFunction = (text: string) => THREE.Sprite;

/**
 * A carved panel of side 1 on a trestle, the diagonal batten laid corner to corner (length √2), and a bamboo ruler
 * beside it marked every 1/d; the batten ends between the marks a/d and (a+1)/d, which are tagged with leaders.
 */
export function buildRuler(denominator: number, numerator: number, tags: Tags, label: LabelFunction): RulerParts {
  const wood = standard(0x6b4226);
  const panel = box(
    SIDE,
    0.05,
    SIDE,
    standard(0xffffff, { map: carvedTexture("#a8322a", "#e8b84a") }),
    PANEL_X,
    TOP - 0.025,
    0
  );
  const createTrestleBeam = (offsetZ: number) => box(0.9, 0.3, 0.06, wood, PANEL_X, -0.17, offsetZ);
  const trestle = map([-0.32, 0.32], createTrestleBeam);
  const battenMaterial = standard(0xd9b66a, { roughness: 0.5 });
  const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, Math.SQRT2 * SIDE, 12), battenMaterial);
  batten.position.copy(along(Math.SQRT2 / 2, 0, TOP + 0.025));
  batten.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIRECTION);
  batten.userData.key = "batten";

  const rulerMaterial = standard(0xc9a35d, { roughness: 0.55 });
  const strip = box(0.08, 0.014, REACH * SIDE, rulerMaterial, 0, 0, 0);
  strip.position.copy(along(REACH / 2, 0.1, TOP + 0.008));
  strip.lookAt(along(REACH, 0.1, TOP + 0.008));
  strip.userData.key = "ruler";

  const ink = standard(0x2b1a0e);
  const hot = standard(0xc0392b, { emissive: 0x5a120a, emissiveIntensity: 0.5 });
  const createRulerTick = (index: number) => {
    const isLong = index % denominator === 0;
    const material = index === numerator || index === numerator + 1 ? hot : ink;
    return bar(
      along(index / denominator, 0.06, TOP + 0.017),
      along(index / denominator, isLong ? 0.14 : 0.1, TOP + 0.017),
      isLong ? 0.012 : 0.007,
      material
    );
  };
  const ticks = map(range(0, floor(REACH * denominator) + 1), createRulerTick);

  const lowAt = along(numerator / denominator - 0.36, 0.42, 0.2);
  const highAt = along((numerator + 1) / denominator + 0.36, 0.42, 0.2);
  const lowLabel = label(tags.low);
  const highLabel = label(tags.high);
  lowLabel.position.copy(lowAt);
  highLabel.position.copy(highAt);
  const leaders = [
    bar(along(numerator / denominator, 0.14, TOP + 0.02), lowAt, 0.008, hot),
    bar(along((numerator + 1) / denominator, 0.14, TOP + 0.02), highAt, 0.008, hot),
  ];
  const side = label(tags.side);
  side.position.set(PANEL_X, 0.12, SIDE / 2 + 0.16);

  const points = [
    new THREE.Vector3(PANEL_X - SIDE / 2, -0.3, -SIDE / 2),
    new THREE.Vector3(PANEL_X + SIDE / 2, 0.1, SIDE / 2 + 0.2),
    along(REACH, 0.2, 0.05),
    lowAt,
    highAt,
  ];
  panel.userData.key = "batten";
  return {
    meshes: [panel, ...trestle, batten, strip, ...ticks, ...leaders, lowLabel, highLabel, side],
    targets: [batten, strip, panel],
    glow: { batten: [battenMaterial], ruler: [rulerMaterial] },
    labels: [lowLabel, highLabel, side],
    points,
  };
}
