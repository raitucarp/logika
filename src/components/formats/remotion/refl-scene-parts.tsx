"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export interface ReflSceneProps {
  frame: number;
  active: AnimationSceneData;
  t: Record<string, string>;
}

export const STAGE: React.CSSProperties = { position: "relative", width: 860, height: 330 };
export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const CORAL = "#F06449";
export const TEAL = "#49B6C6";
export const GOLD = "#EBC163";
export const CREAM = "#F6F0E4";

interface ChipProps {
  text: string;
  x: number;
  y: number;
  color: string;
  opacity?: number;
  fill?: string;
  size?: number;
}

/** A rounded token centred on (x, y); its text goes through the inline math renderer. */
export function Chip({ text, x, y, color, opacity = 1, fill = "rgba(15,23,42,0.85)", size = 22 }: ChipProps) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", opacity, padding: "8px 16px", borderRadius: 14, border: `2px solid ${color}`, background: fill, fontSize: size, fontWeight: 700, whiteSpace: "nowrap" }}>
      <RichMathText text={text} />
    </div>
  );
}

export function Label({ text, x, y, color = CREAM, size = 20 }: { text: string; x: number; y: number; color?: string; size?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", color, fontSize: size, fontWeight: 700, whiteSpace: "nowrap" }}>
      <RichMathText text={text} />
    </div>
  );
}

/** A stamped verdict that scales in. */
export function Stamp({ text, x, y, amount, color = CORAL }: { text: string; x: number; y: number; amount: number; color?: string }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + amount * 0.2})`, opacity: amount, padding: "6px 18px", borderRadius: 12, border: `3px solid ${color}`, color, background: "rgba(12,18,28,0.85)", fontSize: 24, fontWeight: 800, whiteSpace: "nowrap" }}>
      <RichMathText text={text} />
    </div>
  );
}
