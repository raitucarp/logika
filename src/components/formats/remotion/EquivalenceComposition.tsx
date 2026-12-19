"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { AxiomsScene } from "./eqv-scene-axioms";
import { ClassesScene } from "./eqv-scene-classes";
import { RemainderScene } from "./eqv-scene-remainder";

const PALETTE: StagePalette = { background: "#0d1520" };
const ACTS = [AxiomsScene, ClassesScene, RemainderScene] as const;

/**
 * Three acts (330 frames) in the kin village: three requirements (loops, return links, shortcuts) →
 * houses gather into kin groups [x] and the quotient A/R → numbers fall into bins by remainder.
 */
export function EquivalenceComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
