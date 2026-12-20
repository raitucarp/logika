import * as THREE from "three";
import { burst, EASE } from "../engine";
import type { IsometricStage, Tweener } from "../engine";
import { driver } from "./driver";
import { dropObject } from "./sprites";
import type { Layout } from "./layout";
import type { Cell } from "./rules";

/** Net animations: a cast net sinking to its crossing, and sweep nets drawn along a whole line. */

const netMaterial = (color: string, opacity = 0.85) =>
  new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity, depthWrite: false });

/** Throw a cast net from the boat down to `to` (any depth) and haul it back. */
export async function castNet(stage: IsometricStage, tween: Tweener, from: THREE.Vector3, to: THREE.Vector3) {
  const { palette, root } = stage;
  const group = new THREE.Group();
  const line = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1, 4),
    new THREE.MeshBasicMaterial({ color: palette.ink })
  );
  const bag = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 12, 2, true), netMaterial(palette.paper));
  group.add(line, bag);
  root.add(group);
  const top = from.clone().setY(0.55);
  const place = (progress: number) => {
    const bottom = top.clone().lerp(to.clone().setY(to.y + 0.18), progress);
    line.position.copy(top).lerp(bottom, 0.5);
    line.scale.y = Math.max(0.01, top.distanceTo(bottom));
    line.lookAt(bottom);
    line.rotateX(Math.PI / 2);
    bag.position.copy(bottom);
    bag.scale.setScalar(0.4 + 0.6 * progress);
  };
  place(0);
  await tween.to(driver(place), { t: 1 }, 0.35 + Math.abs(to.y) * 0.08, EASE.outCubic);
  burst(stage, to.clone().setY(to.y + 0.1), palette.water, 10);
  await tween.wait(0.2);
  const haul = driver(place, 1);
  return {
    haul: async () => {
      await tween.to(haul, { t: 0 }, 0.3, EASE.inOutCubic);
      dropObject(group);
    },
  };
}

/** Sweep net along every crossing that shares all coordinates but the last. */
export async function sweepNet(stage: IsometricStage, tween: Tweener, layout: Layout, cell: Cell) {
  const { layers, gap, columns, postX, cellPosition } = layout;
  const { to, wait } = tween;
  const { palette, root } = stage;
  const isDeep = layers > 1;
  const length = isDeep ? gap * (layers - 1) + 0.5 : columns - 0.4 - postX;
  const geometry = isDeep
    ? new THREE.BoxGeometry(0.5, length, 0.04, 2, 8, 1)
    : new THREE.BoxGeometry(length, 0.04, 0.5, 10, 1, 2);
  geometry.translate(isDeep ? 0 : length / 2, isDeep ? -length / 2 : 0, 0);
  const net = new THREE.Mesh(geometry, netMaterial(palette.gold, 0.9));
  net.position.set(isDeep ? cell[1] : postX, isDeep ? 0.25 : 0.06, cell[0]);
  net.scale.set(isDeep ? 1 : 0.01, isDeep ? 0.01 : 1, 1);
  root.add(net);
  await to(net.scale, isDeep ? { y: 1 } : { x: 1 }, 0.6, EASE.outCubic);
  burst(stage, cellPosition(cell).setY(0.2), palette.water, 16);
  await wait(0.25);
  return {
    haul: async () => {
      await to(net.scale, isDeep ? { y: 0.01 } : { x: 0.01 }, 0.35, EASE.inOutCubic);
      dropObject(net);
    },
  };
}
