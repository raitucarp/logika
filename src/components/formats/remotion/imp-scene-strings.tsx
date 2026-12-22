"use client";

import React, { type CSSProperties } from "react";
import { map } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import type { CssVariableStyle } from "@/lib/css-variables";
import type { SceneActionProps } from "./drawn-act-kit";
import { DARK_STAGE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const AREA_STYLE: CssVariableStyle = {
  width: "100%",
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};
const TITLE_STYLE: CSSProperties = { textAlign: "center", fontSize: 22, marginBottom: 24, color: STAGE_INK.gold };
const ROW_STYLE: CSSProperties = { display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" };
const STRING_STYLE: CSSProperties = { fontSize: 28, fontWeight: "bold" };
const LENGTH_STYLE: CSSProperties = { fontSize: 13, color: STAGE_INK.gold, marginTop: 6 };
const CAPTION_STYLE: CSSProperties = {
  textAlign: "center",
  fontSize: 16,
  marginTop: 22,
  color: "rgba(246,240,228,0.85)",
};

const CARD_STYLE: CSSProperties = { minWidth: 96, padding: "20px 16px", borderRadius: 16, textAlign: "center" };
const SHOWN_CARD_STYLE: CSSProperties = {
  ...CARD_STYLE,
  backgroundColor: "rgba(240,100,73,0.22)",
  border: "2px solid #F06449",
  opacity: 1,
};
const WAITING_CARD_STYLE: CSSProperties = {
  ...CARD_STYLE,
  backgroundColor: "rgba(255,255,255,0.05)",
  border: "2px solid rgba(255,255,255,0.14)",
  opacity: 0.25,
};

const STRING_COUNT = 7;
const FRAMES_PER_STRING = 14;
const EMPTY_STRING = "Λ";

/** Act 2: the finite strings of 0 and 1 appear one after another, each with its length. */
export function StringsAction({ frame, active, labels }: SceneActionProps) {
  const shown = Math.min(STRING_COUNT, Math.floor(frame / FRAMES_PER_STRING) + 1);
  const title = active.heading ?? "";
  const renderStringCard = (string: string, index: number) => {
    const cardStyle = index < shown ? SHOWN_CARD_STYLE : WAITING_CARD_STYLE;
    const stringLength = string === EMPTY_STRING ? 0 : string.length;
    return (
      <Drawing.Panel key={string} style={cardStyle}>
        <Drawing.Panel style={STRING_STYLE}>{string}</Drawing.Panel>
        <Drawing.Panel style={LENGTH_STYLE}>
          {labels.lengthPrefix}
          {stringLength}
        </Drawing.Panel>
      </Drawing.Panel>
    );
  };
  const stringCards = map(active.items, renderStringCard);
  return (
    <Drawing.Panel className={DARK_STAGE} style={AREA_STYLE}>
      <Drawing.Panel style={TITLE_STYLE}>
        <RichMathText text={title} />
      </Drawing.Panel>
      <Drawing.Panel style={ROW_STYLE}>{stringCards}</Drawing.Panel>
      <Drawing.Panel style={CAPTION_STYLE}>
        <RichMathText text={active.caption} />
      </Drawing.Panel>
    </Drawing.Panel>
  );
}
