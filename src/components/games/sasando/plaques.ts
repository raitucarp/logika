import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { PlaqueItem } from "./plaque-items";
import type { TileCoordinate } from "../engine/types";

/**
 * Wooden plaques on the workshop floor in front of the frame, one set per
 * step: turn the peg, listen, the digits, the strings to choose, the pegs
 * to move. A chosen plaque turns green, a settled one grey, a hovered one
 * sinks a little, a pressed one dips.
 */

export type PlaqueLook = "plain" | "hot" | "on" | "used";

const ACTIONS = ["listen", "lock", "join", "meet"];

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

function makePlaque(item: PlaqueItem, at: TileCoordinate, plan: Plan, palette: GamePalette) {
  const { ink, gold, clay, paperDeep, inkSoft, sage } = palette;
  const { id } = item;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const sign = label(item.text, { color: ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(plan.textScale);
  const width = sign.scale.x + 0.3;
  const depth = 0.5 + 0.2 * plan.textScale;
  const isInActions = () => ACTIONS.includes(id);
  const special = match(id)
    .when(isInActions, constant(gold))
    .when(constant(id === "never"), constant(clay))
    .otherwise(constant(paperDeep));
  const block = makeBlock(width, 0.16, depth, { color: special, halftone: 0.3 }, 0.06);
  sign.position.y = 0.3;
  addAll(group, block, sign, hitBox(width + 0.12, 0.5, depth + 0.2));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(
        match(look).with("used", constant(inkSoft)).with("on", constant(sage)).otherwise(constant(special))
      );
      sign.material.opacity = look === "used" ? 0.5 : 1;
    },
    press: () => (life.press = 0),
    tick: (deltaSeconds: number) => {
      life.press += deltaSeconds;
      const down = Math.sin(Math.min(life.press * 10, Math.PI)) * 0.08 + (life.look === "hot" ? 0.04 : 0);
      block.position.y += (-down - block.position.y) * (1 - Math.exp(-deltaSeconds * 18));
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;

export function makePlaques(items: PlaqueItem[], spots: TileCoordinate[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const createPlaque = (plaqueItem: PlaqueItem, index: number) =>
    makePlaque(plaqueItem, spots[index] ?? { x: 0, z: 0 }, plan, palette);
  const plaques = map(items, createPlaque);
  addAll(group, ...map(plaques, "group"));
  return {
    group,
    plaques,
    tick: (deltaSeconds: number) => {
      const tickPlaque = ({ tick }: Plaque) => tick(deltaSeconds);
      return plaques.forEach(tickPlaque);
    },
  };
}

export type Plaques = ReturnType<typeof makePlaques>;
