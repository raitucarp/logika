import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { PlaqueItem } from "./text";
import { addAll } from "@/lib/three-add";
import type { TileCoordinate } from "../engine/types";

/**
 * Wooden plaques on the kedai terrace: the levers of the shared panel (plain
 * wood), the tools (translate, forget, moor here, tidy: clay), and while Pak
 * Kemas asks, the question (river blue, it repeats the question) and the
 * answers (gold). A hovered plaque sinks a little; a locked one turns grey.
 */

export type PlaqueLook = "plain" | "hot" | "used";

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

function makePlaque(item: PlaqueItem, at: TileCoordinate, plan: Plan, palette: GamePalette) {
  const { paper, ink, paperDeep, clay, gold, nila, inkSoft } = palette;
  const { plaqueDepth } = plan;
  const { id, tone, text } = item;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const isQuestion = tone === "question";
  const sign = label(text, { color: isQuestion ? paper : ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(plan.textScale);
  const width = sign.scale.x + 0.3;
  const color = match(tone)
    .with("lever", constant(paperDeep))
    .with("tool", constant(clay))
    .with("answer", constant(gold))
    .with("question", constant(nila))
    .exhaustive();
  const block = makeBlock(width, 0.16, plaqueDepth, { color, halftone: 0.3 }, 0.06);
  sign.position.y = 0.3;
  addAll(group, block, sign, hitBox(width + 0.1, 0.3, plaqueDepth + 0.16));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(look === "used" ? inkSoft : color);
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
