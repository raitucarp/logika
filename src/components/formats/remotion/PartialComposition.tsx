"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { BookScene } from "./ptl-scene-book";
import { ReciprocalScene } from "./ptl-scene-reciprocal";
import { RelationScene } from "./ptl-scene-relation";

const PALETTE: StagePalette = { background: "#0b1726" };
const ACTS = [BookScene, ReciprocalScene, RelationScene] as const;

/**
 * Three acts (330 frames) at the Lengkuas lighthouse: the keeper's book answers some signals and leaves
 * one dark (dom f, f(x)↑); x slides through 0 under f(x) = 1/x; then three books read row by row show
 * when a relation is the graph of a partial function, and that a serial one gives a total function.
 */
export function PartialComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
