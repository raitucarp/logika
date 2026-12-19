"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { SvgMathText } from "./StageHeader";
import { STAGE_INK, type ActProps } from "./stage-kit";

/** The drawing area of an act that carries its own caption. */
export const DRAWN_ACT_VIEW = "0 0 860 360";

/** An act that also needs the words of its scene: caption, heading, items. */
export interface SceneActProps extends ActProps {
  readonly active: AnimationSceneData;
}

const CAPTION = { x: "430", textAnchor: "middle", fill: STAGE_INK.cream } as const;

interface ActCaptionProps {
  readonly text: string;
  readonly y: string;
  readonly fontSize: string;
}

/** The scene's caption, centred inside the drawing. */
export function ActCaption({ text, y, fontSize }: ActCaptionProps) {
  return (
    <text {...CAPTION} y={y} fontSize={fontSize}>
      <SvgMathText text={text} />
    </text>
  );
}
