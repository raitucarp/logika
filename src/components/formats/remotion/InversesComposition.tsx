"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { UndoScene } from "./inverse-scene-undo";
import { SidesScene } from "./inverse-scene-sides";
import { MeetScene } from "./inverse-scene-meet";

const PALETTE: StagePalette = { background: "#1a140e", tag: "#d9b56a", tagBorder: "rgba(217,181,106,0.32)" };
const ACTS = [UndoScene, SidesScene, MeetScene] as const;

/**
 * Three acts (330 frames) in the scribe's house: the successor undone on ℤ but not on ℕ; a left inverse
 * for an injective table and a right inverse for a surjective one; and a left and a right inverse of one
 * bijective table landing on the same arrows, so that the inverse is unique.
 */
export function InversesComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
