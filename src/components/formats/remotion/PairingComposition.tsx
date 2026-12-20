"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { CountScene } from "./pairing-scene-count";
import { FormulaScene } from "./pairing-scene-formula";
import { DecodeScene } from "./pairing-scene-decode";

const PALETTE: StagePalette = { background: "#1c120b", elevated: "#2a1c12" };
const ACTS = [CountScene, FormulaScene, DecodeScene] as const;

/**
 * Three acts (330 frames) at Engkong Liong's herbal shop in Gang Pinggir: Mei counts the drawers along
 * the zig-zag and finds the triangular numbers in row 0; the formula g(n, m) = T(n + m) + n reaches the
 * same code without counting; and a code is read back into its drawer, while n + m gives two drawers one code.
 */
export function PairingComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
