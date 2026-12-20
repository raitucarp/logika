import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { TileCoordinate } from "../engine/types";

interface CreatePlaqueInput {
  id: string;
  text: string;
}

/**
 * Wooden plaques on the near walkway, one row (or a few) per step: the
 * levers (rain, gates, pouring, rule valves), the verdicts, the day plaques
 * and the rope knot, the "impossible" plaque and the two zoom plaques. A
 * plaque that cannot act now turns grey; a hovered plaque sinks a little.
 */

export type PlaqueLook = "plain" | "hot" | "used";

const colourOf = (id: string, { clay, sage, nila, gold, paperDeep }: GamePalette) =>
  match(id)
    .with("claim", constant(clay))
    .with("tie", constant(sage))
    .with(P.string.startsWith("zoom"), constant(nila))
    .with(P.string.startsWith("verdict"), P.string.startsWith("cmp"), constant(gold))
    .otherwise(constant(paperDeep));

interface PlaqueLife {
  press: number;
  look: PlaqueLook;
}

function makePlaque(id: string, text: string, at: TileCoordinate, plan: Plan, palette: GamePalette) {
  const { paper, nila, ink, inkSoft } = palette;
  const { plaqueHeight } = plan;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.set(at.x, 0, at.z);
  const isZoomed = id.startsWith("zoom");
  const sign = label(
    text,
    isZoomed ? { color: paper, background: nila, border: ink, size: SIZE.plaque } : { color: ink, size: SIZE.plaque }
  );
  sign.scale.multiplyScalar(plan.textScale);
  const width = sign.scale.x + 0.3;
  const colour = colourOf(id, palette);
  const block = makeBlock(width, 0.16, plaqueHeight / 0.82, { color: colour, halftone: 0.3 }, 0.06);
  sign.position.y = 0.34;
  addAll(group, block, sign, hitBox(width + 0.1, 0.22, plaqueHeight / 0.82 + 0.1));
  const life: PlaqueLife = { press: 9, look: "plain" };
  const material: THREE.MeshStandardMaterial = block.material;
  return {
    id,
    group,
    setLook: (look: PlaqueLook) => {
      if (look === life.look) return;
      life.look = look;
      material.color.set(look === "used" ? inkSoft : colour);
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

export function makePlaques(items: CreatePlaqueInput[], spots: TileCoordinate[], plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const createPlaque = ({ id, text }: CreatePlaqueInput, index: number) =>
    makePlaque(id, text, spots[index] ?? { x: 0, z: 0 }, plan, palette);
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
