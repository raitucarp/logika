"use client";

import React from "react";
import { interpolate } from "remotion";
import { map } from "lodash-es";
import { Chip, CLAMP, GOLD, Label, Stamp, STAGE, TEAL, type ReflSceneProps } from "./refl-scene-parts";

const ROW_X = [250, 430, 610];

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

/** Babak 3: three names in a row say nothing; once ∈ works as a predicate, the row becomes a claim. */
export function SentenceScene({ frame, active, t }: ReflSceneProps) {
  const nonsense = active.items ?? [];
  const names = [t.nameA ?? "", t.nameMid ?? "", t.nameB ?? ""];
  const isTurned = frame >= 52;
  const arc = interpolate(frame, [54, 74], [0, 1], CLAMP);
  const lamp = interpolate(frame, [70, 82], [0, 1], CLAMP);
  const stamp = interpolate(frame, [82, 96], [0, 1], CLAMP);
  const fade = (start: number) => interpolate(frame, [start, start + 10], [0, 1], CLAMP);

  const nonsenseChips = map(nonsense, (word, i) => (
    <Chip key={word} text={word} x={ROW_X[i % ROW_X.length]} y={34} color="rgba(148,163,184,0.6)" opacity={fade(i * 6) * 0.75} size={17} />
  ));
  const nameChips = map(names, (name, i) => {
    const isPredicate = isTurned && i === 1;
    const chipColor = isPredicate ? GOLD : TEAL;
    const chipFill = isPredicate ? "rgba(235,193,99,0.22)" : "rgba(15,23,42,0.85)";
    return (
      <Chip
        key={`${name}-${i}`}
        text={name}
        x={ROW_X[i]}
        y={190}
        color={chipColor}
        fill={chipFill}
        opacity={fade(14 + i * 6)}
        size={28}
      />
    );
  });
  const tagText = isTurned ? t.predicateTag ?? "" : t.namesTag ?? "";
  const tagColor = isTurned ? GOLD : TEAL;
  return (
    <div style={STAGE}>
      <svg viewBox="0 0 860 330" style={OVERLAY_STYLE}>
        <path d="M250 168 Q430 70 610 168" stroke={GOLD} strokeWidth="4" fill="none" strokeDasharray="420" strokeDashoffset={420 * (1 - arc)} />
        <line x1="770" y1="40" x2="770" y2="74" stroke="#8a6a3c" strokeWidth="3" />
        <circle cx="770" cy="96" r="22" fill={`rgba(255,195,107,${0.15 + lamp * 0.85})`} stroke={GOLD} strokeWidth="3" />
        <circle cx="770" cy="96" r={22 + lamp * 26} fill="none" stroke={GOLD} strokeWidth="2" opacity={lamp * 0.5} />
      </svg>
      {nonsenseChips}
      <Label text={t.nonsenseTag ?? ""} x={430} y={58} color="rgba(246,240,228,0.7)" size={15} />
      {nameChips}
      <Label text={tagText} x={430} y={232} color={tagColor} size={17} />
      <Stamp text={t.sentence ?? ""} x={430} y={296} amount={stamp} color={GOLD} />
    </div>
  );
}
