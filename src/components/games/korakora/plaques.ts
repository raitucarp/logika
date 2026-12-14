import * as THREE from "three";
import { map } from "lodash-es";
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

function makePlaque(id: string, text: string, at: { x: number; z: number }, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const style = { color: palette.ink, size: SIZE.plaque };
  const sign = label(text, style);
  sign.scale.multiplyScalar(plan.k);
  const w = sign.scale.x + 0.3;
  const special = id === "claim" ? palette.clay : id.startsWith("verdict") ? palette.gold : palette.paperDeep;
  const block = makeBlock(w, 0.16, plan.plaqueH / 0.82, { color: special, halftone: 0.3 }, 0.06);
  sign.position.y = 0.34;
  group.add(block, sign, hitBox(w + 0.1, 0.22, plan.plaqueH / 0.82 + 0.1));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : special);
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

export function makePlaques(items: { id: string; text: string }[], spots: { x: number; z: number }[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(items, (it, i) => makePlaque(it.id, it.text, spots[i] ?? { x: 0, z: 0 }, plan, palette));
  addAll(group, ...map(plaques, "group"));
  return { group, plaques, tick: (dt: number) => plaques.forEach((p) => p.tick(dt)) };
}

export type Plaques = ReturnType<typeof makePlaques>;

/** A page button: a painted buoy-raft with an arrow on the water. */
export function makePage(dir: -1 | 1, text: string, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { page: dir });
  group.position.set(dir * plan.pageX, 0, plan.pageZ);
  const raft = makeBlock(plan.pageW, 0.18, 0.8, { color: palette.nila, halftone: 0.35 }, 0.08);
  const sign = label(text, { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.arrow });
  sign.scale.multiplyScalar(plan.k);
  sign.position.y = 0.3 + (SIZE.arrow * plan.k) / 2;
  group.add(raft, sign, hitBox(plan.pageW + 0.2, 1.2, 1.2));
  const mat = raft.material as THREE.MeshStandardMaterial;
  return {
    group,
    setEnabled: (on: boolean) => {
      mat.color.set(on ? palette.nila : palette.inkSoft);
      sign.material.opacity = on ? 1 : 0.45;
    },
  };
}
