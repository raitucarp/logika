"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { ZigLookupConfiguration } from "@/data/schema/zigzag-lab";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { SOURCE_DIAGONALS, fillSlots, panSlots, panText, walkOf, zigCode, type Pan } from "./zig-math";
import { LAB_LOOKS } from "./lab-looks";
import { zig } from "./ZigzagLabs.styles";

const whenNotShown = () => "empty" as const;
const whenHit = () => "hit" as const;
const otherwiseTone = () => "plain" as const;
const renderColumnHead = (index: number) => {
  const columnKey = `c${index}`;
  return (
    <span key={columnKey} className={zig.arrayHead()}>
      {index}
    </span>
  );
};

interface ZigSourceArrayProps {
  readonly configuration: ZigLookupConfiguration;
  readonly pan: Pan;
}

/** The array of tally numbers as the book prints it (five short diagonals, 0 … 14), with the chosen pan lit, and the list it makes. */
export function ZigSourceArray({ configuration, pan }: ZigSourceArrayProps) {
  const side = SOURCE_DIAGONALS;
  const isInside = pan.row + pan.column < side;
  const tallyNumber = zigCode(pan);
  const createCell = (index: number) => {
    const rowKey = `r${index}`;
    const renderOtherIndex = (otherIndex: number) => {
      const isShown = index + otherIndex < side;
      const isHit = index === pan.row && otherIndex === pan.column;
      const tone = match({ isShown, isHit })
        .with({ isShown: false }, whenNotShown)
        .with({ isHit: true }, whenHit)
        .otherwise(otherwiseTone);
      const cellClassName = zig.arrayCell({ tone });
      const cellText = isShown ? zigCode({ row: index, column: otherIndex }) : "…";
      const cellKey = `${index},${otherIndex}`;
      return (
        <span key={cellKey} className={cellClassName}>
          {cellText}
        </span>
      );
    };
    return [
      <span key={rowKey} className={zig.arrayHead()}>
        {index}
      </span>,
      ...map(range(side), renderOtherIndex),
    ];
  };
  const cells = flatMap(range(side), createCell);

  const gridStyle: React.CSSProperties = { gridTemplateColumns: `repeat(${side + 1}, minmax(2rem, auto))` };
  const columnHeads = map(range(side), renderColumnHead);
  const outsideNote = !isInside ? (
    <RichLine
      className={zig.note()}
      text={fillSlots(configuration.outsideArray, { ...panSlots(pan), k: tallyNumber })}
    />
  ) : null;
  const renderListItem = (pan: Pan, index: number) => (
    <span key={index} className={zig.listItem({ hit: index === tallyNumber })}>
      {panText(pan)}
    </span>
  );
  const listItems = map(walkOf("zigzag", configuration.listLength), renderListItem);
  return (
    <LabelledRow className={zig.panel()} label={configuration.arrayLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={zig.array()} style={gridStyle}>
        <span className={zig.arrayHead()} />
        {columnHeads}
        {cells}
      </div>
      {outsideNote}
      <span className={LAB_LOOKS.smallCapsLabel}>{configuration.listLabel}</span>
      <div className={zig.list()}>
        {listItems}
        <span className={zig.listItem()}>…</span>
      </div>
    </LabelledRow>
  );
}
