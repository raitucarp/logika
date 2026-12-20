"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { RowsScene } from "./zig-scene-rows";
import { ZigzagScene } from "./zig-scene-zigzag";
import { TriplesScene } from "./zig-scene-triples";

const PALETTE: StagePalette = { background: "#1d2a33", tag: "#9FD3DA", tagBorder: "rgba(159,211,218,0.3)" };
const ACTS = [RowsScene, ZigzagScene, TriplesScene] as const;

/**
 * Three acts (330 frames) on the salt pans of Kalianget: raking row by row runs along row 0 forever and
 * never reaches row 1; Cantor's zig-zag along the short diagonals gives every pan a number (the array
 * 0, 1, 3, 6, 10 …); then rows named by the pairs in zig-zag order and columns by k number the triples.
 */
export function ZigzagComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
