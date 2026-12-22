"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import type { StageLabels } from "./stage-kit";
import { STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export interface ReflexiveSceneProps {
  readonly frame: number;
  readonly active: AnimationSceneData;
  readonly labels: StageLabels;
}

export const STAGE: React.CSSProperties = { position: "relative", width: 860, height: 330 };
export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const CORAL = STAGE_INK.coral;
export const TEAL = STAGE_INK.teal;
export const GOLD = STAGE_INK.gold;
export const CREAM = STAGE_INK.cream;

interface ChipProps {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly opacity?: number;
  readonly fill?: string;
  readonly size?: number;
}

/** A rounded token centred on (x, y); its text goes through the inline math renderer. */
export function Chip({ text, x, y, color, opacity = 1, fill = "rgba(15,23,42,0.85)", size = 22 }: ChipProps) {
  const chipStyle: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: "translate(-50%, -50%)",
    opacity,
    padding: "8px 16px",
    borderRadius: 14,
    border: `2px solid ${color}`,
    background: fill,
    fontSize: size,
    fontWeight: 700,
    whiteSpace: "nowrap",
  };
  return (
    <Drawing.Panel style={chipStyle}>
      <RichMathText text={text} />
    </Drawing.Panel>
  );
}

interface LabelProps {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly color?: string;
  readonly size?: number;
}

export function Label({ text, x, y, color = CREAM, size = 20 }: LabelProps) {
  const labelStyle: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: "translateX(-50%)",
    color,
    fontSize: size,
    fontWeight: 700,
    whiteSpace: "nowrap",
  };
  return (
    <Drawing.Panel style={labelStyle}>
      <RichMathText text={text} />
    </Drawing.Panel>
  );
}

interface StampProps {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly amount: number;
  readonly color?: string;
}

/** A stamped verdict that scales in. */
export function Stamp({ text, x, y, amount, color = CORAL }: StampProps) {
  const stampStyle: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: `translate(-50%, -50%) scale(${0.8 + amount * 0.2})`,
    opacity: amount,
    padding: "6px 18px",
    borderRadius: 12,
    border: `3px solid ${color}`,
    color,
    background: "rgba(12,18,28,0.85)",
    fontSize: 24,
    fontWeight: 800,
    whiteSpace: "nowrap",
  };
  return (
    <Drawing.Panel style={stampStyle}>
      <RichMathText text={text} />
    </Drawing.Panel>
  );
}
