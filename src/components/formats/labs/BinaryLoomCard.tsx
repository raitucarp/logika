"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { binaryLoom as s } from "./BinaryLoomCard.styles";

const BINARY_LOOM_CARD = {
  threadButtons: { className: "flex flex-wrap items-center gap-3" },
  primaryButton: { type: BUTTON_TYPE, className: s.button({ tone: "primary" }) },
  secondaryButton: { type: BUTTON_TYPE, className: s.button({ tone: "secondary" }) },
} as const;

export function BinaryLoomCard({ config }: { readonly config: ImportantSetsLabConfig }) {
  const [bits, setBits] = useState<string[]>(["0", "1", "0"]);

  const threadZero = () => setBits((prev) => (prev.length < 12 ? [...prev, "0"] : prev));
  const threadOne = () => setBits((prev) => (prev.length < 12 ? [...prev, "1"] : prev));
  const unthreadLast = () => setBits((prev) => prev.slice(0, -1));
  const clearBits = () => setBits([]);
  const weavingText = bits.length === 0 ? config.emptyStringLabel : bits.join("");
  const lengthTex = `\\operatorname{len}(x) = ${bits.length}`;
  return (
    <section className={LAB_LOOKS.card}>
      <LabHeading tone={LAB_TONES.secondary} eyebrow={config.loomEyebrow} title={config.loomTitle} hint={config.loomHint} />

      <div {...BINARY_LOOM_CARD.threadButtons}>
        <button {...BINARY_LOOM_CARD.primaryButton} onClick={threadZero}>
          {config.addZeroLabel}
        </button>
        <button {...BINARY_LOOM_CARD.secondaryButton} onClick={threadOne}>
          {config.addOneLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={unthreadLast} className={s.button()}>
          {config.popLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={clearBits} className={s.button()}>
          <Trash2 className={ICON_SIZES.sm} /> {config.clearLabel}
        </button>
      </div>

      <div className={s.display()}>
        <div>
          <div className={LAB_LOOKS.smallCapsLabel}>
            <RichMathText text={config.currentPrefix} />
          </div>
          <div className={s.bits()}>{weavingText}</div>
        </div>
        <FormulaBox className={s.length()} tex={lengthTex} />
      </div>
    </section>
  );
}
