"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { BookScene } from "./dgn-scene-book";
import { FlipScene } from "./dgn-scene-flip";
import { EscapeScene } from "./dgn-scene-escape";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in Oma Tine's kolintang sanggar in Tomohon: Rio opens the songbook he claims holds
 * every "lagu ketuk"; Oma reads its diagonal and plays it flipped, s̄(n) = 1 − s_n(n); and the tune parts from
 * song k at beat k for every k, so it is on no page; read as struck beats, it is the set Z̄ = {n : n ∉ Z_n}.
 */
export function DiagonalComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <BookScene frame={local} t={t} />)
    .with(1, () => <FlipScene frame={local} t={t} />)
    .otherwise(() => <EscapeScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#16202b", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#1d2a36", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
