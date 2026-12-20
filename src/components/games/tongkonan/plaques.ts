import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE } from "./plan-sizes";
import { hitBox, label } from "./sprites";
import type { TileCoordinate } from "../engine/types";

/**
 * Wooden plaques on the ground in front of the work: verdicts, tools,
 * cuts, guesses and choices. The chosen tool stays lit (gold), a hovered
 * plaque sinks a little, a pressed one dips.
 */

export type PlaqueLook = "plain" | "hot" | "on" | "used";

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
}

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

function makePlaque(
  plaqueItem: PlaqueItem,
  at: TileCoordinate,
  textScale: number,
  height: number,
  palette: GamePalette
) {
  const { ink, paper, paperDeep, inkSoft } = palette;
  const { id, text } = plaqueItem;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const sign = label(text, { color: ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(textScale);
  const width = sign.scale.x + 0.3;
  const base = id.startsWith("tool") ? paper : paperDeep;
  const block = makeBlock(width, 0.16, height / 0.82, { color: base, halftone: 0.3 }, 0.06);
  sign.position.y = 0.2;
  group.add(block, sign, hitBox(width + 0.1, 0.22, height / 0.82 + 0.1));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(
        match(look).with("used", constant(inkSoft)).with("on", constant(palette.gold)).otherwise(constant(base))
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

export function makePlaques(
  items: PlaqueItem[],
  spots: TileCoordinate[],
  textScale: number,
  height: number,
  palette: GamePalette
) {
  const group = new THREE.Group();
  const createPlaque = (plaqueItem: PlaqueItem, index: number) =>
    makePlaque(plaqueItem, spots[index] ?? { x: 0, z: 0 }, textScale, height, palette);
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
