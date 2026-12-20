import * as THREE from "three";
import { burst, createTweener, EASE } from "../engine";
import type { IsometricStage } from "../engine/types";
import type { BeadKit } from "./beads";
import { discard } from "./dispose";
import { type Look, restyle, textY } from "./look";
import { makeTowerModel, type TowerModel } from "./pieces-towers";
import type { Tower } from "./simulation-types";

/** Tower models on their pads, build/sell animations and flying bead shots. */

export interface TowersView {
  readonly add: (tower: Tower) => void;
  readonly remove: (pad: number) => void;
  /** Pickable tower groups (to sell). */
  readonly targets: () => THREE.Object3D[];
  readonly fire: (tower: Tower, to: THREE.Vector3, color: string) => void;
  readonly idle: (elapsed: number) => void;
  readonly dispose: () => void;
}

const SHOT_SECONDS = 0.22;

export function createTowersView(stage: IsometricStage, kit: BeadKit, look: Look): TowersView {
  const { palette, root } = stage;
  const tween = createTweener(stage);
  const models = new Map<number, TowerModel>();
  const shot = new THREE.SphereGeometry(0.07, 10, 8);

  const add = (tower: Tower) => {
    const { specification, tile } = tower;
    const model = makeTowerModel(specification, palette, kit);
    const { group } = model;
    Object.assign(group.userData, { pick: true, tower: tower.pad });
    group.position.set(tile.x, 0.08, tile.z);
    group.scale.set(1, 0.01, 1);
    restyle(group, look.text);
    root.add(group);
    models.set(tower.pad, model);
    tween.to(group.scale, { y: 1 }, 0.45, EASE.outBack);
    burst(stage, group.position.clone().setY(0.4), palette.gold, 14);
  };

  const remove = (pad: number) => {
    const model = models.get(pad);
    if (!model) return;
    models.delete(pad);
    burst(stage, model.group.position.clone().setY(0.4), palette.clay, 14);
    const discardSoldTower = () => discard(model.group);
    tween.to(model.group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25).then(discardSoldTower);
  };

  const fire = (tower: Tower, to: THREE.Vector3, color: string) => {
    const { tile } = tower;
    const model = models.get(tower.pad);
    if (!model) return;
    const bead = new THREE.Mesh(shot, new THREE.MeshBasicMaterial({ color }));
    bead.position.set(tile.x, model.muzzle + 0.12, tile.z);
    root.add(bead);
    model.group.scale.y = 0.9;
    tween.to(model.group.scale, { y: 1 }, 0.2, EASE.outBack);
    const burstOnImpact = () => {
      bead.removeFromParent();
      bead.material.dispose();
      burst(stage, to, color, 8);
    };
    tween.to(bead.position, { x: to.x, y: to.y, z: to.z }, SHOT_SECONDS, EASE.linear).then(burstOnImpact);
  };

  const idle = (elapsed: number) => {
    const swayTowerSign = ({ group }: TowerModel, pad: number) => {
      const sign = group.children[group.children.length - 1];
      const hung = look.signY[pad];
      const y = hung === undefined ? textY(sign, look.text) : hung - group.position.y;
      sign.position.y = y + Math.sin(elapsed * 2 + pad) * 0.03;
    };
    return models.forEach(swayTowerSign);
  };

  return {
    add,
    remove,
    targets: () => {
      const readGroup = ({ group }: TowerModel) => group;
      return [...models.values()].map(readGroup);
    },
    fire,
    idle,
    dispose: () => {
      tween.dispose();
      shot.dispose();
    },
  };
}
