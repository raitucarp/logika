"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { GraphScene } from "./function-graph-scene-graph";
import { LightScene } from "./function-graph-scene-light";
import { ImageScene } from "./function-graph-scene-image";

const PALETTE: StagePalette = { background: "#1c140d" };
const ACTS = [GraphScene, LightScene, ImageScene] as const;

/**
 * Three acts (330 frames) in the batik workshop: arrows of f become wax dots, the graph R_f; a lamp
 * behind three cloths tests every column for exactly one dot; then f↾C keeps the dots of C and
 * f[C] lights the rows they reach, until C = A gives the range.
 */
export function FunctionGraphsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
