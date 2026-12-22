"use client";

import React from "react";
import { interpolate } from "remotion";
import { RichMathText } from "@/components/RichMathText";
import { type RussellSceneProps, STAGE, CLAMP, Chip, Label } from "./russell-scenes-parts";
import { map } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

const GATE_SCENE = {
  passerChip: { color: "#49B6C6" },
  gateCanvas: { viewBox: "0 0 860 330", style: OVERLAY_STYLE },
  gateBar: { y: "40", width: "28", height: "230", rx: "8", fill: "#EBC163", opacity: "0.85" },
  bagOval: {
    cx: "710",
    cy: "190",
    rx: "130",
    ry: "96",
    fill: "rgba(73,182,198,0.14)",
    stroke: "#49B6C6",
    strokeWidth: "3",
  },
  gateText: { y: 4, color: "#EBC163" },
  bagText: { x: 710, y: 60, color: "#49B6C6", size: 26 },
  bouncedChip: { y: 240, color: "#F06449" },
} as const;

/** Babak 2: the gate of R lets through only sets that are not members of themselves. */
export function GateScene({ frame, active, labels }: RussellSceneProps) {
  const passers = active.items ?? [];
  const gateX = 470;
  const tokenX = (index: number) => Math.min(-40 + frame * 11 - index * 95, 650 + (index % 2) * 90);
  const bouncedRaw = -40 + frame * 11 - passers.length * 95;
  const bouncedX = bouncedRaw < gateX - 40 ? bouncedRaw : 2 * (gateX - 40) - bouncedRaw;
  const renderPasserChip = (passer: string, index: number) => {
    const passerOpacity = tokenX(index) < 0 ? 0 : 1;
    const passerChipY = 130 + index * 45;
    return (
      <Chip
        key={passer}
        text={passer}
        x={tokenX(index)}
        y={passerChipY}
        {...GATE_SCENE.passerChip}
        opacity={passerOpacity}
      />
    );
  };
  const passerChips = map(passers, renderPasserChip);
  const bouncedOpacity = bouncedX < 0 ? 0 : 1;
  const gateBarX = gateX - 14;
  const gateTextText = labels.gateRule ?? "";
  const bagTextText = labels.bagLabel ?? "";
  const bouncedChipText = labels.bounced ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Canvas {...GATE_SCENE.gateCanvas}>
        <Drawing.Rectangle x={gateBarX} {...GATE_SCENE.gateBar} />
        <Drawing.Ellipse {...GATE_SCENE.bagOval} />
      </Drawing.Canvas>
      <Label text={gateTextText} x={gateX} {...GATE_SCENE.gateText} />
      <Label text={bagTextText} {...GATE_SCENE.bagText} />
      {passerChips}
      <Chip text={bouncedChipText} x={bouncedX} {...GATE_SCENE.bouncedChip} opacity={bouncedOpacity} />
    </Drawing.Panel>
  );
}

const TWO_BRANCH_SCENE = {
  orbitCanvas: { viewBox: "0 0 860 330", style: OVERLAY_STYLE },
  orbitPath: {
    cx: "430",
    cy: "200",
    rx: "250",
    ry: "70",
    fill: "none",
    stroke: "rgba(235,193,99,0.5)",
    strokeWidth: "3",
    strokeDasharray: "10 8",
  },
  branchLines: { d: "M430 70 L210 150 M430 70 L650 150", stroke: "#EBC163", strokeWidth: "2.5", opacity: "0.7" },
  orb: { r: "16", fill: "#FFE9B0", stroke: "#F0B443", strokeWidth: "3" },
  askText: { x: 430, y: 20, color: "#EBC163", size: 28 },
  leftChip: { x: 210, y: 200, color: "#49B6C6" },
  rightChip: { x: 650, y: 200, color: "#F06449" },
} as const;

/** Babak 3: both answers to "R ∈ R?" turn into their opposite. */
export function TwoBranchScene({ frame, active, labels }: RussellSceneProps) {
  const [left = "", right = ""] = active.items ?? [];
  const angle = (frame / 110) * Math.PI * 4;
  const orbX = 430 + Math.cos(angle) * 250;
  const orbY = 200 + Math.sin(angle) * 70;
  const stamp = interpolate(frame, [80, 96], [0, 1], CLAMP);
  const verdictStyle: React.CSSProperties = {
    position: "absolute",
    left: 430,
    top: 286,
    transform: `translateX(-50%) scale(${0.8 + stamp * 0.2})`,
    opacity: stamp,
    padding: "6px 18px",
    borderRadius: 12,
    border: "3px solid #F06449",
    color: "#F06449",
    fontSize: 24,
    fontWeight: 800,
  };
  const askTextText = labels.question ?? "";
  const verdictTextText = labels.conclusion ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Canvas {...TWO_BRANCH_SCENE.orbitCanvas}>
        <Drawing.Ellipse {...TWO_BRANCH_SCENE.orbitPath} />
        <Drawing.Path {...TWO_BRANCH_SCENE.branchLines} />
        <Drawing.Circle cx={orbX} cy={orbY} {...TWO_BRANCH_SCENE.orb} />
      </Drawing.Canvas>
      <Label text={askTextText} {...TWO_BRANCH_SCENE.askText} />
      <Chip text={left} {...TWO_BRANCH_SCENE.leftChip} />
      <Chip text={right} {...TWO_BRANCH_SCENE.rightChip} />
      <Drawing.Panel style={verdictStyle}>
        <RichMathText text={verdictTextText} />
      </Drawing.Panel>
    </Drawing.Panel>
  );
}
