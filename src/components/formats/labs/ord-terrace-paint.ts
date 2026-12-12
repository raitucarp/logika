import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { compare, covers, type Poset } from "./ord-poset-math";
import { STONE_BASE, type TerraceRig } from "./ord-terrace-scene";

export type StoneTone = "idle" | "picked" | "above" | "below" | "apart";
export type StairTone = "idle" | "lit" | "dim";

export interface TerraceTones {
  stones: Record<string, StoneTone>;
  stairs: Record<string, StairTone>;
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
    stones: fromPairs(map(p.nodes, (n) => [n.id, stoneTone(n.id)])),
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
  forEach(rig.stones, (s) => {
    const tone = tones.stones[s.id] ?? "idle";
    s.mat.color.lerp(STONE_COLORS[tone], 0.18);
    s.mat.emissive.copy(STONE_COLORS[tone]);
    s.mat.emissiveIntensity = match(tone)
      .with("picked", () => 0.35 + Math.sin(elapsed * 3) * 0.15)
      .with("above", "below", () => 0.18)
      .otherwise(() => 0);
  });
  forEach(rig.stairs, (st) => {
    const tone = tones.stairs[stairKey(st.from, st.to)] ?? "idle";
    st.mat.color.lerp(STAIR_COLORS[tone], 0.18);
    st.mat.emissive.copy(STAIR_COLORS[tone]);
    st.mat.emissiveIntensity = tone === "lit" ? 0.3 : 0;
  });
}
