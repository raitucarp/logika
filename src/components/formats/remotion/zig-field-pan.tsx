"use client";

import { BRINE_LOOK, NO_RING, PAN_MARGIN, PAN_TEXT_LOOK, RING_WIDTH, SALT_LOOK } from "./zig-field-parts";
import * as Drawing from "@/components/ui/Drawing";

/** One pan's look in a scene: its salt (0 = brine, 1 = white crust), its text, and an optional ring. */
export interface PanLook {
  readonly salt: number;
  readonly text?: string;
  /** Text opacity; defaults to the salt. */
  readonly textOpacity?: number;
  readonly ring?: string;
}

interface PanSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly fontSize: number;
  readonly look: PanLook;
}

/** The pan's text, when it has one, as visible as its salt unless told otherwise. */
function PanText({ x, y, cell, fontSize, look: { salt, text, textOpacity } }: PanSvgProps) {
  if (!text) return null;
  const centerX = x + cell / 2;
  const baseline = y + cell / 2 + fontSize / 3;
  const opacity = textOpacity ?? salt;
  return (
    <text x={centerX} y={baseline} {...PAN_TEXT_LOOK} fontSize={fontSize} opacity={opacity}>
      {text}
    </text>
  );
}

/** One pan: brine below, its salt crust above, with an optional ring. */
export function PanSvg(panProps: PanSvgProps) {
  const {
    x,
    y,
    cell,
    look: { salt, ring },
  } = panProps;
  const size = cell - 2 * PAN_MARGIN;
  const panBox = { x: x + PAN_MARGIN, y: y + PAN_MARGIN, width: size, height: size };
  const ringColor = ring ?? NO_RING;
  const ringWidth = ring ? RING_WIDTH : 0;
  return (
    <Drawing.Group>
      <Drawing.Rectangle {...panBox} {...BRINE_LOOK} />
      <Drawing.Rectangle {...panBox} {...SALT_LOOK} opacity={salt} stroke={ringColor} strokeWidth={ringWidth} />
      <PanText {...panProps} />
    </Drawing.Group>
  );
}
