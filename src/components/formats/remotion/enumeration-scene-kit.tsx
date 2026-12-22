"use client";

import React from "react";
import { round } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

const MIST_DEFINITIONS = {
  leftGradient: { id: "enm-mist-l", x1: "0", x2: "1", y1: "0", y2: "0" },
  solidStart: { offset: "0", stopColor: "#0f1d1a", stopOpacity: "1" },
  clearEnd: { offset: "1", stopColor: "#0f1d1a", stopOpacity: "0" },
  rightGradient: { id: "enm-mist-r", x1: "0", x2: "1", y1: "0", y2: "0" },
  clearStart: { offset: "0", stopColor: "#0f1d1a", stopOpacity: "0" },
  solidEnd: { offset: "1", stopColor: "#0f1d1a", stopOpacity: "1" },
} as const;

/** Gradients for the misty ends of a gallery (put once per svg). */
export function MistDefinitions() {
  return (
    <Drawing.Definitions>
      <Drawing.LinearGradient {...MIST_DEFINITIONS.leftGradient}>
        <Drawing.GradientStop {...MIST_DEFINITIONS.solidStart} />
        <Drawing.GradientStop {...MIST_DEFINITIONS.clearEnd} />
      </Drawing.LinearGradient>
      <Drawing.LinearGradient {...MIST_DEFINITIONS.rightGradient}>
        <Drawing.GradientStop {...MIST_DEFINITIONS.clearStart} />
        <Drawing.GradientStop {...MIST_DEFINITIONS.solidEnd} />
      </Drawing.LinearGradient>
    </Drawing.Definitions>
  );
}

const RUNNER_SVG = {
  head: { cx: 0, cy: -30, r: 6, fill: "#B5835A" },
  body: { x: -6, y: -24, width: 12, height: 14, rx: "3", fill: "#2F6F8F" },
  legs: { d: "M-3 -10 l-3 10 M3 -10 l3 10", stroke: "#2B2B33", strokeWidth: "3" },
} as const;

interface RunnerSvgProps {
  readonly x: number;
  readonly y: number;
}

/** Tingang as a small figure standing at (x, y). */
export function RunnerSvg({ x, y }: RunnerSvgProps) {
  const runnerTransform = `translate(${round(x, 2)}, ${round(y, 2)})`;
  return (
    <Drawing.Group transform={runnerTransform}>
      <Drawing.Circle {...RUNNER_SVG.head} />
      <Drawing.Rectangle {...RUNNER_SVG.body} />
      <Drawing.Path {...RUNNER_SVG.legs} />
    </Drawing.Group>
  );
}
