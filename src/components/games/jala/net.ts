import * as THREE from "three";
import { burst, EASE } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { driver } from "./driver";
import { dropObject } from "./sprites";
import type { Layout } from "./layout";
import type { Cell } from "./rules";

/** Net animations: a cast net sinking to its crossing, and sweep nets drawn along a whole line. */

const netMaterial = (color: string, opacity = 0.85) =>
  new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity, depthWrite: false });

/** Throw a cast net from the boat down to `to` (any depth) and haul it back. */
export async function castNet(stage: IsoStage, tween: Tweener, from: THREE.Vector3, to: THREE.Vector3) {
  const group = new THREE.Group();
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), new THREE.MeshBasicMaterial({ color: stage.palette.ink }));
  const bag = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 12, 2, true), netMaterial(stage.palette.paper));
  group.add(line, bag);
  stage.root.add(group);
  const top = from.clone().setY(0.55);
  const place = (t: number) => {
    const bottom = top.clone().lerp(to.clone().setY(to.y + 0.18), t);
    line.position.copy(top).lerp(bottom, 0.5);
    line.scale.y = Math.max(0.01, top.distanceTo(bottom));
    line.lookAt(bottom);
    line.rotateX(Math.PI / 2);
    bag.position.copy(bottom);
    bag.scale.setScalar(0.4 + 0.6 * t);
  };
  place(0);
  await tween.to(driver(place), { t: 1 }, 0.35 + Math.abs(to.y) * 0.08, EASE.outCubic);
  burst(stage, to.clone().setY(to.y + 0.1), stage.palette.water, 10);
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
export async function sweepNet(stage: IsoStage, tween: Tweener, layout: Layout, cell: Cell) {
  const deep = layout.layers > 1;
  const length = deep ? layout.gap * (layout.layers - 1) + 0.5 : layout.cols - 0.4 - layout.postX;
  const geo = deep ? new THREE.BoxGeometry(0.5, length, 0.04, 2, 8, 1) : new THREE.BoxGeometry(length, 0.04, 0.5, 10, 1, 2);
  geo.translate(deep ? 0 : length / 2, deep ? -length / 2 : 0, 0);
  const net = new THREE.Mesh(geo, netMaterial(stage.palette.gold, 0.9));
  net.position.set(deep ? cell[1] : layout.postX, deep ? 0.25 : 0.06, cell[0]);
  net.scale.set(deep ? 1 : 0.01, deep ? 0.01 : 1, 1);
  stage.root.add(net);
  await tween.to(net.scale, deep ? { y: 1 } : { x: 1 }, 0.6, EASE.outCubic);
  burst(stage, layout.cellPos(cell).setY(0.2), stage.palette.water, 16);
  await tween.wait(0.25);
  return {
    haul: async () => {
      await tween.to(net.scale, deep ? { y: 0.01 } : { x: 0.01 }, 0.35, EASE.inOutCubic);
      dropObject(net);
    },
  };
}
