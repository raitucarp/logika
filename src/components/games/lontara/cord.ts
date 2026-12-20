import * as THREE from "three";
import { castArray } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import { CARD, STAND } from "./plan-sizes";

/**
 * The two kinds of line between the rows. The table f is a flat ink ribbon
 * painted on the mat from a sign to its spelling, ending in an arrowhead.
 * The reverse entry g is a gold thread arching through the air from a
 * spelling back to the sign its entry names, ending in a bead. Shape tells
 * them apart, not only colour. The curves are also the paths the test
 * tokens travel.
 */

/** Path of f from a sign (at its foot) to its spelling. */
export const forwardCurve = ({ x, z }: THREE.Vector3, card: THREE.Vector3) =>
  new THREE.LineCurve3(
    new THREE.Vector3(x, 0.06, z + 0.3),
    new THREE.Vector3(card.x, 0.06, card.z - CARD.depth / 2 - 0.02)
  );

/** Path of g from a spelling up and back to a sign's stand. */
export function backwardCurve(card: THREE.Vector3, sign: THREE.Vector3) {
  const from = new THREE.Vector3(card.x, 0.16, card.z - 0.12);
  const to = new THREE.Vector3(sign.x, STAND + 0.04, sign.z + 0.24);
  const mid = from.clone().lerp(to, 0.5);
  mid.y += 1.15;
  return new THREE.QuadraticBezierCurve3(from, mid, to);
}

const setNodeReceiveShadow = (node: THREE.Object3D) => (node.receiveShadow = true);

function ribbon(curve: THREE.LineCurve3, color: string) {
  const group = new THREE.Group();
  const point = curve.v1;
  const otherPoint = curve.v2;
  const length = Math.max(0.01, point.distanceTo(otherPoint) - 0.2);
  const material = makeRisoMaterial({ color, halftone: 0.2, roughness: 0.6 });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, length), material);
  strip.position.z = -0.1;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 3), material);
  head.rotation.x = Math.PI / 2;
  head.scale.z = 0.25;
  head.position.z = length / 2;
  group.add(strip, head);
  group.position.copy(point).lerp(otherPoint, 0.5);
  group.rotation.y = Math.atan2(otherPoint.x - point.x, otherPoint.z - point.z);
  group.traverse(setNodeReceiveShadow);
  return group;
}

function thread(curve: THREE.QuadraticBezierCurve3, color: string, isBold: boolean) {
  const group = new THREE.Group();
  const material = makeRisoMaterial({ color, halftone: 0.25, roughness: 0.5 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, isBold ? 0.05 : 0.034, 6, false), material);
  tube.castShadow = true;
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), material);
  bead.position.copy(curve.v2);
  group.add(tube, bead);
  return group;
}

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeCordMesh = (otherNode: THREE.Object3D) => {
  if (!(otherNode instanceof THREE.Mesh)) return;
  otherNode.geometry.dispose();
  castArray<THREE.Material>(otherNode.material).forEach(disposeMaterial);
};

const free = (node: THREE.Object3D) => {
  node.removeFromParent();
  node.traverse(disposeCordMesh);
};

interface CordHeld {
  key: string;
  object: THREE.Object3D | null;
}

const writeCoordinate = (coordinate: number) => coordinate.toFixed(2);

type MakeCordKind = "f" | "g";

interface Ends {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly color: string;
  readonly isBold?: boolean;
}

/** One line slot; `set` rebuilds only when its ends, colour or weight change, `set(null)` hides it. */
export function makeCord(parent: THREE.Object3D, kind: MakeCordKind) {
  const held: CordHeld = { key: "", object: null };
  const drop = () => {
    if (held.object) free(held.object);
    held.object = null;
  };
  return {
    set: (ends: Ends | null) => {
      const key = ends
        ? `${ends.from.toArray().map(writeCoordinate)}|${ends.to.toArray().map(writeCoordinate)}|${ends.color}|${!!ends.isBold}`
        : "";
      if (key === held.key) return;
      held.key = key;
      drop();
      if (!ends) return;
      held.object =
        kind === "f"
          ? ribbon(forwardCurve(ends.from, ends.to), ends.color)
          : thread(backwardCurve(ends.from, ends.to), ends.color, !!ends.isBold);
      parent.add(held.object);
    },
    drop,
  };
}

export type Cord = ReturnType<typeof makeCord>;
