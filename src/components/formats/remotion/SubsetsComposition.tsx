"use client";

import React from "react";
import { DrawnActionStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { HEADER_TONES } from "./stage-kit";
import { MutualSubsetAction, NestedSubsetAction } from "./sub-scenes";
import { PowerSetAction } from "./sub-scene-power";

const BACKGROUND = "#0e171f";
const ACTS = [NestedSubsetAction, MutualSubsetAction, PowerSetAction] as const;

/** Three acts (330 frames): A inside B, two sets that contain each other and so are equal, and the power set. */
export function SubsetsComposition(props: CompositionProps) {
  return <DrawnActionStage {...props} background={BACKGROUND} headerTone={HEADER_TONES.teal} acts={ACTS} />;
}
