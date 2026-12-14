"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { UndoScene } from "./inv-scene-undo";
import { SidesScene } from "./inv-scene-sides";
import { MeetScene } from "./inv-scene-meet";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) in the scribe's house: the successor undone on ℤ but not on ℕ; a left inverse
 * for an injective table and a right inverse for a surjective one; and a left and a right inverse of one
 * bijective table landing on the same arrows, so that the inverse is unique.
 */
export function InversesComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <UndoScene frame={local} t={t} />)
    .with(1, () => <SidesScene frame={local} t={t} />)
    .otherwise(() => <MeetScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a140e", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#d9b56a" tagBorder="rgba(217,181,106,0.32)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
