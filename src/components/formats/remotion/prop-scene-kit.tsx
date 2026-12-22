"use client";

import React from "react";
import { constant, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import { GRAPH, arcMid, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { TONE_HEX } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

/** Scene coordinates of the middle of arrow ⟨x, y⟩ inside a MiniGraph placed at (left, top) with the given width. */
export function arrowMidIn(ids: string[], from: string, to: string, left: number, top: number, width: number) {
  const at = zipObject(ids, nodePositions(ids.length));
  const mid = arcMid(at[from], at[to]);
  const scale = width / GRAPH.width;
  return { cx: left + mid.x * scale, cy: top + mid.y * scale };
}

const CROSS_CROSS_LINES = { stroke: TONE_HEX.coral, strokeWidth: "5", strokeLinecap: "round" } as const;

interface CrossProps {
  readonly centerX: number;
  readonly centerY: number;
  readonly progress: number;
}

/** A red cross drawn over a forbidden arrow. */
export function Cross({ centerX, centerY, progress }: CrossProps) {
  const armLength = 14 * progress;
  const whenCrossVisible = () => {
    const crossLinesPath = `M${centerX - armLength} ${centerY - armLength} L${centerX + armLength} ${centerY + armLength} M${centerX + armLength} ${centerY - armLength} L${centerX - armLength} ${centerY + armLength}`;
    return <Drawing.Path d={crossLinesPath} {...CROSS_CROSS_LINES} />;
  };
  return match(progress > 0)
    .with(true, whenCrossVisible)
    .otherwise(constant(null));
}
