import * as THREE from "three";
import { makeRisoMaterial } from "../engine";

/**
 * The sash from a dancer's hands to the mat they land on: the arrow of the
 * function, arcing over the gap between the rows. Rebuilt only when its ends,
 * colour or weight change.
 */

export interface SashLook {
  from: THREE.Vector3;
  to: THREE.Vector3;
  color: string;
  /** Thicker and lifted (the picked-up dancer, or a mat answered on the walk back). */
  bold: boolean;
}

const keyOf = (l: SashLook) => `${l.from.toArray().map((v) => v.toFixed(2))}|${l.to.toArray().map((v) => v.toFixed(2))}|${l.color}|${l.bold}`;

function sashMesh(l: SashLook) {
  const mid = l.from.clone().lerp(l.to, 0.5);
  mid.y += l.bold ? 1.25 : 0.95;
  const curve = new THREE.QuadraticBezierCurve3(l.from, mid, l.to);
  const geo = new THREE.TubeGeometry(curve, 28, l.bold ? 0.06 : 0.042, 6, false);
  const mesh = new THREE.Mesh(geo, makeRisoMaterial({ color: l.color, halftone: 0.25, roughness: 0.55 }));
  mesh.castShadow = true;
  return mesh;
}

/** One sash slot per dancer; `set(null)` hides it. */
export function makeSash(parent: THREE.Object3D) {
  const held = { key: "", mesh: null as THREE.Mesh | null };
  const drop = () => {
    if (!held.mesh) return;
    held.mesh.removeFromParent();
    held.mesh.geometry.dispose();
    (held.mesh.material as THREE.Material).dispose();
    held.mesh = null;
  };
  return {
    set: (l: SashLook | null) => {
      const key = l ? keyOf(l) : "";
      if (key === held.key) return;
      held.key = key;
      drop();
      if (!l) return;
      held.mesh = sashMesh(l);
      parent.add(held.mesh);
    },
    drop,
  };
}

export type Sash = ReturnType<typeof makeSash>;
