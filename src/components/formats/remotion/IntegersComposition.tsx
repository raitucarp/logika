"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { SlipsScene } from "./int-scene-slips";
import { BoardScene } from "./int-scene-board";
import { OpsScene } from "./int-scene-ops";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in the fish auction hall of Muncar: Juragan Haris's slips ⟨0, 2⟩ and ⟨4, 6⟩ differ as
 * pairs yet share a box, since 0 + 6 = 4 + 2; the boxes are the diagonal lines of the board ℕ², and ℤ = ℕ²/∼;
 * boxes are added and multiplied through their slips, and each natural number n is stood in for by [n, 0].
 */
export function IntegersComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <SlipsScene frame={local} t={t} />)
    .with(1, () => <BoardScene frame={local} t={t} />)
    .otherwise(() => <OpsScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1712", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#5FA8D3" tagBorder="rgba(95,168,211,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#2e2820", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
