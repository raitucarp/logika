"use client";

import React, { createElement, type ComponentType, type CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import type { SceneActionProps } from "./drawn-act-kit";
import { FRAMES_PER_ACTION, STAGE_INK, actionNumberAt } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const ACTION_AREA_STYLE: CSSProperties = {
  position: "relative",
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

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

interface DrawnActionStageProps extends CompositionProps {
  readonly background: string;
  /** Left out, the header keeps its own colours. */
  readonly headerTone?: HeaderTone;
  readonly acts: readonly [
    ComponentType<SceneActionProps>,
    ComponentType<SceneActionProps>,
    ComponentType<SceneActionProps>,
  ];
}

/** A three-act animation whose acts draw their own heading and caption: only the header stands outside them. */
export function DrawnActionStage({
  scenes,
  sceneLabels,
  stageLabels = {},
  background,
  headerTone,
  acts,
}: DrawnActionStageProps) {
  const frame = useCurrentFrame();
  const actionIndex = actionNumberAt(frame) - 1;
  const active = pickScene(scenes, sceneLabels, actionIndex);
  const action = createElement(acts[actionIndex], {
    frame: frame - actionIndex * FRAMES_PER_ACTION,
    active,
    labels: stageLabels,
  });

  return (
    <AbsoluteFill style={stageStyleOf(background)}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} {...headerTone} />
      <Drawing.Panel style={ACTION_AREA_STYLE}>{action}</Drawing.Panel>
    </AbsoluteFill>
  );
}
