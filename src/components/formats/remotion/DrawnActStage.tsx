"use client";

import React, { createElement, type ComponentType, type CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import type { SceneActProps } from "./drawn-act-kit";
import { FRAMES_PER_ACT, STAGE_INK, actNumberAt } from "./stage-kit";

const ACT_AREA_STYLE: CSSProperties = { position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };

const stageStyleOf = (background: string): CSSProperties => ({
  backgroundColor: background,
  color: STAGE_INK.cream,
  fontFamily: "Georgia, serif",
  padding: "32px 42px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
});

interface HeaderTone {
  readonly badgeColor: string;
  readonly tagColor: string;
  readonly tagBorder: string;
}

interface DrawnActStageProps extends CompositionProps {
  readonly background: string;
  /** Left out, the header keeps its own colours. */
  readonly headerTone?: HeaderTone;
  readonly acts: readonly [ComponentType<SceneActProps>, ComponentType<SceneActProps>, ComponentType<SceneActProps>];
}

/** A three-act animation whose acts draw their own heading and caption: only the header stands outside them. */
export function DrawnActStage({ scenes, sceneLabels, stageLabels = {}, background, headerTone, acts }: DrawnActStageProps) {
  const frame = useCurrentFrame();
  const actIdx = actNumberAt(frame) - 1;
  const active = pickScene(scenes, sceneLabels, actIdx);
  const act = createElement(acts[actIdx], { frame: frame - actIdx * FRAMES_PER_ACT, active, t: stageLabels });

  return (
    <AbsoluteFill style={stageStyleOf(background)}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} {...headerTone} />
      <div style={ACT_AREA_STYLE}>{act}</div>
    </AbsoluteFill>
  );
}
