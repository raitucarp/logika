"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { TwoEncodingsScene } from "./refl-scene-encodings";
import { MembershipBagScene } from "./refl-scene-membership";
import { SentenceScene } from "./refl-scene-sentence";
import type { CssVarStyle } from "@/lib/css-vars";

const SCENE_FRAMES = 110;

const STAGE_STYLE: React.CSSProperties = { backgroundColor: "#0e141d", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const ACT_STYLE: CssVarStyle = { position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" };
const HEADING_STYLE: React.CSSProperties = { fontSize: 19, color: "#EBC163" };
const CAPTION_STYLE: React.CSSProperties = { fontSize: 18, textAlign: "center", color: "rgba(246,240,228,0.9)" };

/**
 * Three acts (330 frames), one per objection to "a relation IS a set": two equally good pair
 * encodings, membership as a set, and a row of names that is not yet a sentence.
 */
export function ReflectionsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);
  const props = { frame: local, active, t };

  const body = match(sceneIdx)
    .with(0, () => <TwoEncodingsScene {...props} />)
    .with(1, () => <MembershipBagScene {...props} />)
    .otherwise(() => <SentenceScene {...props} />);

  const headingBlock = active.heading ? (
    <div style={HEADING_STYLE}>
      <RichMathText text={active.heading} />
    </div>
  ) : null;
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={ACT_STYLE}>
        {headingBlock}
        {body}
        <div style={CAPTION_STYLE}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
