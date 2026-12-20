import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { BOARD_Z, type Plan } from "./plan";

/**
 * One gauge station: a white post with its ticks and fraction labels (right),
 * a water drop on every wet tick (wet is shown by shape as well as colour),
 * Om Ilyas's gold pointer, the dark band below mark 0 (the dry-season line),
 * a sight column of lake water between four bamboo poles, the flood rope and
 * the mud lines as square rings, the water tag above the post, the rope tag
 * to the left, and a sign where the post goes on. Heights ease every frame.
 */
const BAMBOO = "#b9a05a";

export interface PostFrameContext {
  ink: GamePalette["ink"];
  nila: GamePalette["nila"];
  markY: Plan["markY"];
  count: Plan["count"];
  yTop: Plan["yTop"];
}

export const createPostFrame = ({ ink, nila, markY, count, yTop }: PostFrameContext) => {
  const [tickGeometry, tickMaterial] = [
    new THREE.BoxGeometry(0.36, 0.035, 0.04),
    makeRisoMaterial({ color: ink, halftone: 0.1 }),
  ];

  const [dropGeometry, dropMaterial] = [
    new THREE.SphereGeometry(0.07, 10, 8).scale(1, 1.35, 1),
    makeRisoMaterial({ color: nila, halftone: 0.2 }),
  ];

  const createTick = (index: number) => {
    const mesh = new THREE.Mesh(tickGeometry, tickMaterial);
    mesh.position.set(0, markY(index), BOARD_Z + 0.08);
    const drop = new THREE.Mesh(dropGeometry, dropMaterial);
    drop.position.set(0.22, markY(index), BOARD_Z + 0.1);
    return { age: mesh, drop };
  };

  const ticks = map(range(count), createTick);

  const [poleGeometry, poleMaterial] = [
    new THREE.CylinderGeometry(0.035, 0.04, yTop + 0.4, 6).translate(0, (yTop + 0.4) / 2, 0),
    makeRisoMaterial({ color: BAMBOO, halftone: 0.4 }),
  ];

  const createPole = ([screenX, size]: number[]) => {
    const pole = shadowed(new THREE.Mesh(poleGeometry, poleMaterial));
    pole.position.set(screenX * 0.36, 0.05, size * 0.36);
    return pole;
  };

  const poles = map(
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    createPole
  );

  return { ticks, poles };
};
