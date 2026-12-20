"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { ChainScene } from "./chain-scene-chain";
import { OrderScene } from "./chain-scene-order";
import { CarryScene } from "./chain-scene-carry";

const PALETTE: StagePalette = { background: "#0f1d24" };
const ACTS = [ChainScene, OrderScene, CarryScene] as const;

/**
 * Three acts (330 frames) on the sago line of Lake Sentani: f and g are drawn and each walk becomes one
 * arrow of g ∘ f; the source's numbers run through both orders (2(x + 1) against 2x + 1); then two
 * injections and two surjections are composed and the property carries over.
 */
export function ChainComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
