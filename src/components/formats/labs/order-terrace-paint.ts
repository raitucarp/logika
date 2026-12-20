import * as THREE from "three";
import { constant, forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { compare, covers } from "./order-poset-math";
import { type Poset } from "./order-poset-families";
import { STONE_BASE, type TerraceRig } from "./order-terrace-scene";
import type { PosetNode } from "./order-poset-families";
import type { StairRig, StoneRig } from "./order-terrace-scene";

export type StoneTone = "idle" | "picked" | "above" | "below" | "apart";
export type StairTone = "idle" | "lit" | "dim";

export interface TerraceTones {
  readonly stones: Record<string, StoneTone>;
  readonly stairs: Record<string, StairTone>;
}

export const stairKey = (from: string, to: string) => `${from}>${to}`;

const whenSame = () => "picked" as const;
const whenBelow = () => "above" as const;
const whenAbove = () => "below" as const;
const whenIncomparable = () => "apart" as const;
const whenNonePicked = () => "idle" as const;

/** Colour roles once a stone is picked: everything above it, below it, and the stones it cannot compare with. */
export function terraceTones(poset: Poset, selected: string | null): TerraceTones {
  const stoneTone = (id: string): StoneTone =>
    selected === null
      ? "idle"
      : match(compare(poset, selected, id))
          .with("same", whenSame)
          .with("below", whenBelow)
          .with("above", whenAbove)
          .with("incomparable", whenIncomparable)
          .exhaustive();
  const stairTone = (lower: string, upper: string): StairTone => {
    const otherwiseLitOrFaded = (chosen: string) =>
      poset.lessOrEqual(chosen, lower) || poset.lessOrEqual(upper, chosen) ? ("lit" as const) : ("dim" as const);
    return match(selected).with(null, whenNonePicked).otherwise(otherwiseLitOrFaded);
  };
  const createStone = ({ id }: PosetNode): [string, StoneTone] => [id, stoneTone(id)];
  const createStair = ([lower, upper]: [string, string]): [string, StairTone] => [
    stairKey(lower, upper),
    stairTone(lower, upper),
  ];
  return {
    stones: fromPairs(map(poset.nodes, createStone)),
    stairs: fromPairs(map(covers(poset), createStair)),
  };
}

const STONE_COLORS: Record<StoneTone, THREE.Color> = {
  idle: STONE_BASE,
  picked: new THREE.Color(0xe6be5c),
  above: new THREE.Color(0xf08a4b),
  below: new THREE.Color(0x2bb3a3),
  apart: new THREE.Color(0x4d5058),
};

const STAIR_COLORS: Record<StairTone, THREE.Color> = {
  idle: new THREE.Color(0xc9b48a),
  lit: new THREE.Color(0xe6be5c),
  dim: new THREE.Color(0x55524c),
};

/** Eases every stone and stairway towards its colour; the picked stone glows with a slow pulse. */
export function paintTerrace(rig: TerraceRig | null, tones: TerraceTones, elapsed: number) {
  if (!rig) return;
  const paintStone = ({ id, material }: StoneRig) => {
    const tone = tones.stones[id] ?? "idle";
    material.color.lerp(STONE_COLORS[tone], 0.18);
    material.emissive.copy(STONE_COLORS[tone]);
    const whenPicked = () => 0.35 + Math.sin(elapsed * 3) * 0.15;
    material.emissiveIntensity = match(tone)
      .with("picked", whenPicked)
      .with("above", "below", constant(0.18))
      .otherwise(constant(0));
  };
  forEach(rig.stones, paintStone);
  const paintStair = ({ from, to, material }: StairRig) => {
    const tone = tones.stairs[stairKey(from, to)] ?? "idle";
    material.color.lerp(STAIR_COLORS[tone], 0.18);
    material.emissive.copy(STAIR_COLORS[tone]);
    material.emissiveIntensity = tone === "lit" ? 0.3 : 0;
  };
  forEach(rig.stairs, paintStair);
}
