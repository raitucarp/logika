import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { PLAQUE, SIZE, zAt, type Plan } from "./plan";
import { hitBox, scaledLabel } from "./sprites";
import { addAll } from "@/lib/three-add";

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

function makePlaque(id: string, text: string, at: { readonly x: number; readonly sy: number }, plan: Plan, palette: GamePalette) {
  const { ink, water, clay, paperDeep, inkSoft } = palette;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, zAt(SIGN_Y, at.sy));
  const sign = scaledLabel(text, { color: ink, size: SIZE.text }, plan.k);
  const width = sign.scale.x + 0.24;
  const tone = match(id)
    .with("look", () => water)
    .with("accuse", () => clay)
    .otherwise(() => paperDeep);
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

export function makePlaques(items: { readonly id: string; readonly text: string }[], spots: { readonly x: number; readonly sy: number }[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, ({ id, text }, index) => makePlaque(id, text, spots[index] ?? { x: 0, sy: 0 }, plan, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (deltaSeconds: number) => plaques.forEach(({ tick }) => tick(deltaSeconds)) };
}

export type Plaques = ReturnType<typeof makePlaques>;
