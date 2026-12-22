"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { SvgMathText } from "./StageHeader";
import { STAGE_INK, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

/** The drawing area of an act that carries its own caption. */
export const DRAWN_ACTION_VIEW = "0 0 860 360";

/** An act that also needs the words of its scene: caption, heading, items. */
export interface SceneActionProps extends ActionProps {
  readonly active: AnimationSceneData;
}

const CAPTION = { x: "430", textAnchor: "middle", fill: STAGE_INK.cream } as const;

interface ActionCaptionProps {
  readonly text: string;
  readonly y: string;
  readonly fontSize: string;
}

/** The scene's caption, centred inside the drawing. */
export function ActionCaption({ text, y, fontSize }: ActionCaptionProps) {
  return (
    <Drawing.Text {...CAPTION} y={y} fontSize={fontSize}>
      <SvgMathText text={text} />
    </Drawing.Text>
  );
}
