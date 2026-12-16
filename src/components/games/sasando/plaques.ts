import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { PlaqueItem } from "./text";

/**
 * Wooden plaques on the workshop floor in front of the frame, one set per
 * step: turn the peg, listen, the digits, the strings to choose, the pegs
 * to move. A chosen plaque turns green, a settled one grey, a hovered one
 * sinks a little, a pressed one dips.
 */

export type PlaqueLook = "plain" | "hot" | "on" | "used";

const ACTIONS = ["listen", "lock", "join", "meet"];

function makePlaque(item: PlaqueItem, at: { x: number; z: number }, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: item.id });
  group.position.set(at.x, 0, at.z);
  const sign = label(item.text, { color: palette.ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(plan.k);
  const w = sign.scale.x + 0.3;
  const depth = 0.5 + 0.2 * plan.k;
  const special = ACTIONS.includes(item.id) ? palette.gold : item.id === "never" ? palette.clay : palette.paperDeep;
  const block = makeBlock(w, 0.16, depth, { color: special, halftone: 0.3 }, 0.06);
  sign.position.y = 0.3;
  addAll(group, block, sign, hitBox(w + 0.12, 0.5, depth + 0.2));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id: item.id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : look === "on" ? palette.sage : special);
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
