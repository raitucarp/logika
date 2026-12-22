"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { PairsOrderScene } from "./PairsOrderScene";
import { PairsGridScene } from "./PairsGridScene";
import { PairsWordsScene } from "./PairsWordsScene";
import type { CssVariableStyle } from "@/lib/css-variables";
import { DARK_STAGE, FRAMES_PER_ACTION, HEADER_TONES, actionNumberAt } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const STAGE_STYLE: React.CSSProperties = {
  backgroundColor: "#0d161f",
  color: "#F6F0E4",
  fontFamily: "Georgia, serif",
  padding: "32px 42px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};
const ACTION_STYLE: React.CSSProperties = {
  position: "relative",
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 0,
};
const CAPTION_STYLE: CssVariableStyle = {
  position: "relative",
  textAlign: "center",
  fontSize: 19,
  color: "rgba(246,240,228,0.92)",
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};
const HEADING_STYLE: React.CSSProperties = { fontSize: 15, color: "#EBC163", marginBottom: 4, fontWeight: 700 };

/**
 * Three acts (330 frames): order matters → the product grid fills → tuples become words.
 * Captions are rendered as HTML under the drawing so their `$…$` math goes through KaTeX.
 */
export function PairsComposition({ scenes, sceneLabels, stageLabels: labels = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIndex = actionNumberAt(frame) - 1;
  const local = frame - sceneIndex * FRAMES_PER_ACTION;
  const active = pickScene(scenes, sceneLabels, sceneIndex);

  const headingBlock = active.heading ? (
    <Drawing.Panel style={HEADING_STYLE}>
      <RichMathText text={active.heading} />
    </Drawing.Panel>
  ) : null;
  const whenZero = () => <PairsOrderScene frame={local} labels={labels} />;
  const whenOne = () => <PairsGridScene frame={local} labels={labels} />;
  const otherwiseWordsScene = () => {
    const ladder = active.items ?? [];
    return <PairsWordsScene frame={local} labels={labels} ladder={ladder} />;
  };
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} {...HEADER_TONES.coral} />

      <Drawing.Panel style={ACTION_STYLE}>
        {match(sceneIndex).with(0, whenZero).with(1, whenOne).otherwise(otherwiseWordsScene)}
      </Drawing.Panel>

      <Drawing.Panel className={DARK_STAGE} style={CAPTION_STYLE}>
        {headingBlock}
        <RichMathText text={active.caption} />
      </Drawing.Panel>
    </AbsoluteFill>
  );
}
