import * as THREE from "three";
import { map } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";

/**
 * Wooden plaques on the near walkway, one row (or a few) per step: the
 * levers (rain, gates, pouring, rule valves), the verdicts, the day plaques
 * and the rope knot, the "impossible" plaque and the two zoom plaques. A
 * plaque that cannot act now turns grey; a hovered plaque sinks a little.
 */

export type PlaqueLook = "plain" | "hot" | "used";

const colourOf = (id: string, p: GamePalette) =>
  match(id)
    .with("claim", () => p.clay)
    .with("tie", () => p.sage)
    .with(P.string.startsWith("zoom"), () => p.nila)
    .with(P.string.startsWith("verdict"), P.string.startsWith("cmp"), () => p.gold)
    .otherwise(() => p.paperDeep);

function makePlaque(id: string, text: string, at: { x: number; z: number }, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const zoom = id.startsWith("zoom");
  const sign = label(text, zoom ? { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.plaque } : { color: palette.ink, size: SIZE.plaque });
  sign.scale.multiplyScalar(plan.k);
  const w = sign.scale.x + 0.3;
  const colour = colourOf(id, palette);
  const block = makeBlock(w, 0.16, plan.plaqueH / 0.82, { color: colour, halftone: 0.3 }, 0.06);
  sign.position.y = 0.34;
  addAll(group, block, sign, hitBox(w + 0.1, 0.22, plan.plaqueH / 0.82 + 0.1));
  const life = { press: 9, look: "plain" as PlaqueLook };
  const mat = block.material as THREE.MeshStandardMaterial;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      mat.color.set(look === "used" ? palette.inkSoft : colour);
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
