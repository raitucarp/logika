"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, pickScene, type CompositionProps } from "./StageHeader";
import { LayersScene } from "./arf-scene-layers";
import { TwinsScene } from "./arf-scene-twins";
import { ZerosScene } from "./arf-scene-zeros";

const SCENE_FRAMES = 110;

/**
 * Three acts (330 frames) at the coffee stall on the Musi: the real ½_ℝ is opened like a parcel of seven boxes
 * down to a natural number, and the boxes are forgotten as soon as they are built; two builders make −1 from ordinary pairs
 * ⟨0, 1⟩ and from mirrored pairs ‖0, 1‖, different sets, and their rafts still ride level under the same sum; the natural 0, 0_ℤ and 0_ℚ
 * are three different sets, so ℕ ⊆ ℚ fails as written and only the embedding n ↦ n_ℚ remains.
 */
export function ArithReflectionsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const sceneIdx = Math.min(2, Math.floor(frame / SCENE_FRAMES));
  const local = frame - sceneIdx * SCENE_FRAMES;
  const active = pickScene(scenes, sceneLabels, sceneIdx);

  const body = match(sceneIdx)
    .with(0, () => <LayersScene frame={local} t={t} />)
    .with(1, () => <TwinsScene frame={local} t={t} />)
    .otherwise(() => <ZerosScene frame={local} t={t} />);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1712", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "30px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#EBC163" tagColor="#49B6A0" tagBorder="rgba(73,182,160,0.3)" />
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
