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

/**
 * The order board: a plank standing on the yard in the spot the plan keeps
 * for it (left of the loom on wide screens, above it on tall ones). It shows
 * who ordered and the rule of the mat (in words or as a set), lines from its
 * top down; hovering or tapping it repeats the order.
 */
export function buildBoard(root: THREE.Group, labels: Labels, palette: GamePalette, text: TextSizes, plan: Plan) {
  const group = new THREE.Group();
  root.add(group);
  const { board: spot, u } = plan;
  const base = spot.cy - spot.h / 2;
  const lineOpts = (first: boolean) => ({
    color: first ? palette.paper : palette.ink,
    background: first ? palette.soga : palette.paper,
    border: palette.ink,
    size: first ? text.title : text.line,
  });

  const view = { parts: [] as THREE.Object3D[] };
  const plaque = makePlaque("", lineOpts(false), { note: "" });
  plaque.sprite.visible = false;
  group.add(plaque.group);

  const show = (order: Order) => {
    forEach(view.parts, dropObject);
    const sprites = map(boardLines(order, labels), (t, i) => textSprite(t, lineOpts(i === 0)));
    const w = (max(map(sprites, (s) => s.scale.x)) ?? 2) + 0.3 * u;
    const h = sprites.length * u + (sprites.length - 1) * 0.1 * u + 0.3 * u;
    // makeBlock stands w wide, h tall and thin along z; turning it 45° faces it to the camera.
    const plank = makeBlock(w, h / RISE, 0.08, { color: "#b0784a", halftone: 0.35 }, 0.04);
    plank.rotation.y = Math.PI / 4;
    plank.position.copy(onPlank(spot.cx, base, base));
    forEach(sprites, (s, i) => s.position.copy(onPlank(spot.cx, base + h - 0.15 * u - u / 2 - i * 1.1 * u, base).add(FRONT)));
    plaque.hit.scale.set(w + 0.2, h + 0.1, 1);
    plaque.group.position.copy(onPlank(spot.cx, base + h / 2, base).add(FRONT));
    view.parts = [plank, ...sprites];
    group.add(plank, ...sprites);
    Object.assign(plaque.group.userData, { note: order.say });
  };

  return { show, hit: plaque.group };
}

export type Board = ReturnType<typeof buildBoard>;
