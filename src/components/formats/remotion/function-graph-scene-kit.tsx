"use client";

import React from "react";

const STAMP = {
  stampPlate: { x: -92, y: -17, width: 184, height: 30, rx: "8", fill: "rgba(15,23,42,0.7)", strokeWidth: "2.5" },
  stampText: { x: 0, y: 4, textAnchor: "middle", fontSize: "14", fontWeight: "bold", letterSpacing: "1" },
} as const;

interface StampProps {
  readonly x: number;
  readonly y: number;
  readonly text: string | undefined;
  readonly color: string;
  readonly progress: number;
}

/** A rubber stamp verdict under a panel. */
export function Stamp({ x, y, text, color, progress }: StampProps) {
  const stampTransform = `translate(${x}, ${y}) rotate(-4)`;
  return (
    <g opacity={progress} transform={stampTransform}>
      <rect {...STAMP.stampPlate} stroke={color} />
      <text {...STAMP.stampText} fill={color}>
        {text}
      </text>
    </g>
  );
}
