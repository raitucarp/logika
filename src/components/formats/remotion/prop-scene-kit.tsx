"use client";

import React from "react";
import { zipObject } from "lodash-es";
import { match } from "ts-pattern";
import { GRAPH, arcMid, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { TONE_HEX } from "./prop-scene-kit-parts";

/** Scene coordinates of the middle of arrow ⟨x, y⟩ inside a MiniGraph placed at (left, top) with the given width. */
export function arrowMidIn(ids: string[], from: string, to: string, left: number, top: number, width: number) {
  const at = zipObject(ids, nodePositions(ids.length));
  const mid = arcMid(at[from], at[to]);
  const k = width / GRAPH.width;
  return { cx: left + mid.x * k, cy: top + mid.y * k };
}

const CROSS_CROSS_LINES = { stroke: TONE_HEX.coral, strokeWidth: "5", strokeLinecap: "round" } as const;

/** A red cross drawn over a forbidden arrow. */
export function Cross({ cx, cy, p }: { readonly cx: number; readonly cy: number; readonly p: number }) {
  const s = 14 * p;
  return match(p > 0)
    .with(true, () => {
      const crossLinesPath = `M${cx - s} ${cy - s} L${cx + s} ${cy + s} M${cx + s} ${cy - s} L${cx - s} ${cy + s}`;
      return <path d={crossLinesPath} {...CROSS_CROSS_LINES} />;
    })
    .otherwise(() => null);
}
