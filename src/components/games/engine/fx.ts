import * as THREE from "three";
import { random, times } from "lodash-es";
import { makeTextSprite } from "./meshes";
import type { IsoStage } from "./types";

const BURST_SECONDS = 0.9;
const GRAVITY = 6;

/** Confetti-like burst of paper flecks; removes itself when finished. */
export function burst(stage: IsoStage, at: THREE.Vector3, color: string, count = 22) {
  const velocities = times(count, () => new THREE.Vector3(random(-1.6, 1.6, true), random(2.2, 4.2, true), random(-1.6, 1.6, true)));
  const positions = new Float32Array(count * 3);
  velocities.forEach((_, i) => positions.set([at.x, at.y, at.z], i * 3));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color, size: 0.14, transparent: true, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  stage.root.add(points);
  const life = { t: 0 };
  const stop = stage.onFrame((dt) => {
    life.t += dt;
    velocities.forEach((v, i) => {
      v.y -= GRAVITY * dt;
      positions[i * 3] += v.x * dt;
      positions[i * 3 + 1] += v.y * dt;
      positions[i * 3 + 2] += v.z * dt;
    });
    geometry.attributes.position.needsUpdate = true;
    material.opacity = 1 - life.t / BURST_SECONDS;
    if (life.t >= BURST_SECONDS) {
      stop();
      points.removeFromParent();
      geometry.dispose();
      material.dispose();
    }
  });
}

/** Text that rises and fades above a point (e.g. "+10", "Sama!"). */
export function floatText(stage: IsoStage, at: THREE.Vector3, text: string, color: string) {
  const sprite = makeTextSprite(text, { color, size: 0.5 });
  sprite.position.copy(at);
  stage.root.add(sprite);
  const life = { t: 0 };
  const stop = stage.onFrame((dt) => {
    life.t += dt;
    sprite.position.y += dt * 0.9;
    sprite.material.opacity = Math.max(0, 1 - life.t / 1.2);
    if (life.t >= 1.2) {
      stop();
      sprite.removeFromParent();
      sprite.material.map?.dispose();
      sprite.material.dispose();
    }
  });
}

/** Short camera shake for mistakes. */
export function shake(stage: IsoStage, strength = 0.12, seconds = 0.3) {
  const origin = stage.camera.position.clone();
  const life = { t: 0 };
  const stop = stage.onFrame((dt) => {
    life.t += dt;
    const k = Math.max(0, 1 - life.t / seconds) * strength;
    stage.camera.position.set(origin.x + random(-k, k, true), origin.y, origin.z + random(-k, k, true));
    if (life.t >= seconds) {
      stop();
      stage.camera.position.copy(origin);
    }
  });
}
