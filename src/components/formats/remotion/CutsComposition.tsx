"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { GaugeScene } from "./cut-scene-gauge";
import { FloodsScene } from "./cut-scene-floods";
import { OpsScene } from "./cut-scene-ops";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) at Lake Limboto: the water line cuts Nenek Hadija's post at √2 and no submerged notch is
 * the highest; the union of the floods is the highest flood, and the endless run towards √2 has the cut √2 as its
 * union; cuts add mark by mark, and the post's mirror image in the lake is −α.
 */
export function CutsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <GaugeScene frame={local} t={t} />)
    .with(1, () => <FloodsScene frame={local} t={t} />)
    .otherwise(() => <OpsScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#13191B", color: "#F3EEE2", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#5FD0BE" tagBorder="rgba(95,208,190,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#1d2a2c", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
        {active.heading && (
          <div style={{ fontSize: 19, color: "#EBC163" }}>
            <RichMathText text={active.heading} />
          </div>
        )}
        <div style={{ width: "100%", flex: 1, minHeight: 0 }}>{body}</div>
        <div style={{ fontSize: 18, textAlign: "center", color: "rgba(243,238,226,0.9)" }}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
