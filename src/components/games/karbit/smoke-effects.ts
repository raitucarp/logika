import * as THREE from "three";
import { filter } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { IsometricStage } from "../engine";

/**
 * Smoke rings from the muzzles: a soft torus that leaves the barrel along
 * its aim, drifts up over the river, grows and fades. A clean shot blows a
 * pale ring; a misfire a grey, ragged one. Rings live in the stage root and
 * free themselves when they have faded.
 */

const LIFE = 1.8;

interface Ring {
  readonly mesh: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  readonly velocity: THREE.Vector3;
  age: number;
  readonly grow: number;
}

const isAgeAboveLife = ({ age }: Ring) => age >= LIFE;
const removeFromParentForClear = ({ mesh }: Ring) => mesh.removeFromParent();

export function createSmoke(root: THREE.Object3D) {
  const rings = new Set<Ring>();

  const blow = (at: THREE.Vector3, direction: THREE.Vector3, color: string, grow = 2.6) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.07, 8, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })
    );
    mesh.position.copy(at);
    mesh.lookAt(at.clone().add(direction));
    root.add(mesh);
    rings.add({
      mesh,
      velocity: direction
        .clone()
        .multiplyScalar(1.6)
        .add(new THREE.Vector3(0, 0.5, 0)),
      age: 0,
      grow,
    });
  };

  const tick = (deltaSeconds: number) => {
    const driftRing = (ring: Ring) => {
      const { mesh, velocity, grow } = ring;
      ring.age += deltaSeconds;
      mesh.position.addScaledVector(velocity, deltaSeconds);
      velocity.multiplyScalar(Math.exp(-deltaSeconds * 1.5));
      mesh.scale.setScalar(1 + (ring.age / LIFE) * grow);
      mesh.material.opacity = 0.85 * Math.max(0, 1 - ring.age / LIFE);
    };
    rings.forEach(driftRing);
    const done = filter([...rings], isAgeAboveLife);
    const disposeRing = (ring: Ring) => {
      const { mesh } = ring;
      rings.delete(ring);
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    };
    done.forEach(disposeRing);
  };

  const clear = () => {
    rings.forEach(removeFromParentForClear);
    rings.clear();
  };

  return { blow, tick, clear };
}

export type Smoke = ReturnType<typeof createSmoke>;

/** A word that rises and fades above a point, sized with the text scale (so it stays readable on phones). */
export function floatWord(stage: IsometricStage, at: THREE.Vector3, text: string, color: string, textScale: number) {
  const { root, onFrame } = stage;
  const sprite = makeTextSprite(text, { color, size: 0.42 * textScale });
  sprite.material.depthTest = false;
  sprite.position.copy(at);
  root.add(sprite);
  const life = { age: 0 };
  const raiseFloatingWord = (deltaSeconds: number) => {
    life.age += deltaSeconds;
    sprite.position.y += deltaSeconds * 0.8 * textScale;
    sprite.material.opacity = Math.max(0, 1 - life.age / 1.2);
    if (life.age < 1.2) return;
    stop();
    sprite.removeFromParent();
    sprite.material.map?.dispose();
    sprite.material.dispose();
  };
  const stop = onFrame(raiseFloatingWord);
}
