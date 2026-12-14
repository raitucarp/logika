"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { InjectScene } from "./cnt-scene-inject";
import { TableScene } from "./cnt-scene-table";
import { KnockScene } from "./cnt-scene-knock";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in a Betawi kampung by Setu Babakan: every house inviting only itself shows
 * A ⪯ ℘(A); the flipped diagonal of the sheet of guest lists writes the list nobody holds; and Bang Jali
 * carries that list from door to door, where it differs from each house's list at that house: A ≺ ℘(A).
 */
export function CantorComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <InjectScene frame={local} t={t} />)
    .with(1, () => <TableScene frame={local} t={t} />)
    .otherwise(() => <KnockScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2B26", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#F06449" tagBorder="rgba(240,100,73,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#26382f", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
