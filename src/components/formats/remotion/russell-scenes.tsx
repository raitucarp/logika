"use client";

import React from "react";
import { interpolate } from "remotion";
import { clamp, times } from "lodash-es";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import type { StageLabels } from "./stage-kit";

export interface RussellSceneProps {
  readonly frame: number;
  readonly active: AnimationSceneData;
  readonly t: StageLabels;
}

const STAGE: React.CSSProperties = { position: "relative", width: 860, height: 330 };
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function Chip({ text, x, y, color, opacity = 1 }: { readonly text: string; readonly x: number; readonly y: number; readonly color: string; readonly opacity?: number }) {
  const chipStyle: React.CSSProperties = { position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", opacity, padding: "8px 16px", borderRadius: 999, border: `2px solid ${color}`, background: "rgba(15,23,42,0.85)", fontSize: 22, fontWeight: 700, whiteSpace: "nowrap" };
  return (
    <div style={chipStyle}>
      <RichMathText text={text} />
    </div>
  );
}

function Label({ text, x, y, color = "#F6F0E4", size = 22 }: { readonly text: string; readonly x: number; readonly y: number; readonly color?: string; readonly size?: number }) {
  const labelStyle: React.CSSProperties = { position: "absolute", left: x, top: y, transform: "translateX(-50%)", color, fontSize: size, fontWeight: 700, whiteSpace: "nowrap" };
  return (
    <div style={labelStyle}>
      <RichMathText text={text} />
    </div>
  );
}

const FRAME_STYLE: React.CSSProperties = { position: "absolute", left: 30, top: 50, width: 360, height: 230, borderRadius: 32, border: "3px solid #49B6C6", background: "rgba(73,182,198,0.10)" };
const MIRROR_SVG_STYLE: React.CSSProperties = { position: "absolute", left: 440, top: 0, width: 400, height: 330 };

/** Babak 1: sets hold sets; a mirror set seems to hold itself. */
export function NestedMirrorScene({ frame, active, t }: RussellSceneProps) {
  const chips = active.items ?? [];
  const mirrorChips = chips.map((chip, i) => (
    <Chip key={chip} text={chip} x={110 + (i % 2) * 170} y={110 + Math.floor(i / 2) * 90} color="#EBC163" opacity={clamp((frame - 8 - i * 14) / 12, 0, 1)} />
  ));
  const mirrorRings = times(7, (i) => {
    const ringStroke = i % 2 === 0 ? "#F06449" : "#EBC163";
    return (
      <circle key={i} cx={200 + Math.sin(frame / 18 + i) * i * 3} cy={170} r={130 * Math.pow(0.74, i)} fill="none" stroke={ringStroke} strokeWidth={3 - i * 0.3} opacity={interpolate(frame, [30 + i * 6, 44 + i * 6], [0, 1 - i * 0.1], CLAMP)} />
    );
  });
  return (
    <div style={STAGE}>
      <div style={FRAME_STYLE} />
      <Label text={t.nestedTitle ?? ""} x={210} y={12} color="#49B6C6" />
      {mirrorChips}
      <svg viewBox="0 0 400 330" style={MIRROR_SVG_STYLE}>
        {mirrorRings}
      </svg>
      <Label text={t.mirrorSet ?? ""} x={640} y={8} color="#F06449" />
      <Label text={t.selfQuestion ?? ""} x={640} y={150} size={26} />
    </div>
  );
}

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

/** Babak 2: the gate of R lets through only sets that are not members of themselves. */
export function GateScene({ frame, active, t }: RussellSceneProps) {
  const passers = active.items ?? [];
  const gateX = 470;
  const tokenX = (i: number) => Math.min(-40 + frame * 11 - i * 95, 650 + (i % 2) * 90);
  const bouncedRaw = -40 + frame * 11 - passers.length * 95;
  const bouncedX = bouncedRaw < gateX - 40 ? bouncedRaw : 2 * (gateX - 40) - bouncedRaw;
  const passerChips = passers.map((p, i) => {
    const passerOpacity = tokenX(i) < 0 ? 0 : 1;
    return (
      <Chip key={p} text={p} x={tokenX(i)} y={130 + i * 45} color="#49B6C6" opacity={passerOpacity} />
    );
  });
  const bouncedOpacity = bouncedX < 0 ? 0 : 1;
  return (
    <div style={STAGE}>
      <svg viewBox="0 0 860 330" style={OVERLAY_STYLE}>
        <rect x={gateX - 14} y="40" width="28" height="230" rx="8" fill="#EBC163" opacity="0.85" />
        <ellipse cx="710" cy="190" rx="130" ry="96" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" />
      </svg>
      <Label text={t.gateRule ?? ""} x={gateX} y={4} color="#EBC163" />
      <Label text={t.bagLabel ?? ""} x={710} y={60} color="#49B6C6" size={26} />
      {passerChips}
      <Chip text={t.bounced ?? ""} x={bouncedX} y={240} color="#F06449" opacity={bouncedOpacity} />
    </div>
  );
}

/** Babak 3: both answers to "R ∈ R?" turn into their opposite. */
export function TwoBranchScene({ frame, active, t }: RussellSceneProps) {
  const [left = "", right = ""] = active.items ?? [];
  const angle = (frame / 110) * Math.PI * 4;
  const orbX = 430 + Math.cos(angle) * 250;
  const orbY = 200 + Math.sin(angle) * 70;
  const stamp = interpolate(frame, [80, 96], [0, 1], CLAMP);
  const verdictStyle: React.CSSProperties = { position: "absolute", left: 430, top: 286, transform: `translateX(-50%) scale(${0.8 + stamp * 0.2})`, opacity: stamp, padding: "6px 18px", borderRadius: 12, border: "3px solid #F06449", color: "#F06449", fontSize: 24, fontWeight: 800 };
  return (
    <div style={STAGE}>
      <svg viewBox="0 0 860 330" style={OVERLAY_STYLE}>
        <ellipse cx="430" cy="200" rx="250" ry="70" fill="none" stroke="rgba(235,193,99,0.5)" strokeWidth="3" strokeDasharray="10 8" />
        <path d="M430 70 L210 150 M430 70 L650 150" stroke="#EBC163" strokeWidth="2.5" opacity="0.7" />
        <circle cx={orbX} cy={orbY} r="16" fill="#FFE9B0" stroke="#F0B443" strokeWidth="3" />
      </svg>
      <Label text={t.question ?? ""} x={430} y={20} color="#EBC163" size={28} />
      <Chip text={left} x={210} y={200} color="#49B6C6" />
      <Chip text={right} x={650} y={200} color="#F06449" />
      <div style={verdictStyle}>
        <RichMathText text={t.conclusion ?? ""} />
      </div>
    </div>
  );
}
