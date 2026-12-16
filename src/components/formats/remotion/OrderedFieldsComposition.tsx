"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { ChecklistScene } from "./fld-scene-checklist";
import { GridScene } from "./fld-scene-grid";
import { LadderScene } from "./fld-scene-ladder";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) on the beach of Majene before the sandeq race: Indah ticks the eight checks of a
 * commutative ring for ℤ while three slips run through the source's proofs; ℕ, ℤ, ℚ and the even integers go
 * through all thirteen checks, one witness enough to fail; and a rope ladder climbs towards √2 by the step
 * q = (2p + 2)/(p + 2), never reaching a top rung.
 */
export function OrderedFieldsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <ChecklistScene frame={local} t={t} />)
    .with(1, () => <GridScene frame={local} t={t} />)
    .otherwise(() => <LadderScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#12232B", color: "#F4EEDC", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#6FB7B4" tagBorder="rgba(111,183,180,0.3)" />
      <div className="dark" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, "--bg-elevated": "#1b3340", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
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
