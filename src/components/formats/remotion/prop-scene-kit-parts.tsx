"use client";

import { interpolate } from "remotion";

export type SceneTone = "base" | "gold" | "teal" | "coral";

export interface SceneArrow {
  readonly x: string;
  readonly y: string;
  /** Drawing progress 0 → 1. */
  readonly progress: number;
  readonly tone?: SceneTone;
  readonly isDashed?: boolean;
}

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 → 1 between two frames. */
export const grow = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], CLAMP);

export const TONE_HEX: Record<SceneTone, string> = {
  base: "#F6F0E4",
  gold: "#EBC163",
  teal: "#49B6C6",
  coral: "#F06449",
};
