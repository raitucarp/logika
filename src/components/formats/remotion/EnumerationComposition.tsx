"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { RollScene } from "./enumeration-scene-roll";
import { BueScene } from "./enumeration-scene-bue";
import { HopScene } from "./enumeration-scene-hop";

const PALETTE: StagePalette = { background: "#0f1d1a", elevated: "#16261f" };
const ACTS = [RollScene, BueScene, HopScene] as const;

/**
 * Three acts (330 frames) at the endless longhouse on the Kahayan: every family of ℤ⁺ and of ℕ gets a finite
 * turn; Bue Itak's two orders fail (no first turn; even doors after infinitely many odd ones); then Tingang
 * hops across the staircase, 0, 1, −1, 2, −2, …, and the integers ℤ are enumerated too.
 */
export function EnumerationComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
