"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { DefineScene } from "./function-basics-scene-define";
import { SquareRootScene } from "./function-basics-scene-square-root";
import { SameScene } from "./function-basics-scene-same";

const PALETTE: StagePalette = { background: "#0f1f1d" };
const ACTS = [DefineScene, SquareRootScene, SameScene] as const;

/**
 * Three acts (330 frames) at the kincir mill: grade per student is a function and parents per student is not;
 * the square root before and after keeping the positive root; and x + 1 against x + 2 − 1, one and the same function.
 */
export function FunctionBasicsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
