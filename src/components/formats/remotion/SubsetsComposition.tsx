"use client";

import React from "react";
import { DrawnActStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { HEADER_TONES } from "./stage-kit";
import { MutualSubsetAct, NestedSubsetAct } from "./sub-scenes";
import { PowerSetAct } from "./sub-scene-power";

const BACKGROUND = "#0e171f";
const ACTS = [NestedSubsetAct, MutualSubsetAct, PowerSetAct] as const;

/** Three acts (330 frames): A inside B, two sets that contain each other and so are equal, and the power set. */
export function SubsetsComposition(props: CompositionProps) {
  return <DrawnActStage {...props} background={BACKGROUND} headerTone={HEADER_TONES.teal} acts={ACTS} />;
}
