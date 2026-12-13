import * as THREE from "three";
import { burst, createTweener, EASE } from "../engine";
import type { IsoStage } from "../engine/types";
import type { BeadKit } from "./beads";
import { discard } from "./dispose";
import { type Look, restyle, textY } from "./look";
import { makeTowerModel, type TowerModel } from "./pieces-towers";
import type { Tower } from "./sim-types";

/** Tower models on their pads, build/sell animations and flying bead shots. */

export interface TowersView {
  add: (tower: Tower) => void;
  remove: (pad: number) => void;
  /** Pickable tower groups (to sell). */
  targets: () => THREE.Object3D[];
  fire: (tower: Tower, to: THREE.Vector3, color: string) => void;
  idle: (elapsed: number) => void;
  dispose: () => void;
}

const SHOT_SECONDS = 0.22;

export function createTowersView(stage: IsoStage, kit: BeadKit, look: Look): TowersView {
  const tween = createTweener(stage);
  const models = new Map<number, TowerModel>();
  const shot = new THREE.SphereGeometry(0.07, 10, 8);

  const add = (tower: Tower) => {
    const model = makeTowerModel(tower.spec, stage.palette, kit);
    const g = model.group;
    Object.assign(g.userData, { pick: true, tower: tower.pad });
    g.position.set(tower.tile.x, 0.08, tower.tile.z);
    g.scale.set(1, 0.01, 1);
    restyle(g, look.text);
    stage.root.add(g);
    models.set(tower.pad, model);
    tween.to(g.scale, { y: 1 }, 0.45, EASE.outBack);
    burst(stage, g.position.clone().setY(0.4), stage.palette.gold, 14);
  };

  const remove = (pad: number) => {
    const model = models.get(pad);
    if (!model) return;
    models.delete(pad);
    burst(stage, model.group.position.clone().setY(0.4), stage.palette.clay, 14);
    tween.to(model.group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25).then(() => discard(model.group));
  };

  const fire = (tower: Tower, to: THREE.Vector3, color: string) => {
    const model = models.get(tower.pad);
    if (!model) return;
    const bead = new THREE.Mesh(shot, new THREE.MeshBasicMaterial({ color }));
    bead.position.set(tower.tile.x, model.muzzle + 0.12, tower.tile.z);
    stage.root.add(bead);
    model.group.scale.y = 0.9;
    tween.to(model.group.scale, { y: 1 }, 0.2, EASE.outBack);
    tween.to(bead.position, { x: to.x, y: to.y, z: to.z }, SHOT_SECONDS, EASE.linear).then(() => {
      bead.removeFromParent();
      (bead.material as THREE.Material).dispose();
      burst(stage, to, color, 8);
    });
  };

  const idle = (elapsed: number) =>
    models.forEach((model, pad) => {
      const sign = model.group.children[model.group.children.length - 1];
      const hung = look.signY[pad];
      const y = hung === undefined ? textY(sign, look.text) : hung - model.group.position.y;
      sign.position.y = y + Math.sin(elapsed * 2 + pad) * 0.03;
    });

  return {
    add,
    remove,
    targets: () => [...models.values()].map((m) => m.group),
    fire,
    idle,
    dispose: () => {
      tween.dispose();
      shot.dispose();
    },
  };
}
