import React from "react";

const TIP_PATH = "M0 0 L10 5 L0 10 z";
const FRAME = { viewBox: "0 0 10 10", refY: "5", orient: "auto-start-reverse" } as const;

/** Arrowheads by size; a flush one touches the end of its line, the others stop a little before it. */
export const ARROWHEADS = {
  regular: { refX: "8", markerWidth: "7", markerHeight: "7" },
  small: { refX: "8", markerWidth: "6", markerHeight: "6" },
  flush: { refX: "9", markerWidth: "7", markerHeight: "7" },
  smallFlush: { refX: "9", markerWidth: "6", markerHeight: "6" },
} as const;

interface ArrowheadMarkerProps {
  readonly id: string;
  readonly color: string;
  readonly shape?: (typeof ARROWHEADS)[keyof typeof ARROWHEADS];
}

/** The arrowhead that the arrows of a drawing end with, referred to by its id. */
export function ArrowheadMarker({ id, color, shape = ARROWHEADS.regular }: ArrowheadMarkerProps) {
  return (
    <marker id={id} {...FRAME} {...shape}>
      <path d={TIP_PATH} fill={color} />
    </marker>
  );
}
