"use client";

import React from "react";
import { map } from "lodash-es";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { ICON_SIZES } from "@/components/ui/attributes";
import { aphorism as aphorismStyles } from "./AphorismFormat.styles";
import { Box, PlainButton } from "@/components/ui/Blocks";

const ui = formatsUi.aphorisms;
const CLASS_NAMES = {
  turns: "mt-8 flex items-center justify-center gap-3",
  nextButton: aphorismStyles.nav({ variant: "primary" }),
  numbers: "flex flex-wrap items-center justify-center gap-2",
} as const;

type AphorismItem = TopicContent["aphorisms"]["items"][number];

interface AphorismNumbersProps {
  readonly items: readonly AphorismItem[];
  readonly featuredIndex: number;
  readonly onFeature: (index: number) => void;
}

/** Every aphorism's number, to jump straight to one. */
export function AphorismNumbers({ items, featuredIndex, onFeature }: AphorismNumbersProps) {
  const numberButtonOf = ({ number }: AphorismItem, index: number) => {
    const featureThis = () => onFeature(index);
    const isFeatured = index === featuredIndex;
    return (
      <PlainButton key={number} onPress={featureThis} className={aphorismStyles.number({ active: isFeatured })}>
        {number}
      </PlainButton>
    );
  };
  const numberButtons = map(items, numberButtonOf);
  return <Box className={CLASS_NAMES.numbers}>{numberButtons}</Box>;
}

interface QuoteTurnsProps {
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

/** One saying back, or one on. */
export const QuoteTurns = ({ onPrevious, onNext }: QuoteTurnsProps) => (
  <Box className={CLASS_NAMES.turns}>
    <PlainButton onPress={onPrevious} className={aphorismStyles.nav()}>
      <PiCaretLeftBold className={ICON_SIZES.sm} /> {ui.prevLabel}
    </PlainButton>
    <PlainButton onPress={onNext} className={CLASS_NAMES.nextButton}>
      {ui.nextLabel} <PiCaretRightBold className={ICON_SIZES.sm} />
    </PlainButton>
  </Box>
);
