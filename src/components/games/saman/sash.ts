import * as THREE from "three";
import { makeRisoMaterial } from "../engine";

/**
 * The sash from a dancer's hands to the mat they land on: the arrow of the
 * function, arcing over the gap between the rows. Rebuilt only when its ends,
 * colour or weight change.
 */

export interface SashLook {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly color: string;
  /** Thicker and lifted (the picked-up dancer, or a mat answered on the walk back). */
  readonly isBold: boolean;
}

const writeCoordinate = (coordinate: number) => coordinate.toFixed(2);

const keyOf = ({ from, to, color, isBold }: SashLook) =>
  `${from.toArray().map(writeCoordinate)}|${to.toArray().map(writeCoordinate)}|${color}|${isBold}`;

function sashMesh(sashLook: SashLook) {
  const { from, to, isBold, color } = sashLook;
  const mid = from.clone().lerp(to, 0.5);
  mid.y += isBold ? 1.25 : 0.95;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const geometry = new THREE.TubeGeometry(curve, 28, isBold ? 0.06 : 0.042, 6, false);
  const mesh = new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone: 0.25, roughness: 0.55 }));
  mesh.castShadow = true;
  return mesh;
}

interface SashHeld {
  key: string;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material> | null;
}

/** One sash slot per dancer; `set(null)` hides it. */
export function makeSash(parent: THREE.Object3D) {
  const held: SashHeld = { key: "", mesh: null };
  const drop = () => {
    if (!held.mesh) return;
    held.mesh.removeFromParent();
    held.mesh.geometry.dispose();
    held.mesh.material.dispose();
    held.mesh = null;
  };
  return {
    set: (sashLook: SashLook | null) => {
      const key = sashLook ? keyOf(sashLook) : "";
      if (key === held.key) return;
      held.key = key;
      drop();
      if (!sashLook) return;
      held.mesh = sashMesh(sashLook);
      parent.add(held.mesh);
    },
    drop,
  };
}

export type Sash = ReturnType<typeof makeSash>;
