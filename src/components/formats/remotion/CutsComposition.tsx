"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { GaugeScene } from "./cut-scene-gauge";
import { FloodsScene } from "./cut-scene-floods";
import { OperationsScene } from "./cut-scene-operations";

const PALETTE: StagePalette = {
  background: "#13191B",
  ink: "#F3EEE2",
  tag: "#5FD0BE",
  tagBorder: "rgba(95,208,190,0.3)",
  elevated: "#1d2a2c",
  caption: "rgba(243,238,226,0.9)",
};
const ACTS = [GaugeScene, FloodsScene, OperationsScene] as const;

/**
 * Three acts (330 frames) at Lake Limboto: the water line cuts Nenek Hadija's post at √2 and no submerged notch is
 * the highest; the union of the floods is the highest flood, and the endless run towards √2 has the cut √2 as its
 * union; cuts add mark by mark, and the post's mirror image in the lake is −α.
 */
export function CutsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
