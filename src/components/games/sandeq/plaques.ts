import * as THREE from "three";
import { map } from "lodash-es";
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

function makePlaque(id: string, text: string, at: { x: number; sy: number }, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, zAt(SIGN_Y, at.sy));
  const sign = scaledLabel(text, { color: palette.ink, size: SIZE.text }, plan.k);
  const w = sign.scale.x + 0.24;
  const tone = id === "look" ? palette.water : id === "accuse" ? palette.clay : palette.paperDeep;
  const block = makeBlock(w, 0.16, DEPTH, { color: tone, halftone: 0.3 }, 0.06);
  sign.position.y = SIGN_Y;
  addAll(group, block, sign, hitBox(w + 0.06, 0.5, DEPTH + 0.1));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : tone);
      sign.material.opacity = look === "used" ? 0.45 : 1;
    },
    press: () => (life.press = 0),
    tick: (dt: number) => {
      life.press += dt;
      const down = Math.sin(Math.min(life.press * 10, Math.PI)) * 0.08 + (life.look === "hot" ? 0.04 : 0);
      block.position.y += (-down - block.position.y) * (1 - Math.exp(-dt * 18));
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;

export function makePlaques(items: { id: string; text: string }[], spots: { x: number; sy: number }[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, (it, i) => makePlaque(it.id, it.text, spots[i] ?? { x: 0, sy: 0 }, plan, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (dt: number) => plaques.forEach((p) => p.tick(dt)) };
}

export type Plaques = ReturnType<typeof makePlaques>;
