"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { InjectScene } from "./count-scene-inject";
import { TableScene } from "./count-scene-table";
import { KnockScene } from "./count-scene-knock";

const PALETTE: StagePalette = {
  background: "#1E2B26",
  tag: "#F06449",
  tagBorder: "rgba(240,100,73,0.3)",
  elevated: "#26382f",
};
const ACTS = [InjectScene, TableScene, KnockScene] as const;

/**
 * Three acts (330 frames) in a Betawi kampung by Setu Babakan: every house inviting only itself shows
 * A ⪯ ℘(A); the flipped diagonal of the sheet of guest lists writes the list nobody holds; and Bang Jali
 * carries that list from door to door, where it differs from each house's list at that house: A ≺ ℘(A).
 */
export function CantorComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
