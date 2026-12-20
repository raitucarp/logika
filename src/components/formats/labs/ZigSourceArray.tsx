"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { SOURCE_DIAGONALS, fillSlots, panText, walkOf, zigCode, type Pan } from "./zig-math";
import { LAB_LOOKS } from "./lab-looks";
import { zig } from "./ZigzagLabs.styles";

/** The array of tally numbers as the book prints it (five short diagonals, 0 … 14), with the chosen pan lit, and the list it makes. */
export function ZigSourceArray({ config, pan }: { readonly config: ZigLookupConfig; readonly pan: Pan }) {
  const side = SOURCE_DIAGONALS;
  const isInside = pan.n + pan.m < side;
  const k = zigCode(pan);
  const cells = flatMap(range(side), (n) => {
    const rowKey = `r${n}`;
    return [
      <span key={rowKey} className={zig.arrayHead()}>
        {n}
      </span>,
      ...map(range(side), (m) => {
        const isShown = n + m < side;
        const isHit = n === pan.n && m === pan.m;
        const tone = match({ isShown, isHit })
          .with({ isShown: false }, () => "empty" as const)
          .with({ isHit: true }, () => "hit" as const)
          .otherwise(() => "plain" as const);
        const cellClassName = zig.arrayCell({ tone });
        const cellText = isShown ? zigCode({ n, m }) : "…";
        const cellKey = `${n},${m}`;
        return (
          <span key={cellKey} className={cellClassName}>
            {cellText}
          </span>
        );
      }),
    ];
  });

  const gridStyle: React.CSSProperties = { gridTemplateColumns: `repeat(${side + 1}, minmax(2rem, auto))` };
  const columnHeads = map(range(side), (m) => {
    const columnKey = `c${m}`;
    return (
      <span key={columnKey} className={zig.arrayHead()}>
        {m}
      </span>
    );
  });
  const outsideNote = !isInside ? <RichLine className={zig.note()} text={fillSlots(config.outsideArray, { ...pan, k })} /> : null;
  const listItems = map(walkOf("zigzag", config.listLength), (p, i) => (
    <span key={i} className={zig.listItem({ hit: i === k })}>
      {panText(p)}
    </span>
  ));
  return (
    <LabelledRow className={zig.panel()} label={config.arrayLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={zig.array()} style={gridStyle}>
        <span className={zig.arrayHead()} />
        {columnHeads}
        {cells}
      </div>
      {outsideNote}
      <span className={LAB_LOOKS.smallCapsLabel}>{config.listLabel}</span>
      <div className={zig.list()}>
        {listItems}
        <span className={zig.listItem()}>…</span>
      </div>
    </LabelledRow>
  );
}
