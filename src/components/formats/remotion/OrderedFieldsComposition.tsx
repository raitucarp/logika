"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { ChecklistScene } from "./field-scene-checklist";
import { GridScene } from "./field-scene-grid";
import { LadderScene } from "./field-scene-ladder";

const PALETTE: StagePalette = {
  background: "#12232B",
  ink: "#F4EEDC",
  tag: "#6FB7B4",
  tagBorder: "rgba(111,183,180,0.3)",
  elevated: "#1b3340",
  caption: "rgba(244,238,220,0.9)",
};
const ACTS = [ChecklistScene, GridScene, LadderScene] as const;

/**
 * Three acts (330 frames) on the beach of Majene before the sandeq race: Indah ticks the eight checks of a
 * commutative ring for ℤ while three slips run through the source's proofs; ℕ, ℤ, ℚ and the even integers go
 * through all thirteen checks, one witness enough to fail; and a rope ladder climbs towards √2 by the step
 * q = (2p + 2)/(p + 2), never reaching a top rung.
 */
export function OrderedFieldsComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
