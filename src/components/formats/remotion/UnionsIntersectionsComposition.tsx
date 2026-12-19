"use client";

import React from "react";
import { DrawnActStage } from "./DrawnActStage";
import type { CompositionProps } from "./StageHeader";
import { DifferenceAct, IntersectionAct, UNI_BACKGROUND, UnionAct } from "./uni-scenes";

const ACTS = [UnionAct, IntersectionAct, DifferenceAct] as const;

/** Three acts (330 frames): the union of A and B, their intersection, and what stays of A once B is taken away. */
export function UnionsIntersectionsComposition(props: CompositionProps) {
  return <DrawnActStage {...props} background={UNI_BACKGROUND} acts={ACTS} />;
}
