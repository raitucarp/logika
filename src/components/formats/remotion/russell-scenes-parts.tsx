"use client";

import React from "react";
import { interpolate } from "remotion";
import { clamp, times, map } from "lodash-es";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export interface RussellSceneProps {
  readonly frame: number;
  readonly active: AnimationSceneData;
  readonly labels: StageLabels;
}

export const STAGE: React.CSSProperties = { position: "relative", width: 860, height: 330 };

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

interface ChipProps {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly opacity?: number;
}

export function Chip({ text, x, y, color, opacity = 1 }: ChipProps) {
  const chipStyle: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: "translate(-50%, -50%)",
    opacity,
    padding: "8px 16px",
    borderRadius: 999,
    border: `2px solid ${color}`,
    background: "rgba(15,23,42,0.85)",
    fontSize: 22,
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

export function Label({ text, x, y, color = "#F6F0E4", size = 22 }: LabelProps) {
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

const FRAME_STYLE: React.CSSProperties = {
  position: "absolute",
  left: 30,
  top: 50,
  width: 360,
  height: 230,
  borderRadius: 32,
  border: "3px solid #49B6C6",
  background: "rgba(73,182,198,0.10)",
};

const MIRROR_SVG_STYLE: React.CSSProperties = { position: "absolute", left: 440, top: 0, width: 400, height: 330 };

const NESTED_MIRROR_SCENE = {
  nestedChip: { color: "#EBC163" },
  mirrorRing: { cy: 170, fill: "none" },
  nestedText: { x: 210, y: 12, color: "#49B6C6" },
  mirrorCanvas: { viewBox: "0 0 400 330", style: MIRROR_SVG_STYLE },
  mirrorText: { x: 640, y: 8, color: "#F06449" },
  questionText: { x: 640, y: 150, size: 26 },
} as const;

/** Babak 1: sets hold sets; a mirror set seems to hold itself. */
export function NestedMirrorScene({ frame, active, labels }: RussellSceneProps) {
  const chips = active.items ?? [];
  const renderMirrorChip = (chip: string, index: number) => {
    const nestedChip = {
      x: 110 + (index % 2) * 170,
      y: 110 + Math.floor(index / 2) * 90,
      opacity: clamp((frame - 8 - index * 14) / 12, 0, 1),
    };
    return <Chip key={chip} text={chip} {...nestedChip} {...NESTED_MIRROR_SCENE.nestedChip} />;
  };
  const mirrorChips = map(chips, renderMirrorChip);
  const renderMirrorRing = (index: number) => {
    const ringStroke = index % 2 === 0 ? "#F06449" : "#EBC163";
    const mirrorRing = {
      cx: 200 + Math.sin(frame / 18 + index) * index * 3,
      r: 130 * Math.pow(0.74, index),
      strokeWidth: 3 - index * 0.3,
      opacity: interpolate(frame, [30 + index * 6, 44 + index * 6], [0, 1 - index * 0.1], CLAMP),
    };
    return <Drawing.Circle key={index} {...mirrorRing} {...NESTED_MIRROR_SCENE.mirrorRing} stroke={ringStroke} />;
  };
  const mirrorRings = times(7, renderMirrorRing);
  const nestedTextText = labels.nestedTitle ?? "";
  const mirrorTextText = labels.mirrorSet ?? "";
  const questionTextText = labels.selfQuestion ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Panel style={FRAME_STYLE} />
      <Label text={nestedTextText} {...NESTED_MIRROR_SCENE.nestedText} />
      {mirrorChips}
      <Drawing.Canvas {...NESTED_MIRROR_SCENE.mirrorCanvas}>{mirrorRings}</Drawing.Canvas>
      <Label text={mirrorTextText} {...NESTED_MIRROR_SCENE.mirrorText} />
      <Label text={questionTextText} {...NESTED_MIRROR_SCENE.questionText} />
    </Drawing.Panel>
  );
}
