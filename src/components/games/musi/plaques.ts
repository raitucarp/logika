import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { PlaqueItem } from "./text";
import { addAll } from "@/lib/three-add";

/**
 * Wooden plaques on the kedai terrace: the levers of the shared panel (plain
 * wood), the tools (translate, forget, moor here, tidy: clay), and while Pak
 * Kemas asks, the question (river blue, it repeats the question) and the
 * answers (gold). A hovered plaque sinks a little; a locked one turns grey.
 */

export type PlaqueLook = "plain" | "hot" | "used";

function makePlaque(item: PlaqueItem, at: { x: number; z: number }, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: item.id });
  group.position.set(at.x, 0, at.z);
  const question = item.tone === "question";
  const sign = label(item.text, { color: question ? palette.paper : palette.ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(plan.k);
  const w = sign.scale.x + 0.3;
  const color = match(item.tone)
    .with("lever", () => palette.paperDeep)
    .with("tool", () => palette.clay)
    .with("answer", () => palette.gold)
    .with("question", () => palette.nila)
    .exhaustive();
  const block = makeBlock(w, 0.16, plan.plaqueD, { color, halftone: 0.3 }, 0.06);
  sign.position.y = 0.3;
  addAll(group, block, sign, hitBox(w + 0.1, 0.3, plan.plaqueD + 0.16));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id: item.id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : color);
      sign.material.opacity = look === "used" ? 0.5 : 1;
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

export function makePlaques(items: PlaqueItem[], spots: { x: number; z: number }[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, (it, i) => makePlaque(it, spots[i] ?? { x: 0, z: 0 }, plan, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (dt: number) => plaques.forEach((p) => p.tick(dt)) };
}

export type Plaques = ReturnType<typeof makePlaques>;
