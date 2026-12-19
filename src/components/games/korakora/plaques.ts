import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import { addAll } from "@/lib/three-add";

/**
 * Wooden plaques on Tidore's beach, one row (or a few) per step: the rule
 * cards, the "impossible" plaque, the verdict plaques and the chain buttons.
 * A tried card turns grey, a hovered plaque sinks a little. The page buttons
 * on the water at both ends of the quays move the visible window when the
 * fleets are longer than the screen.
 */

export type PlaqueLook = "plain" | "hot" | "used";

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

function makePlaque(id: string, text: string, at: { readonly x: number; readonly z: number }, plan: Plan, palette: GamePalette) {
  const { ink, clay, gold, paperDeep, inkSoft } = palette;
  const { plaqueH } = plan;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const style = { color: ink, size: SIZE.plaque };
  const sign = label(text, style);
  sign.scale.multiplyScalar(plan.k);
  const width = sign.scale.x + 0.3;
  const special = match(id)
    .when(() => id === "claim", () => clay)
    .when(() => id.startsWith("verdict"), () => gold)
    .otherwise(() => paperDeep);
  const block = makeBlock(width, 0.16, plaqueH / 0.82, { color: special, halftone: 0.3 }, 0.06);
  sign.position.y = 0.34;
  group.add(block, sign, hitBox(width + 0.1, 0.22, plaqueH / 0.82 + 0.1));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(look === "used" ? inkSoft : special);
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

export function makePlaques(items: { readonly id: string; readonly text: string }[], spots: { readonly x: number; readonly z: number }[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, ({ id, text }, index) => makePlaque(id, text, spots[index] ?? { x: 0, z: 0 }, plan, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (deltaSeconds: number) => plaques.forEach(({ tick }) => tick(deltaSeconds)) };
}

export type Plaques = ReturnType<typeof makePlaques>;

/** A page button: a painted buoy-raft with an arrow on the water. */
export function makePage(direction: -1 | 1, text: string, plan: Plan, palette: GamePalette) {
  const { nila, paper, ink, inkSoft } = palette;
  const { pageX, pageZ, pageW } = plan;
  const group = pickable(new THREE.Group(), { page: direction });
  group.position.set(direction * pageX, 0, pageZ);
  const raft = makeBlock(pageW, 0.18, 0.8, { color: nila, halftone: 0.35 }, 0.08);
  const sign = label(text, { color: paper, background: nila, border: ink, size: SIZE.arrow });
  sign.scale.multiplyScalar(plan.k);
  sign.position.y = 0.3 + (SIZE.arrow * plan.k) / 2;
  group.add(raft, sign, hitBox(pageW + 0.2, 1.2, 1.2));
  const material: THREE.MeshStandardMaterial = raft.material;
  return {
    group,
    setEnabled: (isOn: boolean) => {
      material.color.set(isOn ? nila : inkSoft);
      sign.material.opacity = isOn ? 1 : 0.45;
    },
  };
}
