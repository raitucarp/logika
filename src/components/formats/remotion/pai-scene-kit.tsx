"use client";

import React from "react";
import { map } from "lodash-es";
import type { PaiDrawer } from "@/data/schema/pairing-lab";
import { zigzag } from "../labs/pai-math";
import { HUE, centreOf } from "./pai-scene-kit-parts";

const THREAD_SVG_THREAD = { fill: "none", stroke: HUE.thread, strokeWidth: "2.5", strokeLinejoin: "round", opacity: 0.85 } as const;

/** The red counting thread through the drawers with codes 0, 1, …, upTo (partly drawn when `p` < 1). */
export function ThreadSvg({
  x,
  y,
  cell,
  path,
  p,
}: {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly path: PaiDrawer[];
  readonly p: number;
}) {
  const shown = Math.max(1, Math.ceil(path.length * p));
  const pts = map(path.slice(0, shown), (q) => centreOf(x, y, cell, q));
  const d = map(pts, ({ cx, cy }, i) => `${i === 0 ? "M" : "L"}${cx} ${cy + 12}`).join(" ");
  return <path d={d} {...THREAD_SVG_THREAD} />;
}

/** Codes are written along the zig-zag; a drawer shows its code once the count has reached it. */
export const counted = (p: PaiDrawer, upTo: number) => zigzag(p) <= upTo;
