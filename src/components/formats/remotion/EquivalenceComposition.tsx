"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { AxiomsScene } from "./equivalence-scene-axioms";
import { ClassesScene } from "./equivalence-scene-classes";
import { RemainderScene } from "./equivalence-scene-remainder";

const PALETTE: StagePalette = { background: "#0d1520" };
const ACTS = [AxiomsScene, ClassesScene, RemainderScene] as const;

/**
 * Three acts (330 frames) in the kin village: three requirements (loops, return links, shortcuts) →
 * houses gather into kin groups [x] and the quotient A/R → numbers fall into bins by remainder.
 */
export function EquivalenceComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
