"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { SOURCE_DIAGONALS, fillSlots, panText, walkOf, zigCode, type Pan } from "./zig-math";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

/** The array of tally numbers as the book prints it (five short diagonals, 0 … 14), with the chosen pan lit, and the list it makes. */
export function ZigSourceArray({ config, pan }: { readonly config: ZigLookupConfig; readonly pan: Pan }) {
  const side = SOURCE_DIAGONALS;
  const isInside = pan.n + pan.m < side;
  const k = zigCode(pan);
  const cells = flatMap(range(side), (n) => [
    <span key={`r${n}`} className={zig.arrayHead()}>{n}</span>,
    ...map(range(side), (m) => {
      const isShown = n + m < side;
      const isHit = n === pan.n && m === pan.m;
      const tone = match({ isShown, isHit })
        .with({ isShown: false }, () => "empty" as const)
        .with({ isHit: true }, () => "hit" as const)
        .otherwise(() => "plain" as const);
      const cellClassName = zig.arrayCell({ tone });
      const cellText = isShown ? zigCode({ n, m }) : "…";
      return (
        <span key={`${n},${m}`} className={cellClassName}>
          {cellText}
        </span>
      );
    }),
  ]);

  const gridStyle: React.CSSProperties = { gridTemplateColumns: `repeat(${side + 1}, minmax(2rem, auto))` };
  const columnHeads = map(range(side), (m) => <span key={`c${m}`} className={zig.arrayHead()}>{m}</span>);
  const outsideNote = !isInside ? <p className={zig.note()}><RichMathText text={fillSlots(config.outsideArray, { ...pan, k })} /></p> : null;
  const listItems = map(walkOf("zigzag", config.listLength), (p, i) => (
    <span key={i} className={zig.listItem({ hit: i === k })}>{panText(p)}</span>
  ));
  return (
    <div className={zig.panel()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.arrayLabel}</span>
      <div className={zig.array()} style={gridStyle}>
        <span className={zig.arrayHead()} />
        {columnHeads}
        {cells}
      </div>
      {outsideNote}
      <span className={lab.label({ size: "xs", caps: true })}>{config.listLabel}</span>
      <div className={zig.list()}>
        {listItems}
        <span className={zig.listItem()}>…</span>
      </div>
    </div>
  );
}
