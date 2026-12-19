"use client";

import { filter, indexOf, map, split, trim, zip } from "lodash-es";
import type { StageLabels } from "./stage-kit";

export const PTL_VIEW = "0 0 880 330";

export const HUE = {
  night: "#0f2433",
  page: "#F4ECD8",
  line: "rgba(90,70,40,0.35)",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  white: "#F2EFE8",
  chalk: "#1F5C6E",
};

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

/** The running example, read from the stage labels: signals (with lantern colours), replies and the book f ("-" = dark). */
export function exampleOf(t: StageLabels) {
  const signals = list(t.signals, "p,m,h,k,j");
  const replies = list(t.replies, "a,b,s,t");
  const colors = list(t.colors, "#F2EFE8,#E5533D,#3FBF7F,#F2C14E,#F08A3C");
  const values = list(t.values, "a,b,s,-,-");
  const book = filter(
    map(zip(signals, values), ([x, y]) => ({ x: x ?? "", y: y ?? "-" })),
    ({ y }) => y !== "-",
  );
  const colorOf = (x: string) => colors[indexOf(signals, x)] ?? HUE.gold;
  return { signals, replies, book, colorOf };
}

export interface SceneEntry {
  readonly x: string;
  readonly y: string;
  /** Appearance 0 → 1. */
  readonly p: number;
  readonly tone?: "chalk" | "warn" | "gold";
}
