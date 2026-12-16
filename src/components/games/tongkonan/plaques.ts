import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE } from "./plan";
import { hitBox, label } from "./sprites";

/**
 * Wooden plaques on the ground in front of the work: verdicts, tools,
 * cuts, guesses and choices. The chosen tool stays lit (gold), a hovered
 * plaque sinks a little, a pressed one dips.
 */

export type PlaqueLook = "plain" | "hot" | "on" | "used";

export interface PlaqueItem {
  id: string;
  text: string;
}

function makePlaque(it: PlaqueItem, at: { x: number; z: number }, k: number, h: number, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: it.id });
  group.position.set(at.x, 0, at.z);
  const sign = label(it.text, { color: palette.ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(k);
  const w = sign.scale.x + 0.3;
  const base = it.id.startsWith("tool") ? palette.paper : palette.paperDeep;
  const block = makeBlock(w, 0.16, h / 0.82, { color: base, halftone: 0.3 }, 0.06);
  sign.position.y = 0.2;
  group.add(block, sign, hitBox(w + 0.1, 0.22, h / 0.82 + 0.1));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id: it.id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : look === "on" ? palette.gold : base);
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

export function makePlaques(items: PlaqueItem[], spots: { x: number; z: number }[], k: number, h: number, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, (it, i) => makePlaque(it, spots[i] ?? { x: 0, z: 0 }, k, h, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (dt: number) => plaques.forEach((p) => p.tick(dt)) };
}

export type Plaques = ReturnType<typeof makePlaques>;
