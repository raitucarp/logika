"use client";

import React from "react";
import { DrawnActionStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { TwoSetsAction } from "./extension-scene-sets";
import { EmptySetsAction, SieveAction } from "./extension-scenes";

const BACKGROUND = "#0d131d";
const ACTS = [TwoSetsAction, SieveAction, EmptySetsAction] as const;

/** Three acts (330 frames): {a, a, b} = {b, a}, the perfect numbers below 10 fall out as {6}, and there is only one ∅. */
export function ExtensionalityComposition(props: CompositionProps) {
  return <DrawnActionStage {...props} background={BACKGROUND} acts={ACTS} />;
}
