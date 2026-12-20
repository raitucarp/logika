"use client";

import React from "react";
import { DrawnActionStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { StreamAction } from "./imp-scene-stream";
import { NestedNumbersAction } from "./imp-scene-numbers";
import { StringsAction } from "./imp-scene-strings";

const BACKGROUND = "#0d161f";
const ACTS = [NestedNumbersAction, StringsAction, StreamAction] as const;

/** Three acts (330 frames): ℕ inside ℤ inside ℚ inside ℝ, the finite strings of 𝔹*, and an endless stream in 𝔹^ω. */
export function ImportantSetsComposition(props: CompositionProps) {
  return <DrawnActionStage {...props} background={BACKGROUND} acts={ACTS} />;
}
