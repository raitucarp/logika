import * as THREE from "three";
import { map } from "lodash-es";
import { EASE, makeFigure, makeRisoMaterial, makeTextSprite, pickable } from "../engine";
import type { IsometricStage, Tweener } from "../engine";
import { WOVEN, disposeObject, makeItemMesh } from "./item-view";
import type { Coordinate, ItemKey } from "./types";

/** Screen-right direction on the ground for the true isometric camera. */
const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const STEP_SECONDS = 0.17;

/**
 * The pilgrim: a figure with an idle bob, tweened hops between tiles, and the
 * woven bag shown as small relics floating over the head (click one to set it
 * down; the numbers match keys 1–9).
 */
export function makeAvatar(stage: IsometricStage, tween: Tweener) {
  const { palette, root } = stage;
  const holder = new THREE.Group();
  const body = makeFigure(palette.nila, palette.soga);
  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10),
    makeRisoMaterial({ color: WOVEN, halftone: 0.55 })
  );
  sack.castShadow = true;
  sack.position.set(0, 0.46, -0.21);
  body.add(sack);
  holder.add(body);
  const bag = new THREE.Group();
  root.add(holder, bag);

  const face = (direction: Coordinate) => {
    body.rotation.y = Math.atan2(direction.x, direction.z);
  };

  return {
    place: ({ x, z }: Coordinate) => holder.position.set(x, 0, z),
    move: async (to: Coordinate) => {
      face({ x: to.x - holder.position.x, z: to.z - holder.position.z });
      const landWithBounce = () => tween.to(holder.position, { y: 0 }, STEP_SECONDS / 2, EASE.outBounce);
      const hop = tween.to(holder.position, { y: 0.16 }, STEP_SECONDS / 2, EASE.outCubic).then(landWithBounce);
      await Promise.all([tween.to(holder.position, { x: to.x, z: to.z }, STEP_SECONDS, EASE.inOutCubic), hop]);
    },
    /** Lean towards a tile and spring back (a refused gate or altar). */
    nudge: async (toward: Coordinate) => {
      const from = { x: holder.position.x, z: holder.position.z };
      face({ x: toward.x - from.x, z: toward.z - from.z });
      await tween.to(
        holder.position,
        { x: from.x + (toward.x - from.x) * 0.32, z: from.z + (toward.z - from.z) * 0.32 },
        0.1
      );
      await tween.to(holder.position, from, 0.22, EASE.outBack);
    },
    showBag: (items: ItemKey[]) => {
      [...bag.children].forEach(disposeObject);
      const createSlot = (key: string, index: number) => {
        const slot = pickable(new THREE.Group(), { bagIndex: index });
        const mesh = makeItemMesh(key, palette);
        mesh.scale.setScalar(0.55);
        const tag = makeTextSprite(String(index + 1), {
          size: 0.16,
          color: palette.ink,
          background: palette.paper,
          border: palette.gold,
        });
        tag.position.y = -0.08;
        tag.userData.look = "tag";
        slot.add(mesh, tag);
        slot.position.copy(SCREEN_RIGHT).multiplyScalar((index - (items.length - 1) / 2) * 0.38);
        return slot;
      };
      const addBag = (slot: THREE.Group) => bag.add(slot);
      map(items, createSlot).forEach(addBag);
    },
    worldPos: () => holder.position.clone(),
    /** `grow` scales the floating bag (portrait phones); the bag stays square to the screen when the courtyard turns. */
    frame: (elapsed: number, grow = 1) => {
      body.position.y = Math.sin(elapsed * 3.2) * 0.025;
      bag.scale.setScalar(grow);
      bag.rotation.y = -(bag.parent?.rotation.y ?? 0);
      bag.position.set(holder.position.x, holder.position.y + 1.5 + Math.sin(elapsed * 2.4) * 0.04, holder.position.z);
      const spinBagRelic = ({ children }: THREE.Object3D, index: number) => {
        const mesh = children[0];
        if (mesh) mesh.rotation.y = elapsed * 0.9 + index;
      };
      bag.children.forEach(spinBagRelic);
    },
  };
}

export type Avatar = ReturnType<typeof makeAvatar>;
