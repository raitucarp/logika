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
import type { CssVarStyle } from "@/lib/css-vars";

const SCENE_FRAMES = 110;

const STAGE_STYLE: React.CSSProperties = {
  backgroundColor: "#0d161f",
  color: "#F6F0E4",
  fontFamily: "Georgia, serif",
  padding: "32px 42px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};
const ACT_STYLE: React.CSSProperties = { position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0 };
const CAPTION_STYLE: CssVarStyle = {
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
export function PairsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const headingBlock = active.heading ? (
    <div style={HEADING_STYLE}>
      <RichMathText text={active.heading} />
    </div>
  ) : null;
  return (
    <AbsoluteFill
      style={STAGE_STYLE}
    >
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#F06449" tagColor="#EBC163" tagBorder="rgba(235,193,99,0.3)" />

      <div style={ACT_STYLE}>
        {match(sceneIdx)
          .with(0, () => <PairsOrderScene frame={local} t={t} />)
          .with(1, () => <PairsGridScene frame={local} t={t} />)
          .otherwise(() => <PairsWordsScene frame={local} t={t} ladder={active.items ?? []} />)}
      </div>

      <div
        className="dark"
        style={CAPTION_STYLE}
      >
        {headingBlock}
        <RichMathText text={active.caption} />
      </div>
    </AbsoluteFill>
  );
}
