"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { RollScene } from "./enm-scene-roll";
import { BueScene } from "./enm-scene-bue";
import { HopScene } from "./enm-scene-hop";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) at the endless longhouse on the Kahayan: every family of ℤ⁺ and of ℕ gets a finite
 * turn; Bue Itak's two orders fail (no first turn; even doors after infinitely many odd ones); then Tingang
 * hops across the staircase, 0, 1, −1, 2, −2, …, and the integers ℤ are enumerated too.
 */
export function EnumerationComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <RollScene frame={local} t={t} />)
    .with(1, () => <BueScene frame={local} t={t} />)
    .otherwise(() => <HopScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f1d1a", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#16261f", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
        {active.heading && (
          <div style={{ fontSize: 19, color: "#EBC163" }}>
            <RichMathText text={active.heading} />
          </div>
        )}
        <div style={{ width: "100%", flex: 1, minHeight: 0 }}>{body}</div>
        <div style={{ fontSize: 18, textAlign: "center", color: "rgba(246,240,228,0.9)" }}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
