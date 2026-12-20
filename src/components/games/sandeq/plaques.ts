import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { PLAQUE, SIZE, zAt } from "./plan-sizes";
import { hitBox, scaledLabel } from "./sprites";
import { addAll } from "@/lib/three-add";

interface CreatePlaqueInput {
  id: string;
  text: string;
}

/**
 * Wooden planks on the sand, one set per check: "Hitung" and "Ajukan saksi"
 * (when the check takes a witness) and the reason planks. A plank Haruna
 * turned down turns grey; a hovered plank sinks a little.
 */

export type PlaqueLook = "plain" | "hot" | "used";
const SIGN_Y = PLAQUE.signY;
const DEPTH = PLAQUE.depth;

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

interface MakePlaqueAt {
  readonly x: number;
  readonly screenY: number;
}

function makePlaque(id: string, text: string, at: MakePlaqueAt, plan: Plan, palette: GamePalette) {
  const { ink, water, clay, paperDeep, inkSoft } = palette;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, zAt(SIGN_Y, at.screenY));
  const sign = scaledLabel(text, { color: ink, size: SIZE.text }, plan.textScale);
  const width = sign.scale.x + 0.24;
  const tone = match(id).with("look", constant(water)).with("accuse", constant(clay)).otherwise(constant(paperDeep));
  const block = makeBlock(width, 0.16, DEPTH, { color: tone, halftone: 0.3 }, 0.06);
  sign.position.y = SIGN_Y;
  addAll(group, block, sign, hitBox(width + 0.06, 0.5, DEPTH + 0.1));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(look === "used" ? inkSoft : tone);
      sign.material.opacity = look === "used" ? 0.45 : 1;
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

export function makePlaques(items: CreatePlaqueInput[], spots: MakePlaqueAt[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const createPlaque = ({ id, text }: CreatePlaqueInput, index: number) =>
    makePlaque(id, text, spots[index] ?? { x: 0, screenY: 0 }, plan, palette);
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
