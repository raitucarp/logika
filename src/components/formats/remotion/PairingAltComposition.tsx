"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { FillScene } from "./pairing-alternative-scene-fill";
import { RowsScene } from "./pairing-alternative-scene-rows";
import { SplitScene } from "./pairing-alternative-scene-split";

const PALETTE: StagePalette = { background: "#12241f", elevated: "#1c3530" };
const ACTS = [FillScene, RowsScene, SplitScene] as const;

/**
 * Three acts (330 frames) on the Pacu Jalur canoe of the Kuantan: clan after clan takes every other empty
 * seat while the array fills; row n holds 2ⁿ times the odd numbers, so h(n, m) = 2ⁿ(2m + 1) − 1; and a seat
 * is read back by halving until odd, while j(n, m) = 2ⁿ3ᵐ leaves seats empty.
 */
export function PairingAltComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
