"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { RatioScene } from "./rational-scene-ratio";
import { LineScene } from "./rational-scene-line";
import { BlendScene } from "./rational-scene-blend";

const PALETTE: StagePalette = {
  background: "#191A10",
  ink: "#F4EEDC",
  tag: "#7FB45A",
  tagBorder: "rgba(127,180,90,0.3)",
  elevated: "#2a2a1a",
  caption: "rgba(244,238,220,0.9)",
};
const ACTS = [RatioScene, LineScene, BlendScene] as const;

/**
 * Three acts (330 frames) at Nek Saniah's tea bench in Kayu Aro, under Gunung Kerinci: ⟨3, 2⟩ and ⟨6, 4⟩ pour
 * the same colour because 3 × 4 = 2 × 6 (and ⟨3, 0⟩ is no blend); a class is a line through the origin on the
 * pegboard of pairs; and sums, products and order come out the same from any representative, with [i, 1] for i.
 */
export function RationalsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
