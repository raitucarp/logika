"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { UnaryScene } from "./operations-scene-unary";
import { SuccessorScene } from "./operations-scene-successor";
import { ClosureScene } from "./operations-scene-closure";

const PALETTE: StagePalette = { background: "#1a120c" };
const ACTS = [UnaryScene, SuccessorScene, ClosureScene] as const;

/**
 * Three acts (330 frames) in the weaving workshop: one relation flipped, restricted and applied;
 * the successor relation on ℤ with its converse, S | S and an image; and R⁺ growing until it stops.
 */
export function OperationsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
