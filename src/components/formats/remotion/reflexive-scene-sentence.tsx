"use client";

import React from "react";
import { interpolate } from "remotion";
import { map } from "lodash-es";
import { Chip, CLAMP, GOLD, Label, Stamp, STAGE, TEAL, type ReflexiveSceneProps } from "./reflexive-scene-parts";
import * as Drawing from "@/components/ui/Drawing";

const ROW_X = [250, 430, 610];

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

const SENTENCE_SCENE = {
  nonsenseChip: { y: 34, color: "rgba(148,163,184,0.6)", size: 17 },
  nameChip: { y: 190, size: 28 },
  overlay: { viewBox: "0 0 860 330", style: OVERLAY_STYLE },
  arcLine: { d: "M250 168 Q430 70 610 168", stroke: GOLD, strokeWidth: "4", fill: "none", strokeDasharray: "420" },
  lampCord: { x1: "770", y1: "40", x2: "770", y2: "74", stroke: "#8a6a3c", strokeWidth: "3" },
  lampDisc: { cx: "770", cy: "96", r: "22", stroke: GOLD, strokeWidth: "3" },
  lampHalo: { cx: "770", cy: "96", fill: "none", stroke: GOLD, strokeWidth: "2" },
  nonsenseText: { x: 430, y: 58, color: "rgba(246,240,228,0.7)", size: 15 },
  tagLabel: { x: 430, y: 232, size: 17 },
  sentenceStamp: { x: 430, y: 296, color: GOLD },
} as const;

/** Babak 3: three names in a row say nothing; once ∈ works as a predicate, the row becomes a claim. */
export function SentenceScene({ frame, active, labels }: ReflexiveSceneProps) {
  const nonsense = active.items ?? [];
  const names = [labels.nameA ?? "", labels.nameMid ?? "", labels.nameB ?? ""];
  const isTurned = frame >= 52;
  const arc = interpolate(frame, [54, 74], [0, 1], CLAMP);
  const lamp = interpolate(frame, [70, 82], [0, 1], CLAMP);
  const stamp = interpolate(frame, [82, 96], [0, 1], CLAMP);
  const fade = (start: number) => interpolate(frame, [start, start + 10], [0, 1], CLAMP);
  const renderNonsenseChip = (word: string, index: number) => {
    const nonsenseChipOpacity = fade(index * 6) * 0.75;
    return (
      <Chip
        key={word}
        text={word}
        x={ROW_X[index % ROW_X.length]}
        {...SENTENCE_SCENE.nonsenseChip}
        opacity={nonsenseChipOpacity}
      />
    );
  };

  const nonsenseChips = map(nonsense, renderNonsenseChip);
  const renderName = (name: string, index: number) => {
    const isPredicate = isTurned && index === 1;
    const chipColor = isPredicate ? GOLD : TEAL;
    const chipFill = isPredicate ? "rgba(235,193,99,0.22)" : "rgba(15,23,42,0.85)";
    const nameChipKey = `${name}-${index}`;
    const nameChipOpacity = fade(14 + index * 6);
    return (
      <Chip
        key={nameChipKey}
        text={name}
        x={ROW_X[index]}
        {...SENTENCE_SCENE.nameChip}
        color={chipColor}
        fill={chipFill}
        opacity={nameChipOpacity}
      />
    );
  };
  const nameChips = map(names, renderName);
  const tagText = isTurned ? (labels.predicateTag ?? "") : (labels.namesTag ?? "");
  const tagColor = isTurned ? GOLD : TEAL;
  const arcLineStrokeDashoffset = 420 * (1 - arc);
  const lampDiscFill = `rgba(255,195,107,${0.15 + lamp * 0.85})`;
  const lampHalo = { r: 22 + lamp * 26, opacity: lamp * 0.5 };
  const nonsenseTextText = labels.nonsenseTag ?? "";
  const sentenceStampText = labels.sentence ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Canvas {...SENTENCE_SCENE.overlay}>
        <Drawing.Path {...SENTENCE_SCENE.arcLine} strokeDashoffset={arcLineStrokeDashoffset} />
        <Drawing.Line {...SENTENCE_SCENE.lampCord} />
        <Drawing.Circle {...SENTENCE_SCENE.lampDisc} fill={lampDiscFill} />
        <Drawing.Circle {...SENTENCE_SCENE.lampHalo} {...lampHalo} />
      </Drawing.Canvas>
      {nonsenseChips}
      <Label text={nonsenseTextText} {...SENTENCE_SCENE.nonsenseText} />
      {nameChips}
      <Label text={tagText} {...SENTENCE_SCENE.tagLabel} color={tagColor} />
      <Stamp text={sentenceStampText} {...SENTENCE_SCENE.sentenceStamp} amount={stamp} />
    </Drawing.Panel>
  );
}
