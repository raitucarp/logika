"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { TuneScene } from "./cau-scene-tune";
import { SameScene } from "./cau-scene-same";
import { BisectScene } from "./cau-scene-bisect";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in Bapa Lodo's sasando workshop on Rote: tunings that hone in (1; 1,4; 1,41; …) and one
 * that never does (0, 1, 0, 1, …); three tunings of one note whose differences tend to 0, so they are one class,
 * one real number; and Ita's halving from above and below, which closes in on the least upper bound √2.
 */
export function CauchyComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <TuneScene frame={local} t={t} />)
    .with(1, () => <SameScene frame={local} t={t} />)
    .otherwise(() => <BisectScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1D1A14", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#332a1c", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
