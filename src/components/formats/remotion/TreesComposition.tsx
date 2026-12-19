"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { BranchScene } from "./tre-scenes";
import { DefinitionScene } from "./tre-scenes-parts";
import { KonigScene } from "./tre-scene-konig";

const PALETTE: StagePalette = { background: "#0f1a14" };
const ACTS = [DefinitionScene, BranchScene, KonigScene] as const;

/**
 * Three acts (330 frames) under the banyan: a tree grows from its one root and the knots below a knot
 * line up as a chain; successors and branches are traced and counted; Kőnig's lemma on a finitely
 * branching tree, set against the fan whose every branch is finite.
 */
export function TreesComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
