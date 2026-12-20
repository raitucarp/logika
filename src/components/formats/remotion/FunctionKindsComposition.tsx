"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { KindsScene } from "./function-kind-scene-kinds";
import { NaturalScene } from "./function-kind-scene-natural";
import { RollupScene } from "./function-kind-scene-rollup";

const PALETTE: StagePalette = { background: "#141a16" };
const ACTS = [KindsScene, NaturalScene, RollupScene] as const;

/**
 * Three acts (330 frames) by the Saman row: the pictures of a surjection, an injection and a bijection;
 * the four functions on ℕ of the lesson with their verdicts; and the empty mats rolled up, so that
 * every function becomes a surjection onto its range.
 */
export function FunctionKindsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
