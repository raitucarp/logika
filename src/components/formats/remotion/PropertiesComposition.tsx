"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { BackAndForthScene, ChainsScene, LoopsScene } from "./prop-scenes";

const PALETTE: StagePalette = { background: "#0d1520", badge: "#49B6C6", tag: "#EBC163", tagBorder: "rgba(235,193,99,0.3)" };
const ACTS = [LoopsScene, BackAndForthScene, ChainsScene] as const;

/**
 * Three acts (330 frames) on the market of seven badges: loops (reflexive / irreflexive) →
 * return arrows (symmetric vs. anti-symmetric) → chains and links (transitive, connected).
 */
export function PropertiesComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
