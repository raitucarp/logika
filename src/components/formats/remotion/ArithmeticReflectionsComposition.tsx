"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { LayersScene } from "./arithmetization-scene-layers";
import { TwinsScene } from "./arithmetization-scene-twins";
import { ZerosScene } from "./arithmetization-scene-zeros";

const PALETTE: StagePalette = {
  background: "#1a1712",
  tag: "#49B6A0",
  tagBorder: "rgba(73,182,160,0.3)",
  elevated: "#2e2820",
};
const ACTS = [LayersScene, TwinsScene, ZerosScene] as const;

/**
 * Three acts (330 frames) at the coffee stall on the Musi: the real ½_ℝ is opened like a parcel of seven boxes
 * down to a natural number, and the boxes are forgotten as soon as they are built; two builders make −1 from ordinary pairs
 * ⟨0, 1⟩ and from mirrored pairs ‖0, 1‖, different sets, and their rafts still ride level under the same sum; the natural 0, 0_ℤ and 0_ℚ
 * are three different sets, so ℕ ⊆ ℚ fails as written and only the embedding n ↦ n_ℚ remains.
 */
export function ArithmeticReflectionsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
