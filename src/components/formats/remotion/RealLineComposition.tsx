"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { RulerScene } from "./rln-scene-ruler";
import { SquaresScene } from "./rln-scene-squares";
import { GapScene } from "./rln-scene-gap";

const PALETTE: StagePalette = { background: "#1e1712", elevated: "#33251a" };
const ACTS = [RulerScene, SquaresScene, GapScene] as const;

/**
 * Three acts (330 frames) at a tongkonan under construction in Toraja: the diagonal of a square panel never lands
 * on a mark of Ambe Tandi's bamboo ruler; Tennenbaum's two panels on a square floor descend (7, 5) → (3, 2) →
 * (1, 1) and must stop, so m² = 2n² is impossible; and the fractions below √2 have upper bounds but no least one.
 */
export function RealLineComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
