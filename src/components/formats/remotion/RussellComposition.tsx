"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { GateScene, TwoBranchScene } from "./russell-scenes";
import { NestedMirrorScene } from "./russell-scenes-parts";
import type { CssVariableStyle } from "@/lib/css-variables";
import { DARK_STAGE, FRAMES_PER_ACTION, HEADER_TONES, actionNumberAt } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const STAGE_STYLE: React.CSSProperties = {
  backgroundColor: "#0c121c",
  color: "#F6F0E4",
  fontFamily: "Georgia, serif",
  padding: "32px 42px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};
const ACTION_STYLE: CssVariableStyle = {
  position: "relative",
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};
const HEADING_STYLE: React.CSSProperties = { fontSize: 20, color: "#EBC163" };
const CAPTION_STYLE: React.CSSProperties = { fontSize: 19, textAlign: "center", color: "rgba(246,240,228,0.9)" };

export function RussellComposition({ scenes, sceneLabels, stageLabels: labels = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIndex = actionNumberAt(frame) - 1;
  const local = frame - sceneIndex * FRAMES_PER_ACTION;
  const active = pickScene(scenes, sceneLabels, sceneIndex);
  const props = { frame: local, active, labels };
  const whenZero = () => <NestedMirrorScene {...props} />;
  const whenOne = () => <GateScene {...props} />;
  const otherwiseBody = () => <TwoBranchScene {...props} />;

  const body = match(sceneIndex).with(0, whenZero).with(1, whenOne).otherwise(otherwiseBody);

  const headingBlock = active.heading ? (
    <Drawing.Panel style={HEADING_STYLE}>
      <RichMathText text={active.heading} />
    </Drawing.Panel>
  ) : null;
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} {...HEADER_TONES.coral} />
      <Drawing.Panel className={DARK_STAGE} style={ACTION_STYLE}>
        {headingBlock}
        {body}
        <Drawing.Panel style={CAPTION_STYLE}>
          <RichMathText text={active.caption} />
        </Drawing.Panel>
      </Drawing.Panel>
    </AbsoluteFill>
  );
}
