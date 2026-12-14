"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { RowsScene } from "./zig-scene-rows";
import { ZigzagScene } from "./zig-scene-zigzag";
import { TriplesScene } from "./zig-scene-triples";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) on the salt pans of Kalianget: raking row by row runs along row 0 forever and
 * never reaches row 1; Cantor's zig-zag along the short diagonals gives every pan a number (the array
 * 0, 1, 3, 6, 10 …); then rows named by the pairs in zig-zag order and columns by k number the triples.
 */
export function ZigzagComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <RowsScene frame={local} t={t} />)
    .with(1, () => <ZigzagScene frame={local} t={t} />)
    .otherwise(() => <TriplesScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1d2a33", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#9FD3DA" tagBorder="rgba(159,211,218,0.3)" />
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
