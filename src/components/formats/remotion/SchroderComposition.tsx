"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import type { ActProps } from "./stage-kit";
import { CrossScene } from "./sbn-scene-cross";
import { StarScene } from "./sbn-scene-star";

const PALETTE: StagePalette = {
  background: "#10202A",
  ink: "#F3EAD8",
  elevated: "#1b3340",
  caption: "rgba(243,234,216,0.9)",
};
const FORTH = "forth";
const BACK = "back";
const ForthCrossScene = (props: ActProps) => <CrossScene {...props} dir={FORTH} />;
const BackCrossScene = (props: ActProps) => <CrossScene {...props} dir={BACK} />;
const ACTS = [ForthCrossScene, BackCrossScene, StarScene] as const;

/**
 * Three acts (330 frames) in the strait between Ternate and Tidore, on the running example ℤ⁺ and ℤ: Kapita
 * Hamid's f(n) = n berths Ternate's fleet at Tidore leaving 0 and the south empty; Nona Ade's g berths Tidore's
 * fleet at Ternate leaving berth 1 empty; both fleets cross at once and Om Yusuf's star rises over the theorem
 * ℤ⁺ ⪯ ℤ and ℤ ⪯ ℤ⁺ ⟹ ℤ⁺ ≈ ℤ, trusted for now.
 */
export function SchroderComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
