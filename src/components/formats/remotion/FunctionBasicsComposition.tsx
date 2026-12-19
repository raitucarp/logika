"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { DefineScene } from "./fnb-scene-define";
import { SqrtScene } from "./fnb-scene-sqrt";
import { SameScene } from "./fnb-scene-same";

const PALETTE: StagePalette = { background: "#0f1f1d" };
const ACTS = [DefineScene, SqrtScene, SameScene] as const;

/**
 * Three acts (330 frames) at the kincir mill: grade per student is a function and parents per student is not;
 * the square root before and after keeping the positive root; and x + 1 against x + 2 − 1, one and the same function.
 */
export function FunctionBasicsComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
