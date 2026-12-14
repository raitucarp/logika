import * as THREE from "three";
import { remove } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { IsoStage } from "../engine";

/**
 * Smoke rings from the muzzles: a soft torus that leaves the barrel along
 * its aim, drifts up over the river, grows and fades. A clean shot blows a
 * pale ring; a misfire a grey, ragged one. Rings live in the stage root and
 * free themselves when they have faded.
 */

const LIFE = 1.8;

interface Ring {
  mesh: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  vel: THREE.Vector3;
  t: number;
  grow: number;
}

export function createSmoke(root: THREE.Object3D) {
  const rings: Ring[] = [];

  const blow = (at: THREE.Vector3, dir: THREE.Vector3, color: string, grow = 2.6) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.07, 8, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })
    );
    mesh.position.copy(at);
    mesh.lookAt(at.clone().add(dir));
    root.add(mesh);
    rings.push({ mesh, vel: dir.clone().multiplyScalar(1.6).add(new THREE.Vector3(0, 0.5, 0)), t: 0, grow });
  };

  const tick = (dt: number) => {
    rings.forEach((r) => {
      r.t += dt;
      r.mesh.position.addScaledVector(r.vel, dt);
      r.vel.multiplyScalar(Math.exp(-dt * 1.5));
      r.mesh.scale.setScalar(1 + (r.t / LIFE) * r.grow);
      r.mesh.material.opacity = 0.85 * Math.max(0, 1 - r.t / LIFE);
    });
    const done = remove(rings, (r) => r.t >= LIFE);
    done.forEach((r) => {
      r.mesh.removeFromParent();
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
    });
  };

  const clear = () => {
    rings.forEach((r) => r.mesh.removeFromParent());
    remove(rings, () => true);
  };

  return { blow, tick, clear };
}

export type Smoke = ReturnType<typeof createSmoke>;

/** A word that rises and fades above a point, sized with the text scale (so it stays readable on phones). */
export function floatWord(stage: IsoStage, at: THREE.Vector3, text: string, color: string, k: number) {
  const sprite = makeTextSprite(text, { color, size: 0.42 * k });
  sprite.material.depthTest = false;
  sprite.position.copy(at);
  stage.root.add(sprite);
  const life = { t: 0 };
  const stop = stage.onFrame((dt) => {
    life.t += dt;
    sprite.position.y += dt * 0.8 * k;
    sprite.material.opacity = Math.max(0, 1 - life.t / 1.2);
    if (life.t < 1.2) return;
    stop();
    sprite.removeFromParent();
    sprite.material.map?.dispose();
    sprite.material.dispose();
  });
}
