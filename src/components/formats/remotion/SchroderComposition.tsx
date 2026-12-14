"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { CrossScene } from "./sbn-scene-cross";
import { StarScene } from "./sbn-scene-star";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in the strait between Ternate and Tidore, on the running example ℤ⁺ and ℤ: Kapita
 * Hamid's f(n) = n berths Ternate's fleet at Tidore leaving 0 and the south empty; Nona Ade's g berths Tidore's
 * fleet at Ternate leaving berth 1 empty; both fleets cross at once and Om Yusuf's star rises over the theorem
 * ℤ⁺ ⪯ ℤ and ℤ ⪯ ℤ⁺ ⟹ ℤ⁺ ≈ ℤ, trusted for now.
 */
export function SchroderComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <CrossScene frame={local} t={t} dir="forth" />)
    .with(1, () => <CrossScene frame={local} t={t} dir="back" />)
    .otherwise(() => <StarScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#10202A", color: "#F3EAD8", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6C6" tagBorder="rgba(73,182,198,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#1b3340", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
