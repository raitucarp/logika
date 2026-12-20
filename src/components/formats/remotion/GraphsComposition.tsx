"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { GridAndGraphScene, VertexSetScene } from "./graph-scenes";
import { DotsAndArrowsScene } from "./graph-scenes-parts";

const PALETTE: StagePalette = {
  background: "#0b1822",
  badge: "#49B6C6",
  tag: "#EBC163",
  tagBorder: "rgba(235,193,99,0.3)",
};
const ACTS = [DotsAndArrowsScene, GridAndGraphScene, VertexSetScene] as const;

/**
 * Three acts (330 frames) on the spice-harbour network: harbours and one-way lanes fill V and E →
 * the same E as cells of V × V and as arrows → one E on two vertex sets gives two different graphs.
 */
export function GraphsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
