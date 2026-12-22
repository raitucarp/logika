"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, times } from "lodash-es";
import { Chip, CLAMP, CORAL, GOLD, Label, Stamp, STAGE, TEAL, type ReflexiveSceneProps } from "./reflexive-scene-parts";
import * as Drawing from "@/components/ui/Drawing";

const BAG = { cx: 610, cy: 178, rx: 190, ry: 118 };
const SLOTS = [
  { x: 530, y: 128 },
  { x: 690, y: 128 },
  { x: 610, y: 186 },
];

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

const MEMBERSHIP_BAG_SCENE = {
  bagRing: { cx: BAG.cx, cy: BAG.cy + 62, fill: "none" },
  itemChip: { color: TEAL, size: 18 },
  overlay: { viewBox: "0 0 860 330", style: OVERLAY_STYLE },
  bagOval: {
    cx: BAG.cx,
    cy: BAG.cy,
    rx: BAG.rx,
    ry: BAG.ry,
    fill: "rgba(201,163,93,0.12)",
    stroke: "#C9A35D",
    strokeWidth: "4",
    strokeDasharray: "14 6",
  },
  bagText: { x: BAG.cx, y: 40, color: GOLD, size: 22 },
  ruleText: { x: 170, y: 36, color: TEAL, size: 20 },
  selfChip: { y: BAG.cy + 62, color: CORAL, size: 20 },
  verdictStamp: { x: 190, y: 250 },
} as const;

/** Babak 2: collecting every ⟨x, y⟩ with x ∈ y forces the bag to hold a pair about itself. */
export function MembershipBagScene({ frame, active, labels }: ReflexiveSceneProps) {
  const items = active.items ?? [];
  const flyIn = (start: number, to: number) => interpolate(frame, [start, start + 16], [-80, to], CLAMP);
  const selfX = flyIn(50, BAG.cx);
  const echoes = interpolate(frame, [66, 88], [0, 1], CLAMP);
  const stamp = interpolate(frame, [86, 100], [0, 1], CLAMP);
  const renderBagRing = (index: number) => {
    const ringStroke = index % 2 === 0 ? CORAL : GOLD;
    const bagRing = {
      rx: BAG.rx * 0.4 * Math.pow(0.68, index),
      ry: BAG.ry * 0.22 * Math.pow(0.68, index),
      strokeWidth: 2.6 - index * 0.35,
      opacity: echoes * (1 - index * 0.15),
    };
    return <Drawing.Ellipse key={index} {...MEMBERSHIP_BAG_SCENE.bagRing} {...bagRing} stroke={ringStroke} />;
  };

  const bagRings = times(5, renderBagRing);
  const renderItemChip = (item: string, index: number) => {
    const slot = SLOTS[index % SLOTS.length];
    const x = flyIn(6 + index * 14, slot.x);
    const chipOpacity = x < 0 ? 0 : 1;
    return <Chip key={item} text={item} x={x} y={slot.y} {...MEMBERSHIP_BAG_SCENE.itemChip} opacity={chipOpacity} />;
  };
  const itemChips = map(items, renderItemChip);
  const selfOpacity = selfX < 0 ? 0 : 1;
  const bagTextText = labels.bagLabel ?? "";
  const ruleTextText = labels.ruleLabel ?? "";
  const selfChipText = labels.selfPair ?? "";
  const verdictStampText = labels.verdict2 ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Canvas {...MEMBERSHIP_BAG_SCENE.overlay}>
        <Drawing.Ellipse {...MEMBERSHIP_BAG_SCENE.bagOval} />
        {bagRings}
      </Drawing.Canvas>
      <Label text={bagTextText} {...MEMBERSHIP_BAG_SCENE.bagText} />
      <Label text={ruleTextText} {...MEMBERSHIP_BAG_SCENE.ruleText} />
      {itemChips}
      <Chip text={selfChipText} x={selfX} {...MEMBERSHIP_BAG_SCENE.selfChip} opacity={selfOpacity} />
      <Stamp text={verdictStampText} {...MEMBERSHIP_BAG_SCENE.verdictStamp} amount={stamp} />
    </Drawing.Panel>
  );
}
