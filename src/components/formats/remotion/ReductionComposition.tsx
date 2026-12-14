"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { PatternScene } from "./red-scene-pattern";
import { ReadingScene } from "./red-scene-reading";
import { DiagonalScene } from "./red-scene-diagonal";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) on the Kapuas bank the night before Lebaran: a set of positive integers is
 * played as a firing pattern (f(Z), with n firing iff n ∈ Z); a pattern is read back into its set, so f is
 * surjective; and a supposed list of all sets, fired row by row, misses the flipped diagonal pattern.
 */
export function ReductionComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <PatternScene frame={local} t={t} />)
    .with(1, () => <ReadingScene frame={local} t={t} />)
    .otherwise(() => <DiagonalScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F1A30", color: "#F3EAD8", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#1d2a44", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
        {active.heading && (
          <div style={{ fontSize: 19, color: "#EBC163" }}>
            <RichMathText text={active.heading} />
          </div>
        )}
        <div style={{ width: "100%", flex: 1, minHeight: 0 }}>{body}</div>
        <div style={{ fontSize: 18, textAlign: "center", color: "rgba(243,234,216,0.9)" }}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
