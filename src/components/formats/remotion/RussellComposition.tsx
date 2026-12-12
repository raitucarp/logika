"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { GateScene, NestedMirrorScene, TwoBranchScene } from "./russell-scenes";

const SCENE_FRAMES = 110;

export function RussellComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);
  const props = { frame: local, active, t };

  const body = match(sceneIdx)
    .with(0, () => <NestedMirrorScene {...props} />)
    .with(1, () => <GateScene {...props} />)
    .otherwise(() => <TwoBranchScene {...props} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c121c", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#F06449" tagColor="#EBC163" tagBorder="rgba(235,193,99,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
        {active.heading && (
          <div style={{ fontSize: 20, color: "#EBC163" }}>
            <RichMathText text={active.heading} />
          </div>
        )}
        {body}
        <div style={{ fontSize: 19, textAlign: "center", color: "rgba(246,240,228,0.9)" }}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
