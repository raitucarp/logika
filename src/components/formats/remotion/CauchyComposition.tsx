"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { TuneScene } from "./cauchy-scene-tune";
import { SameScene } from "./cauchy-scene-same";
import { BisectScene } from "./cauchy-scene-bisect";

const PALETTE: StagePalette = { background: "#1D1A14", elevated: "#332a1c" };
const ACTS = [TuneScene, SameScene, BisectScene] as const;

/**
 * Three acts (330 frames) in Bapa Lodo's sasando workshop on Rote: tunings that hone in (1; 1,4; 1,41; …) and one
 * that never does (0, 1, 0, 1, …); three tunings of one note whose differences tend to 0, so they are one class,
 * one real number; and Ita's halving from above and below, which closes in on the least upper bound √2.
 */
export function CauchyComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
