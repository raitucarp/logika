"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { PatternScene } from "./red-scene-pattern";
import { ReadingScene } from "./red-scene-reading";
import { DiagonalScene } from "./red-scene-diagonal";

const PALETTE: StagePalette = {
  background: "#0F1A30",
  ink: "#F3EAD8",
  elevated: "#1d2a44",
  caption: "rgba(243,234,216,0.9)",
};
const ACTS = [PatternScene, ReadingScene, DiagonalScene] as const;

/**
 * Three acts (330 frames) on the Kapuas bank the night before Lebaran: a set of positive integers is
 * played as a firing pattern (f(Z), with n firing iff n ∈ Z); a pattern is read back into its set, so f is
 * surjective; and a supposed list of all sets, fired row by row, misses the flipped diagonal pattern.
 */
export function ReductionComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
