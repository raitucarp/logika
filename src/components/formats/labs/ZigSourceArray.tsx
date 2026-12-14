"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { SOURCE_DIAGONALS, fillSlots, panText, walkOf, zigCode, type Pan } from "./zig-math";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

/** The array of tally numbers as the book prints it (five short diagonals, 0 … 14), with the chosen pan lit, and the list it makes. */
export function ZigSourceArray({ config, pan }: { config: ZigLookupConfig; pan: Pan }) {
  const side = SOURCE_DIAGONALS;
  const inside = pan.n + pan.m < side;
  const k = zigCode(pan);
  const cells = flatMap(range(side), (n) => [
    <span key={`r${n}`} className={zig.arrayHead()}>{n}</span>,
    ...map(range(side), (m) => {
      const shown = n + m < side;
      const hit = n === pan.n && m === pan.m;
      return (
        <span key={`${n},${m}`} className={zig.arrayCell({ tone: hit && shown ? "hit" : shown ? "plain" : "empty" })}>
          {shown ? zigCode({ n, m }) : "…"}
        </span>
      );
    }),
  ]);

  return (
    <div className={zig.panel()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.arrayLabel}</span>
      <div className={zig.array()} style={{ gridTemplateColumns: `repeat(${side + 1}, minmax(2rem, auto))` }}>
        <span className={zig.arrayHead()} />
        {map(range(side), (m) => <span key={`c${m}`} className={zig.arrayHead()}>{m}</span>)}
        {cells}
      </div>
      {!inside && <p className={zig.note()}><RichMathText text={fillSlots(config.outsideArray, { ...pan, k })} /></p>}
      <span className={lab.label({ size: "xs", caps: true })}>{config.listLabel}</span>
      <div className={zig.list()}>
        {map(walkOf("zigzag", config.listLength), (p, i) => (
          <span key={i} className={zig.listItem({ hit: i === k })}>{panText(p)}</span>
        ))}
        <span className={zig.listItem()}>…</span>
      </div>
    </div>
  );
}
