"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { RulerScene } from "./rln-scene-ruler";
import { SquaresScene } from "./rln-scene-squares";
import { GapScene } from "./rln-scene-gap";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) at a tongkonan under construction in Toraja: the diagonal of a square panel never lands
 * on a mark of Ambe Tandi's bamboo ruler; Tennenbaum's two panels on a square floor descend (7, 5) → (3, 2) →
 * (1, 1) and must stop, so m² = 2n² is impossible; and the fractions below √2 have upper bounds but no least one.
 */
export function RealLineComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <RulerScene frame={local} t={t} />)
    .with(1, () => <SquaresScene frame={local} t={t} />)
    .otherwise(() => <GapScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1712", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#33251a", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
