"use client";

import React, { createElement, type ComponentType, type CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CssVariableStyle } from "@/lib/css-variables";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { DARK_STAGE, FRAMES_PER_ACTION, actionNumberAt, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const HEADING_STYLE: CSSProperties = { fontSize: 19, color: "#EBC163" };
const ACTION_STYLE: CSSProperties = { width: "100%", flex: 1, minHeight: 0 };

/** The colours that set one topic's stage apart; those left out keep the shared look. */
export interface StagePalette {
  readonly background: string;
  readonly ink?: string;
  readonly badge?: string;
  readonly tag?: string;
  readonly tagBorder?: string;
  readonly elevated?: string;
  readonly caption?: string;
}

interface ThreeActionStageProps extends CompositionProps {
  readonly palette: StagePalette;
  readonly acts: readonly [ComponentType<ActionProps>, ComponentType<ActionProps>, ComponentType<ActionProps>];
}

const stageStyleOf = ({ background, ink = "#F6F0E4" }: StagePalette): CSSProperties => ({
  backgroundColor: background,
  color: ink,
  fontFamily: "Georgia, serif",
  padding: "30px 42px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
});

const actionAreaStyleOf = ({ elevated = "#13202e" }: StagePalette): CssVariableStyle => ({
  position: "relative",
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  minHeight: 0,
  "--bg-elevated": elevated,
  "--border-hairline": "rgba(148,163,184,0.22)",
});

interface ActionHeadingProps {
  readonly heading?: string;
}

function ActionHeading({ heading }: ActionHeadingProps) {
  if (!heading) return null;
  return (
    <div style={HEADING_STYLE}>
      <RichMathText text={heading} />
    </div>
  );
}

/** A three-act animation (330 frames): header, the act's heading, the act itself, and its caption. */
export function ThreeActionStage({ scenes, sceneLabels, stageLabels = {}, palette, acts }: ThreeActionStageProps) {
  const frame = useCurrentFrame();
  const actionIndex = actionNumberAt(frame) - 1;
  const { badge, formulaTag, heading, caption } = pickScene(scenes, sceneLabels, actionIndex);
  const {
    tag = "#49B6C6",
    tagBorder = "rgba(73,182,198,0.3)",
    caption: captionColor = "rgba(246,240,228,0.9)",
  } = palette;
  const captionStyle: CSSProperties = { fontSize: 18, textAlign: "center", color: captionColor };
  const action = createElement(acts[actionIndex], {
    frame: frame - actionIndex * FRAMES_PER_ACTION,
    labels: stageLabels,
  });

  return (
    <AbsoluteFill style={stageStyleOf(palette)}>
      <StageBackdropSvg />
      <StageHeader
        badge={badge}
        formulaTag={formulaTag}
        badgeColor={palette.badge}
        tagColor={tag}
        tagBorder={tagBorder}
      />
      <Drawing.Panel className={DARK_STAGE} style={actionAreaStyleOf(palette)}>
        <ActionHeading heading={heading} />
        <Drawing.Panel style={ACTION_STYLE}>{action}</Drawing.Panel>
        <Drawing.Panel style={captionStyle}>
          <RichMathText text={caption} />
        </Drawing.Panel>
      </Drawing.Panel>
    </AbsoluteFill>
  );
}
