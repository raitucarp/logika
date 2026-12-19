"use client";

import React from "react";
import { round } from "lodash-es";

const MIST_DEFS = {
  leftGradient: { id: "enm-mist-l", x1: "0", x2: "1", y1: "0", y2: "0" },
  solidStart: { offset: "0", stopColor: "#0f1d1a", stopOpacity: "1" },
  clearEnd: { offset: "1", stopColor: "#0f1d1a", stopOpacity: "0" },
  rightGradient: { id: "enm-mist-r", x1: "0", x2: "1", y1: "0", y2: "0" },
  clearStart: { offset: "0", stopColor: "#0f1d1a", stopOpacity: "0" },
  solidEnd: { offset: "1", stopColor: "#0f1d1a", stopOpacity: "1" },
} as const;

/** Gradients for the misty ends of a gallery (put once per svg). */
export function MistDefs() {
  return (
    <defs>
      <linearGradient {...MIST_DEFS.leftGradient}>
        <stop {...MIST_DEFS.solidStart} />
        <stop {...MIST_DEFS.clearEnd} />
      </linearGradient>
      <linearGradient {...MIST_DEFS.rightGradient}>
        <stop {...MIST_DEFS.clearStart} />
        <stop {...MIST_DEFS.solidEnd} />
      </linearGradient>
    </defs>
  );
}

const RUNNER_SVG = {
  head: { cx: 0, cy: -30, r: 6, fill: "#B5835A" },
  body: { x: -6, y: -24, width: 12, height: 14, rx: "3", fill: "#2F6F8F" },
  legs: { d: "M-3 -10 l-3 10 M3 -10 l3 10", stroke: "#2B2B33", strokeWidth: "3" },
} as const;

/** Tingang as a small figure standing at (x, y). */
export function RunnerSvg({ x, y }: { readonly x: number; readonly y: number }) {
  const runnerTransform = `translate(${round(x, 2)}, ${round(y, 2)})`;
  return (
    <g transform={runnerTransform}>
      <circle {...RUNNER_SVG.head} />
      <rect {...RUNNER_SVG.body} />
      <path {...RUNNER_SVG.legs} />
    </g>
  );
}
