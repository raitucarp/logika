import * as THREE from "three";
import { forEach, map, max } from "lodash-es";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { FRONT, onPlank, RISE, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { makePlaque } from "./plaque";
import { dropObject, textSprite } from "./sprites";
import { boardLines } from "./text";
import type { Labels, Order } from "./types";

interface ViewState {
  parts: THREE.Object3D[];
}

const readSpriteX = ({ scale }: THREE.Sprite) => scale.x;

/**
 * The order board: a plank standing on the yard in the spot the plan keeps
 * for it (left of the loom on wide screens, above it on tall ones). It shows
 * who ordered and the rule of the mat (in words or as a set), lines from its
 * top down; hovering or tapping it repeats the order.
 */
export function buildBoard(root: THREE.Group, labels: Labels, palette: GamePalette, text: TextSizes, plan: Plan) {
  const { title, line } = text;
  const { paper, ink, soga } = palette;
  const group = new THREE.Group();
  root.add(group);
  const { board: spot, textSize } = plan;
  const base = spot.centerY - spot.height / 2;
  const lineOptions = (isFirst: boolean) => ({
    color: isFirst ? paper : ink,
    background: isFirst ? soga : paper,
    border: ink,
    size: isFirst ? title : line,
  });

  const view: ViewState = { parts: [] };
  const plaque = makePlaque("", lineOptions(false), { note: "" });
  plaque.sprite.visible = false;
  group.add(plaque.group);

  const show = (order: Order) => {
    forEach(view.parts, dropObject);
    const createSprite = (boardLine: string, index: number) => textSprite(boardLine, lineOptions(index === 0));
    const sprites = map(boardLines(order, labels), createSprite);
    const width = (max(map(sprites, readSpriteX)) ?? 2) + 0.3 * textSize;
    const height = sprites.length * textSize + (sprites.length - 1) * 0.1 * textSize + 0.3 * textSize;
    // makeBlock stands w wide, h tall and thin along z; turning it 45° faces it to the camera.
    const plank = makeBlock(width, height / RISE, 0.08, { color: "#b0784a", halftone: 0.35 }, 0.04);
    plank.rotation.y = Math.PI / 4;
    plank.position.copy(onPlank(spot.centerX, base, base));
    const copyPosition = ({ position }: THREE.Sprite, index: number) =>
      position.copy(
        onPlank(spot.centerX, base + height - 0.15 * textSize - textSize / 2 - index * 1.1 * textSize, base).add(FRONT)
      );
    forEach(sprites, copyPosition);
    plaque.hit.scale.set(width + 0.2, height + 0.1, 1);
    plaque.group.position.copy(onPlank(spot.centerX, base + height / 2, base).add(FRONT));
    view.parts = [plank, ...sprites];
    group.add(plank, ...sprites);
    Object.assign(plaque.group.userData, { note: order.say });
  };

  return { show, hit: plaque.group };
}

export type Board = ReturnType<typeof buildBoard>;
