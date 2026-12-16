"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { RatioScene } from "./rat-scene-ratio";
import { LineScene } from "./rat-scene-line";
import { BlendScene } from "./rat-scene-blend";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) at Nek Saniah's tea bench in Kayu Aro, under Gunung Kerinci: ⟨3, 2⟩ and ⟨6, 4⟩ pour
 * the same colour because 3 × 4 = 2 × 6 (and ⟨3, 0⟩ is no blend); a class is a line through the origin on the
 * pegboard of pairs; and sums, products and order come out the same from any representative, with [i, 1] for i.
 */
export function RationalsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <RatioScene frame={local} t={t} />)
    .with(1, () => <LineScene frame={local} t={t} />)
    .otherwise(() => <BlendScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#191A10", color: "#F4EEDC", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#7FB45A" tagBorder="rgba(127,180,90,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#2a2a1a", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
        {active.heading && (
          <div style={{ fontSize: 19, color: "#EBC163" }}>
            <RichMathText text={active.heading} />
          </div>
        )}
        <div style={{ width: "100%", flex: 1, minHeight: 0 }}>{body}</div>
        <div style={{ fontSize: 18, textAlign: "center", color: "rgba(244,238,220,0.9)" }}>
          <RichMathText text={active.caption} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
