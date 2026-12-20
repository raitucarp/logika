import * as THREE from "three";
import { map } from "lodash-es";
import { makeFigure, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * Pak Rasyid with his garu (a long-handled wooden rake). He walks the
 * queued points at an even pace, turning to face his way, and bobs a
 * little while he rakes; a new queue replaces the old one.
 */

const SPEED = 4.2;

function makeGaru() {
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: "#8a5a2e" });
  const handle = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), wood));
  handle.rotation.x = Math.PI / 3;
  handle.position.set(0, 0.42, 0.3);
  const head = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.07), wood));
  head.position.set(0, 0.05, 0.74);
  group.add(handle, head);
  return group;
}

interface WalkerLife {
  queue: THREE.Vector3[];
  time: number;
}

const clonePoint = (point: THREE.Vector3) => point.clone();

export function createWalker(palette: GamePalette, scale: number) {
  const group = new THREE.Group();
  const body = makeFigure(palette.nila, "#e8d9a8");
  body.scale.setScalar(scale);
  const garu = makeGaru();
  garu.scale.setScalar(scale);
  group.add(body, garu);
  const life: WalkerLife = { queue: [], time: 0 };

  /** Walk through the points (the first is where the walk starts). */
  const walk = (points: THREE.Vector3[]) => {
    life.queue = map(points.slice(1), clonePoint);
    if (!life.queue.length && points[0]) group.position.copy(points[0]);
  };
  const place = (point: THREE.Vector3) => {
    life.queue = [];
    group.position.copy(point);
  };
  const moving = () => life.queue.length > 0;

  const tick = (deltaSeconds: number) => {
    life.time += deltaSeconds;
    const next = life.queue[0];
    if (next) {
      const to = next.clone().sub(group.position);
      const distance = to.length();
      const stepLength = SPEED * deltaSeconds * (1 + life.queue.length * 0.25);
      if (distance > 1e-3) group.rotation.y = Math.atan2(to.x, to.z);
      if (distance <= stepLength) {
        group.position.copy(next);
        life.queue.shift();
      } else group.position.addScaledVector(to.normalize(), stepLength);
    }
    body.position.y = Math.abs(Math.sin(life.time * (moving() ? 9 : 2))) * (moving() ? 0.05 : 0.015);
    garu.rotation.x = Math.sin(life.time * (moving() ? 9 : 1.5)) * 0.08;
  };

  return { group, walk, place, moving, tick };
}

export type Walker = ReturnType<typeof createWalker>;
