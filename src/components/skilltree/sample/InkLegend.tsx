"use client";

import React from "react";
import { map } from "lodash-es";
import { Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import { seedOf, stampOutline } from "./ink-shapes";
import { INK_LEVELS, type InkLevel } from "./ink-level";
import { inkLooks } from "./ink.styles";
import { StampShape, type RubricMark } from "./InkStamp";
import { sampleLooks } from "./sample.styles";

const { ink: inkNames } = sampleCopy;
const SWATCH_OUTLINE = stampOutline(seedOf(inkNames.heading), { squareness: 3, roughness: 3 });
const NO_RUBRIC: RubricMark = "none";

interface SwatchProps {
  readonly ink: InkLevel;
}

/** A small stamp in one ink, drawn exactly as the tree draws it, with what that ink means. */
function InkSwatch({ ink }: SwatchProps) {
  const wordsClassName = inkLooks.words({ ink });
  return (
    <Span className={sampleLooks.legendItem()}>
      <Span className={sampleLooks.legendSwatch()}>
        <StampShape outline={SWATCH_OUTLINE} ink={ink} rubric={NO_RUBRIC} />
      </Span>
      <Span className={wordsClassName}>{inkNames[ink]}</Span>
    </Span>
  );
}

/** The five inks, lightest first: the key to every status on the tree, written on the same paper. */
export function InkLegend() {
  const renderSwatch = (ink: InkLevel) => <InkSwatch key={ink} ink={ink} />;
  const swatches = map(INK_LEVELS, renderSwatch);
  return <Drawing.Panel className={sampleLooks.legend()}>{swatches}</Drawing.Panel>;
}
