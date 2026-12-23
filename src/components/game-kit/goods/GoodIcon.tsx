import React, { createElement } from "react";
import { map } from "lodash-es";
import * as Blocks from "@/components/ui/Blocks";
import { cellStyle, GOOD_CELLS, PROPERTY_CELLS, type AtlasEntry } from "./atlas";
import { GOOD_ICONS, type IconShape } from "./good-icons";
import { EMPTY_CRATE_ICON, PROPERTY_ICONS } from "./property-icons";

interface PictogramProps {
  readonly shapes: readonly IconShape[];
}

interface PaintedIconProps {
  readonly entry: AtlasEntry | undefined;
  readonly stand: readonly IconShape[] | undefined;
}

interface GoodIconProps {
  readonly item: string;
}

interface PropertyIconProps {
  readonly property: string;
}

const VIEW_BOX = "0 0 24 24";
/** At night each picture sits on a small plate of pale paper, so dark goods stay clear of the dark chips (3:1 at least). */
const NIGHT_PLATE = "dark:rounded-full dark:bg-[#efe4cb] dark:p-[0.08em]";
const ICON_CLASS_NAME = `inline-block size-[1.15em] shrink-0 align-[-0.2em] drop-shadow-[0_1px_0_rgb(255_255_255/0.5)] ${NIGHT_PLATE}`;
const NUMERAL_CLASS_NAME =
  "inline-flex h-[1.15em] min-w-[1.15em] shrink-0 items-center justify-center rounded-[0.2em] border border-line-strong bg-[#f3e8cf] px-[0.15em] align-[-0.2em] font-mono-code text-[0.72em] font-bold text-[#2b2620] tabular-nums";
/** The name always stands beside the picture, so readers of the screen skip it. */
const IS_DECORATIVE = true;
const isNumeral = (item: string) => /^-?\d+$/.test(item);

const renderShape = ({ tag, attributes }: IconShape, index: number) =>
  createElement(tag, { key: index, ...attributes });

/** Draws a flat picture from its shapes; decorative, since the name always stands beside it. */
const Pictogram = ({ shapes }: PictogramProps) => {
  const drawn = map(shapes, renderShape);
  return (
    <svg viewBox={VIEW_BOX} className={ICON_CLASS_NAME} aria-hidden={IS_DECORATIVE}>
      {drawn}
    </svg>
  );
};

const PAINTED_CLASS_NAME = `inline-block size-[1.25em] shrink-0 bg-no-repeat align-[-0.25em] ${NIGHT_PLATE}`;

/** A painted cell of the icon sheet when there is one; until then, the drawn stand-in. */
const PaintedIcon = ({ entry, stand }: PaintedIconProps) => {
  const style = cellStyle(entry);
  if (style) return <span className={PAINTED_CLASS_NAME} style={style} aria-hidden={IS_DECORATIVE} />;
  return stand ? <Pictogram shapes={stand} /> : null;
};

/** The face of a good beside its name: its pictogram, or for a number, a little paper tile with the number on it. */
export const GoodIcon = ({ item }: GoodIconProps) => {
  if (isNumeral(item)) {
    return (
      <Blocks.Span className={NUMERAL_CLASS_NAME} aria-hidden={IS_DECORATIVE}>
        {item}
      </Blocks.Span>
    );
  }
  const stand = GOOD_ICONS[item] ?? EMPTY_CRATE_ICON;
  return <PaintedIcon entry={GOOD_CELLS[item]} stand={stand} />;
};

/** The empty crate that stands for ∅. */
export const EmptyCrateIcon = () => <Pictogram shapes={EMPTY_CRATE_ICON} />;

/** The emblem of a property a set-builder sign asks about: star shaped, round, yellow, a fruit, a spice. */
export const PropertyIcon = ({ property }: PropertyIconProps) => {
  return <PaintedIcon entry={PROPERTY_CELLS[property]} stand={PROPERTY_ICONS[property]} />;
};
