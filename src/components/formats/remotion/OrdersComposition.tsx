"use client";

import React from "react";
import type { CompositionProps } from "./StageHeader";
import { ThreeActionStage, type StagePalette } from "./ThreeActStage";
import { StrictScene, TaxonomyScene } from "./order-scenes";
import { HasseScene } from "./order-scene-hasse";

const PALETTE: StagePalette = { background: "#101a16" };
const ACTS = [TaxonomyScene, HasseScene, StrictScene] as const;

/**
 * Three acts (330 frames) at the stepped sanctuary: preorder → partial → linear order, the Hasse
 * diagram where two members do not compare, and strict vs. non-strict orders (adding / removing Id_A).
 */
export function OrdersComposition(props: CompositionProps) {
  return <ThreeActionStage {...props} palette={PALETTE} acts={ACTS} />;
}
