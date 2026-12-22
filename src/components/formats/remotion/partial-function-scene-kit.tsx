"use client";

import React from "react";
import { HUE } from "./partial-function-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const LIGHTHOUSE_SVG = {
  gallery: { width: 34, height: 6, fill: "#2f343c" },
  lamp: { width: 22, height: 20, rx: "2", stroke: "#2f343c", strokeWidth: "2" },
  dome: { fill: "#2f343c" },
  rocks: { rx: 46, ry: 10, fill: "#8a7f78" },
} as const;

interface LighthouseSvgProps {
  readonly x: number;
  readonly y: number;
  readonly color: string | null;
  readonly glow: number;
}

/** A small lighthouse silhouette whose lamp shines `color` (or stays dark when null). */
export function LighthouseSvg({ x, y, color, glow }: LighthouseSvgProps) {
  const isLit = color !== null && glow > 0.05;
  const beam = { d: `M${x} ${y + 16} L${x + 150} ${y - 20} L${x + 150} ${y + 52} Z`, opacity: 0.28 * glow };
  const beamColor = color ?? HUE.gold;
  const lightBeam = isLit ? <Drawing.Path {...beam} fill={beamColor} /> : null;
  const lampFill = isLit ? (color ?? HUE.gold) : "#1e293b";
  const lampOpacity = isLit ? 0.5 + 0.5 * glow : 1;
  const towerPath = `M${x - 20} ${y + 150} L${x - 12} ${y + 30} L${x + 12} ${y + 30} L${x + 20} ${y + 150} Z`;
  const gallery = { x: x - 17, y: y + 24 };
  const lamp = { x: x - 11, y: y + 4 };
  const domePath = `M${x - 14} ${y + 4} Q${x} ${y - 14} ${x + 14} ${y + 4} Z`;
  const rocksCenterY = y + 154;
  return (
    <Drawing.Group>
      {lightBeam}
      <Drawing.Path d={towerPath} fill={HUE.white} />
      <Drawing.Rectangle {...gallery} {...LIGHTHOUSE_SVG.gallery} />
      <Drawing.Rectangle {...lamp} {...LIGHTHOUSE_SVG.lamp} fill={lampFill} opacity={lampOpacity} />
      <Drawing.Path d={domePath} {...LIGHTHOUSE_SVG.dome} />
      <Drawing.Ellipse cx={x} cy={rocksCenterY} {...LIGHTHOUSE_SVG.rocks} />
    </Drawing.Group>
  );
}
