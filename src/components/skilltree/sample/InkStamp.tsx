"use client";

import React from "react";
import type { IconType } from "react-icons";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { PlainButton, Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import type { InkLevel } from "./ink-level";
import { inkLooks } from "./ink.styles";
import { stampLooks } from "./stamp.styles";

export type StampSize = "stamp" | "gate" | "kecil" | "utama" | "puncak";
export type RubricMark = "chosen" | "path" | "none";
/** Words to the right of a chapter stamp, or smaller words beside a seal. */
export type WordsSide = "right" | "beside";

const SHAPE_BOX = "0 0 100 100";
/** A stamp with nothing written under its name. */
export const NO_DETAIL = "";
/** The red ring sits just outside the carved edge. */
const RUBRIC_RING = { transform: "translate(50 50) scale(1.16) translate(-50 -50)" } as const;

interface StampShapeProps {
  readonly outline: string;
  readonly ink: InkLevel;
  readonly rubric: RubricMark;
}

/** The carved outline, inked, with the red ring that marks the chosen path. */
export function StampShape({ outline, ink, rubric }: StampShapeProps) {
  const shapeClassName = inkLooks.shape({ ink });
  const rubricClassName = inkLooks.rubric({ mark: rubric });
  return (
    <Drawing.Canvas viewBox={SHAPE_BOX} className={stampLooks.shape()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <Drawing.Path {...RUBRIC_RING} d={outline} className={rubricClassName} />
      <Drawing.Path d={outline} className={shapeClassName} />
    </Drawing.Canvas>
  );
}

interface StampWordsProps {
  readonly title: string;
  readonly detail: string;
  readonly side: WordsSide;
  readonly ink: InkLevel;
}

/** What is written beside the stamp: its name or ability, and a small line under it when there is one. */
function StampWords({ title, detail, side, ink }: StampWordsProps) {
  const wordsClassName = stampLooks.words({ side, className: inkLooks.words({ ink }) });
  const detailLine = detail === NO_DETAIL ? null : <Span className={stampLooks.detail({ side })}>{detail}</Span>;
  return (
    <Span className={wordsClassName}>
      <Span className={stampLooks.title({ side })}>{title}</Span>
      {detailLine}
    </Span>
  );
}

interface InkStampProps {
  readonly outline: string;
  readonly ink: InkLevel;
  readonly rubric: RubricMark;
  readonly icon: IconType | null;
  readonly size: StampSize;
  readonly side: WordsSide;
  readonly title: string;
  readonly detail: string;
  /** The full name read out by screen readers. */
  readonly label: string;
  readonly onPress: () => void;
}

/** A chapter stamp or skill seal: a button carved with its picture, inked by status, its words beside it. */
export function InkStamp({
  outline,
  ink,
  rubric,
  icon: Icon,
  size,
  side,
  title,
  detail,
  label,
  onPress,
}: InkStampProps) {
  const iconClassName = stampLooks.icon({ size, className: inkLooks.mark({ ink }) });
  const glyph = Icon ? <Icon className={iconClassName} aria-hidden={IS_HIDDEN_FROM_READERS} /> : null;
  return (
    <PlainButton className={stampLooks.button({ size })} label={label} onPress={onPress}>
      <StampShape outline={outline} ink={ink} rubric={rubric} />
      {glyph}
      <StampWords title={title} detail={detail} side={side} ink={ink} />
    </PlainButton>
  );
}
