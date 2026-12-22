"use client";

import React, { useState } from "react";
import { PiTrashBold } from "react-icons/pi";
import type { ImportantSetsLabConfiguration } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { binaryLoom as binaryLoomStyles } from "./BinaryLoomCard.styles";

const BINARY_LOOM_CARD = {
  threadButtons: { className: "flex flex-wrap items-center gap-3" },
  primaryButton: { type: BUTTON_TYPE, className: binaryLoomStyles.button({ tone: "primary" }) },
  secondaryButton: { type: BUTTON_TYPE, className: binaryLoomStyles.button({ tone: "secondary" }) },
} as const;

const appendZero = (previous: string[]) => (previous.length < 12 ? [...previous, "0"] : previous);
const appendOne = (previous: string[]) => (previous.length < 12 ? [...previous, "1"] : previous);
const dropLastBit = (previous: string[]) => previous.slice(0, -1);

interface BinaryLoomCardProps {
  readonly configuration: ImportantSetsLabConfiguration;
}

export function BinaryLoomCard({ configuration }: BinaryLoomCardProps) {
  const [bits, setBits] = useState<string[]>(["0", "1", "0"]);

  const threadZero = () => setBits(appendZero);
  const threadOne = () => setBits(appendOne);
  const unthreadLast = () => setBits(dropLastBit);
  const clearBits = () => setBits([]);
  const weavingText = bits.length === 0 ? configuration.emptyStringLabel : bits.join("");
  const lengthTex = `\\operatorname{len}(x) = ${bits.length}`;
  return (
    <section className={LAB_LOOKS.card}>
      <LabHeading
        tone={LAB_TONES.secondary}
        eyebrow={configuration.loomEyebrow}
        title={configuration.loomTitle}
        hint={configuration.loomHint}
      />

      <div {...BINARY_LOOM_CARD.threadButtons}>
        <button {...BINARY_LOOM_CARD.primaryButton} onClick={threadZero}>
          {configuration.addZeroLabel}
        </button>
        <button {...BINARY_LOOM_CARD.secondaryButton} onClick={threadOne}>
          {configuration.addOneLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={unthreadLast} className={binaryLoomStyles.button()}>
          {configuration.popLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={clearBits} className={binaryLoomStyles.button()}>
          <PiTrashBold className={ICON_SIZES.sm} /> {configuration.clearLabel}
        </button>
      </div>

      <div className={binaryLoomStyles.display()}>
        <div>
          <div className={LAB_LOOKS.smallCapsLabel}>
            <RichMathText text={configuration.currentPrefix} />
          </div>
          <div className={binaryLoomStyles.bits()}>{weavingText}</div>
        </div>
        <FormulaBox className={binaryLoomStyles.length()} tex={lengthTex} />
      </div>
    </section>
  );
}
