"use client";

import React from "react";
import { round } from "lodash-es";
import { HUE } from "./integer-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const SLIP_SVG = {
  paper: { width: 92, height: 34, rx: 6, fill: HUE.paper, strokeWidth: "3" },
  slipText: { textAnchor: "middle", fontSize: "19", fontWeight: "bold", fill: HUE.night },
} as const;

interface SlipSvgProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly opacity?: number;
  readonly isGlowing?: boolean;
}

/** A paper slip with ⟨masuk, keluar⟩ written on it. */
export function SlipSvg({ x, y, text, opacity = 1, isGlowing = false }: SlipSvgProps) {
  const slipStroke = isGlowing ? HUE.gold : "none";
  const slipOpacity = round(opacity, 2);
  const paper = { x: x - 46, y: y - 17 };
  const slipTextY = y + 7;
  return (
    <Drawing.Group opacity={slipOpacity}>
      <Drawing.Rectangle {...paper} {...SLIP_SVG.paper} stroke={slipStroke} />
      <Drawing.Text x={x} y={slipTextY} {...SLIP_SVG.slipText}>
        {text}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const BOX_SVG = {
  halo: { width: 132, height: 78, rx: 12, fill: "none", stroke: HUE.gold, strokeWidth: "3" },
  plate: { width: 92, height: 24, rx: 4, fill: HUE.night, opacity: 0.75 },
  labelText: { textAnchor: "middle", fontSize: "17", fontWeight: "bold", fill: HUE.gold },
} as const;

interface BoxSvgProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly glow?: number;
}

/** One of Mbah Sumi's balance boxes: an open wooden box with its name painted on the front. */
export function BoxSvg({ x, y, label, glow = 0 }: BoxSvgProps) {
  const halo = { x: x - 66, y: y - 36, opacity: round(glow, 2) };
  const glowFrame = glow > 0 ? <Drawing.Rectangle {...halo} {...BOX_SVG.halo} /> : null;
  const bodyPath = `M${x - 58} ${y - 24} L${x + 58} ${y - 24} L${x + 52} ${y + 34} L${x - 52} ${y + 34} Z`;
  const plate = { x: x - 46, y: y - 2 };
  const labelTextY = y + 16;
  return (
    <Drawing.Group>
      {glowFrame}
      <Drawing.Path d={bodyPath} fill={HUE.wood} />
      <Drawing.Rectangle {...plate} {...BOX_SVG.plate} />
      <Drawing.Text x={x} y={labelTextY} {...BOX_SVG.labelText}>
        {label}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const LINE_LINE_TEXT = { fontWeight: "bold" } as const;

interface LineProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly size?: number;
  readonly color?: string;
  readonly anchor?: "start" | "middle" | "end";
  readonly opacity?: number;
}

/** A plain text line, faded in by `opacity`. */
export function Line({ x, y, text, size = 17, color = HUE.ink, anchor = "middle", opacity = 1 }: LineProps) {
  if (opacity <= 0) return null;
  const lineTextOpacity = round(opacity, 2);
  return (
    <Drawing.Text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      {...LINE_LINE_TEXT}
      fill={color}
      opacity={lineTextOpacity}
    >
      {text}
    </Drawing.Text>
  );
}
