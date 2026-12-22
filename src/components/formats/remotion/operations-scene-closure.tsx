"use client";

import React from "react";
import { map, split } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";
import { OPERATIONS_VIEW, memberIds } from "./operations-scene-unary";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const CLOSURE_SCENE = {
  rowBox: { x: -14, y: -26, width: 410, height: 36, rx: 12, fill: "rgba(15,23,42,0.6)", strokeOpacity: 0.5 },
  rowText: { fontSize: "18", fontWeight: "bold" },
  closureMap: { uniqueIdentifier: "ops-closure", x: 80, y: 30, width: 270, stampTone: "teal" },
} as const;

/** Babak 3: P = a → t → k → b grows P², P³ until P⁴ adds nothing; P⁺ is the union, P* adds the loops. */
export function ClosureScene({ frame, labels }: ActionProps) {
  const ids = memberIds(labels);
  const [first, second, third, fourth] = ids;
  const at = (x: string, y: string, progress: number, tone?: SceneTone, isDashed?: boolean): SceneArrow => ({
    x,
    y,
    progress,
    tone,
    isDashed,
  });
  const createLoopArrow = (x: string, index: number) =>
    at(x, x, grow(frame, 84 + index * 3, 94 + index * 3), "teal", true);
  const arrows: SceneArrow[] = [
    at(first, second, grow(frame, 2, 14)),
    at(second, third, grow(frame, 6, 18)),
    at(third, fourth, grow(frame, 10, 22)),
    at(first, third, grow(frame, 26, 38), "gold"),
    at(second, fourth, grow(frame, 30, 42), "gold"),
    at(first, fourth, grow(frame, 48, 60), "coral"),
    ...map(ids, createLoopArrow),
  ];
  const lines = split(labels.closureLines ?? "", ";");
  const tones: SceneTone[] = ["base", "gold", "coral", "base", "teal", "teal"];
  const starts = [8, 30, 52, 66, 74, 90];
  const shown = (index: number) => grow(frame, starts[index] ?? 90, (starts[index] ?? 90) + 10);
  const renderClosureLine = (line: string, index: number) => {
    const rowTransform = `translate(${440 + 10 * (1 - shown(index))}, ${58 + index * 44})`;
    const rowBoxStroke = TONE_HEX[tones[index] ?? "base"];
    const rowTextFill = TONE_HEX[tones[index] ?? "base"];
    return (
      <Drawing.Group key={line} opacity={shown(index)} transform={rowTransform}>
        <Drawing.Rectangle {...CLOSURE_SCENE.rowBox} stroke={rowBoxStroke} />
        <Drawing.Text fill={rowTextFill} {...CLOSURE_SCENE.rowText}>
          {line}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const closureLines = map(lines, renderClosureLine);
  const closureMapStampOpacity = grow(frame, 70, 80);
  return (
    <Drawing.Canvas viewBox={OPERATIONS_VIEW} style={FULL_SIZE}>
      <MiniGraph
        {...CLOSURE_SCENE.closureMap}
        ids={ids}
        arrows={arrows}
        title={labels.closureTitle}
        stamp={labels.closureStamp}
        stampOpacity={closureMapStampOpacity}
      />
      {closureLines}
    </Drawing.Canvas>
  );
}
