"use client";

import React from "react";
import { DrawnActStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { TwoSetsAct } from "./ext-scene-sets";
import { EmptySetsAct, SieveAct } from "./ext-scenes";

const BACKGROUND = "#0d131d";
const ACTS = [TwoSetsAct, SieveAct, EmptySetsAct] as const;

/** Three acts (330 frames): {a, a, b} = {b, a}, the perfect numbers below 10 fall out as {6}, and there is only one ∅. */
export function ExtensionalityComposition(props: CompositionProps) {
  return <DrawnActStage {...props} background={BACKGROUND} acts={ACTS} />;
}
