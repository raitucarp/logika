"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { FregeScene } from "./equinumerosity-scene-frege";
import { RelationScene } from "./equinumerosity-scene-relation";
import { EndlessScene } from "./equinumerosity-scene-endless";

const PALETTE: StagePalette = { background: "#1f1610", elevated: "#33251a" };
const ACTS = [FregeScene, RelationScene, EndlessScene] as const;

/**
 * Three acts (330 frames) at a begawe at the foot of Rinjani: Inaq Sinah sets one kobokan right of every plate
 * without counting (Frege's waiter), so guests ≈ bowls; Id, f⁻¹ and g ∘ f make ≈ an equivalence relation; and
 * endless rows pair ℕ with the even places and ℤ⁺ with the two-way lane ℤ.
 */
export function EquinumerosityComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
