"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { UnaryScene } from "./ops-scene-unary";
import { SuccessorScene } from "./ops-scene-successor";
import { ClosureScene } from "./ops-scene-closure";

const PALETTE: StagePalette = { background: "#1a120c" };
const ACTS = [UnaryScene, SuccessorScene, ClosureScene] as const;

/**
 * Three acts (330 frames) in the weaving workshop: one relation flipped, restricted and applied;
 * the successor relation on ℤ with its converse, S | S and an image; and R⁺ growing until it stops.
 */
export function OperationsComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
