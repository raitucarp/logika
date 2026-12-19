"use client";

import React, { createElement, type ComponentType, type CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CssVarStyle } from "@/lib/css-vars";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { DARK_STAGE, FRAMES_PER_ACT, actNumberAt, type ActProps } from "./stage-kit";

const HEADING_STYLE: CSSProperties = { fontSize: 19, color: "#EBC163" };
const ACT_STYLE: CSSProperties = { width: "100%", flex: 1, minHeight: 0 };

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

interface ThreeActStageProps extends CompositionProps {
  readonly palette: StagePalette;
  readonly acts: readonly [ComponentType<ActProps>, ComponentType<ActProps>, ComponentType<ActProps>];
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

const actAreaStyleOf = ({ elevated = "#13202e" }: StagePalette): CssVarStyle => ({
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

function ActHeading({ heading }: { readonly heading?: string }) {
  if (!heading) return null;
  return (
    <div style={HEADING_STYLE}>
      <RichMathText text={heading} />
    </div>
  );
}

/** A three-act animation (330 frames): header, the act's heading, the act itself, and its caption. */
export function ThreeActStage({ scenes, sceneLabels, stageLabels = {}, palette, acts }: ThreeActStageProps) {
  const frame = useCurrentFrame();
  const actIdx = actNumberAt(frame) - 1;
  const { badge, formulaTag, heading, caption } = pickScene(scenes, sceneLabels, actIdx);
  const { tag = "#49B6C6", tagBorder = "rgba(73,182,198,0.3)", caption: captionColor = "rgba(246,240,228,0.9)" } = palette;
  const captionStyle: CSSProperties = { fontSize: 18, textAlign: "center", color: captionColor };
  const act = createElement(acts[actIdx], { frame: frame - actIdx * FRAMES_PER_ACT, t: stageLabels });

  return (
    <AbsoluteFill style={stageStyleOf(palette)}>
      <StageBackdropSvg />
      <StageHeader badge={badge} formulaTag={formulaTag} badgeColor={palette.badge} tagColor={tag} tagBorder={tagBorder} />
      <div className={DARK_STAGE} style={actAreaStyleOf(palette)}>
        <ActHeading heading={heading} />
        <div style={ACT_STYLE}>{act}</div>
        <div style={captionStyle}>
          <RichMathText text={caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
