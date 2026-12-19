"use client";

import React from "react";
import { DrawnActStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { StreamAct } from "./imp-scene-stream";
import { NestedNumbersAct } from "./imp-scene-numbers";
import { StringsAct } from "./imp-scene-strings";

const BACKGROUND = "#0d161f";
const ACTS = [NestedNumbersAct, StringsAct, StreamAct] as const;

/** Three acts (330 frames): ℕ inside ℤ inside ℚ inside ℝ, the finite strings of 𝔹*, and an endless stream in 𝔹^ω. */
export function ImportantSetsComposition(props: CompositionProps) {
  return <DrawnActStage {...props} background={BACKGROUND} acts={ACTS} />;
}
