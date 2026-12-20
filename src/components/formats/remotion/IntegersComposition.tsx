"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { SlipsScene } from "./integer-scene-slips";
import { BoardScene } from "./integer-scene-board";
import { OperationsScene } from "./integer-scene-operations";

const PALETTE: StagePalette = {
  background: "#1a1712",
  tag: "#5FA8D3",
  tagBorder: "rgba(95,168,211,0.3)",
  elevated: "#2e2820",
};
const ACTS = [SlipsScene, BoardScene, OperationsScene] as const;

/**
 * Three acts (330 frames) in the fish auction hall of Muncar: Juragan Haris's slips ⟨0, 2⟩ and ⟨4, 6⟩ differ as
 * pairs yet share a box, since 0 + 6 = 4 + 2; the boxes are the diagonal lines of the board ℕ², and ℤ = ℕ²/∼;
 * boxes are added and multiplied through their slips, and each natural number n is stood in for by [n, 0].
 */
export function IntegersComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
