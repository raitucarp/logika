"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { BookScene } from "./diagonal-scene-book";
import { FlipScene } from "./diagonal-scene-flip";
import { EscapeScene } from "./diagonal-scene-escape";

const PALETTE: StagePalette = { background: "#16202b", elevated: "#1d2a36" };
const ACTS = [BookScene, FlipScene, EscapeScene] as const;

/**
 * Three acts (330 frames) in Oma Tine's kolintang sanggar in Tomohon: Rio opens the songbook he claims holds
 * every "lagu ketuk"; Oma reads its diagonal and plays it flipped, s̄(n) = 1 − s_n(n); and the tune parts from
 * song k at beat k for every k, so it is on no page; read as struck beats, it is the set Z̄ = {n : n ∉ Z_n}.
 */
export function DiagonalComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
