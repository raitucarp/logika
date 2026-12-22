"use client";

import React from "react";
import * as Drawing from "@/components/ui/Drawing";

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
    <Drawing.Group opacity={progress} transform={stampTransform}>
      <Drawing.Rectangle {...STAMP.stampPlate} stroke={color} />
      <Drawing.Text {...STAMP.stampText} fill={color}>
        {text}
      </Drawing.Text>
    </Drawing.Group>
  );
}
