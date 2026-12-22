"use client";

import React from "react";
import { map, slice, join } from "lodash-es";
import type { PairingDrawer } from "@/data/schema/pairing-lab";
import { zigzag } from "../labs/pairing-math";
import { HUE, centreOf } from "./pairing-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

type Centre = ReturnType<typeof centreOf>;

const THREAD_SVG_THREAD = {
  fill: "none",
  stroke: HUE.thread,
  strokeWidth: "2.5",
  strokeLinejoin: "round",
  opacity: 0.85,
} as const;

const toThreadCommand = ({ centerX, centerY }: Centre, index: number) =>
  `${index === 0 ? "M" : "L"}${centerX} ${centerY + 12}`;

interface ThreadSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly path: PairingDrawer[];
  readonly progress: number;
}

/** The red counting thread through the drawers with codes 0, 1, …, upTo (partly drawn when `p` < 1). */
export function ThreadSvg({ x, y, cell, path, progress }: ThreadSvgProps) {
  const shown = Math.max(1, Math.ceil(path.length * progress));
  const createPoint = (drawer: PairingDrawer) => centreOf(x, y, cell, drawer);
  const points = map(slice(path, 0, shown), createPoint);
  const threadPath = join(map(points, toThreadCommand), " ");
  return <Drawing.Path d={threadPath} {...THREAD_SVG_THREAD} />;
}

/** Codes are written along the zig-zag; a drawer shows its code once the count has reached it. */
export const counted = (drawer: PairingDrawer, upTo: number) => zigzag(drawer) <= upTo;
