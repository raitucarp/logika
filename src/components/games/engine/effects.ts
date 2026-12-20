import * as THREE from "three";
import { random, times } from "lodash-es";
import { makeTextSprite } from "./text-sprite";
import type { IsometricStage } from "./types";

const BURST_SECONDS = 0.9;
const FLOAT_SECONDS = 1.2;
const FLOAT_RISE_SPEED = 0.9;
const GRAVITY = 6;
const SIDEWAYS_SPEED = 1.6;
const AXES_PER_POINT = 3;

const flingVelocity = () => {
  const sideways = random(-SIDEWAYS_SPEED, SIDEWAYS_SPEED, true);
  const upwards = random(2.2, 4.2, true);
  const forwards = random(-SIDEWAYS_SPEED, SIDEWAYS_SPEED, true);
  return new THREE.Vector3(sideways, upwards, forwards);
};

/** Confetti-like burst of paper flecks; removes itself when finished. */
export function burst(stage: IsometricStage, at: THREE.Vector3, color: string, count = 22) {
  const velocities = times(count, flingVelocity);
  const positions = new Float32Array(count * AXES_PER_POINT);
  const startPoint = at.toArray();
  const setPositions = (_: THREE.Vector3, fleck: number) => positions.set(startPoint, fleck * AXES_PER_POINT);
  velocities.forEach(setPositions);
  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, AXES_PER_POINT);
  geometry.setAttribute("position", positionAttribute);
  const material = new THREE.PointsMaterial({ color, size: 0.14, transparent: true, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  stage.root.add(points);
  const lifetime = { seconds: 0 };
  const animateBurst = (deltaSeconds: number) => {
    lifetime.seconds += deltaSeconds;
    const moveFleck = (velocity: THREE.Vector3, fleck: number) => {
      const offset = fleck * AXES_PER_POINT;
      velocity.y -= GRAVITY * deltaSeconds;
      positions[offset] += velocity.x * deltaSeconds;
      positions[offset + 1] += velocity.y * deltaSeconds;
      positions[offset + 2] += velocity.z * deltaSeconds;
    };
    velocities.forEach(moveFleck);
    geometry.attributes.position.needsUpdate = true;
    material.opacity = 1 - lifetime.seconds / BURST_SECONDS;
    if (lifetime.seconds < BURST_SECONDS) return;
    stopFrames();
    points.removeFromParent();
    geometry.dispose();
    material.dispose();
  };
  const stopFrames = stage.onFrame(animateBurst);
}

/** Text that rises and fades above a point (e.g. "+10", "Sama!"). */
export function floatText(stage: IsometricStage, at: THREE.Vector3, text: string, color: string) {
  const sprite = makeTextSprite(text, { color, size: 0.5 });
  const { material, position } = sprite;
  position.copy(at);
  stage.root.add(sprite);
  const lifetime = { seconds: 0 };
  const raiseFloatingText = (deltaSeconds: number) => {
    lifetime.seconds += deltaSeconds;
    position.y += deltaSeconds * FLOAT_RISE_SPEED;
    material.opacity = Math.max(0, 1 - lifetime.seconds / FLOAT_SECONDS);
    if (lifetime.seconds < FLOAT_SECONDS) return;
    stopFrames();
    sprite.removeFromParent();
    material.map?.dispose();
    material.dispose();
  };
  const stopFrames = stage.onFrame(raiseFloatingText);
}

/** Short camera shake for mistakes. */
export function shake(stage: IsometricStage, strength = 0.12, seconds = 0.3) {
  const { position: cameraPosition } = stage.camera;
  const origin = cameraPosition.clone();
  const lifetime = { seconds: 0 };
  const shakeCamera = (deltaSeconds: number) => {
    lifetime.seconds += deltaSeconds;
    const swing = Math.max(0, 1 - lifetime.seconds / seconds) * strength;
    const shakenX = origin.x + random(-swing, swing, true);
    const shakenZ = origin.z + random(-swing, swing, true);
    cameraPosition.set(shakenX, origin.y, shakenZ);
    if (lifetime.seconds < seconds) return;
    stopFrames();
    cameraPosition.copy(origin);
  };
  const stopFrames = stage.onFrame(shakeCamera);
}
