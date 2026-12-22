"use client";

import React, { type CSSProperties } from "react";
import { map } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import type { CssVariableStyle } from "@/lib/css-variables";
import type { SceneActionProps } from "./drawn-act-kit";
import { DARK_STAGE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const POWER_SET_STYLE: CssVariableStyle = {
  width: "100%",
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};
const TITLE_STYLE: CSSProperties = { textAlign: "center", fontSize: 22, marginBottom: 20, color: STAGE_INK.gold };
const GRID_STYLE: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 };
const CAPTION_STYLE: CSSProperties = {
  textAlign: "center",
  fontSize: 16,
  marginTop: 16,
  color: "rgba(246,240,228,0.85)",
};

const CARD_STYLE: CSSProperties = {
  padding: "20px 12px",
  borderRadius: 16,
  textAlign: "center",
  fontSize: 22,
  fontWeight: "bold",
};
const SHOWN_CARD_STYLE: CSSProperties = {
  ...CARD_STYLE,
  backgroundColor: "rgba(73,182,198,0.22)",
  border: "2px solid #49B6C6",
  opacity: 1,
  transform: "scale(1)",
};
const WAITING_CARD_STYLE: CSSProperties = {
  ...CARD_STYLE,
  backgroundColor: "rgba(255,255,255,0.04)",
  border: "2px solid rgba(255,255,255,0.12)",
  opacity: 0.25,
  transform: "scale(0.92)",
};

const SUBSET_COUNT = 8;
const FRAMES_PER_SUBSET = 11;

/** Act 3: the eight subsets of a three-member set light up one after another. */
export function PowerSetAction({ frame, active }: SceneActionProps) {
  const shown = Math.min(SUBSET_COUNT, Math.floor(frame / FRAMES_PER_SUBSET) + 1);
  const title = active.heading ?? "";
  const renderSubsetCard = (label: string, index: number) => {
    const cardStyle = index < shown ? SHOWN_CARD_STYLE : WAITING_CARD_STYLE;
    return (
      <Drawing.Panel key={label} style={cardStyle}>
        {label}
      </Drawing.Panel>
    );
  };
  const subsetCards = map(active.items, renderSubsetCard);
  return (
    <Drawing.Panel className={DARK_STAGE} style={POWER_SET_STYLE}>
      <Drawing.Panel style={TITLE_STYLE}>
        <RichMathText text={title} />
      </Drawing.Panel>
      <Drawing.Panel style={GRID_STYLE}>{subsetCards}</Drawing.Panel>
      <Drawing.Panel style={CAPTION_STYLE}>
        <RichMathText text={active.caption} />
      </Drawing.Panel>
    </Drawing.Panel>
  );
}
