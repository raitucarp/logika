"use client";

import React from "react";
import { DrawnActionStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { DifferenceAction, IntersectionAction, UNIFORM_BACKGROUND, UnionAction } from "./uniform-scenes";

const ACTS = [UnionAction, IntersectionAction, DifferenceAction] as const;

/** Three acts (330 frames): the union of A and B, their intersection, and what stays of A once B is taken away. */
export function UnionsIntersectionsComposition(props: CompositionProps) {
  return <DrawnActionStage {...props} background={UNIFORM_BACKGROUND} acts={ACTS} />;
}
