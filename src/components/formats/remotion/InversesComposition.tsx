"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActStage, type StagePalette } from "./ThreeActStage";
import { UndoScene } from "./inv-scene-undo";
import { SidesScene } from "./inv-scene-sides";
import { MeetScene } from "./inv-scene-meet";

const PALETTE: StagePalette = { background: "#1a140e", tag: "#d9b56a", tagBorder: "rgba(217,181,106,0.32)" };
const ACTS = [UndoScene, SidesScene, MeetScene] as const;

/**
 * Three acts (330 frames) in the scribe's house: the successor undone on ℤ but not on ℕ; a left inverse
 * for an injective table and a right inverse for a surjective one; and a left and a right inverse of one
 * bijective table landing on the same arrows, so that the inverse is unique.
 */
export function InversesComposition(props: CompositionProps) {
  return <ThreeActStage {...props} palette={PALETTE} acts={ACTS} />;
}
