import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { compare, covers, type Poset } from "./ord-poset-math";
import { STONE_BASE, type TerraceRig } from "./ord-terrace-scene";

export type StoneTone = "idle" | "picked" | "above" | "below" | "apart";
export type StairTone = "idle" | "lit" | "dim";

export interface TerraceTones {
  readonly stones: Record<string, StoneTone>;
  readonly stairs: Record<string, StairTone>;
}

export const stairKey = (from: string, to: string) => `${from}>${to}`;

/** Colour roles once a stone is picked: everything above it, below it, and the stones it cannot compare with. */
export function terraceTones(p: Poset, selected: string | null): TerraceTones {
  const stoneTone = (id: string): StoneTone =>
    selected === null
      ? "idle"
      : match(compare(p, selected, id))
          .with("same", () => "picked" as const)
          .with("below", () => "above" as const)
          .with("above", () => "below" as const)
          .with("incomparable", () => "apart" as const)
          .exhaustive();
  const stairTone = (u: string, v: string): StairTone =>
    match(selected)
      .with(null, () => "idle" as const)
      .otherwise((s) => (p.leq(s, u) || p.leq(v, s) ? ("lit" as const) : ("dim" as const)));
  return {
    stones: fromPairs(map(p.nodes, ({ id }) => [id, stoneTone(id)])),
    stairs: fromPairs(map(covers(p), ([u, v]) => [stairKey(u, v), stairTone(u, v)])),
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
  forEach(rig.stones, ({ id, mat }) => {
    const tone = tones.stones[id] ?? "idle";
    mat.color.lerp(STONE_COLORS[tone], 0.18);
    mat.emissive.copy(STONE_COLORS[tone]);
    mat.emissiveIntensity = match(tone)
      .with("picked", () => 0.35 + Math.sin(elapsed * 3) * 0.15)
      .with("above", "below", () => 0.18)
      .otherwise(() => 0);
  });
  forEach(rig.stairs, ({ from, to, mat }) => {
    const tone = tones.stairs[stairKey(from, to)] ?? "idle";
    mat.color.lerp(STAIR_COLORS[tone], 0.18);
    mat.emissive.copy(STAIR_COLORS[tone]);
    mat.emissiveIntensity = tone === "lit" ? 0.3 : 0;
  });
}
