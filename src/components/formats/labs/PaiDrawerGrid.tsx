"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { pai } from "./PairingLabs.styles";

export type PaiTone = "idle" | "aisle" | "counted" | "current" | "target" | "head" | "clash" | "focus";

interface PaiDrawerGridProps {
  readonly rows: number;
  readonly cols: number;
  readonly names: PaiNames;
  readonly toneOf: (p: PaiDrawer) => PaiTone;
  /** The number painted on a drawer, or null for a blank front. */
  readonly labelOf: (p: PaiDrawer) => string | null;
  readonly onPick?: (p: PaiDrawer) => void;
  /** Row / column heads to light up (e.g. those of the chosen drawer). */
  readonly lit?: Partial<PaiDrawer>;
}

/**
 * The wall cabinet of Engkong Liong's shop as a grid: row n runs down from 0 at the top, column m runs
 * right from 0 at the left, so drawer ⟨n, m⟩ sits in row n and column m, as in Cantor's array.
 */
export function PaiDrawerGrid({ rows, cols, names, toneOf, labelOf, onPick, lit = {} }: PaiDrawerGridProps) {
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `2rem repeat(${cols}, minmax(max-content, 1fr))` };
  const columnHeads = map(range(cols), (m) => {
    const columnKey = `c${m}`;
    return (
      <span key={columnKey} className={pai.head({ lit: lit.m === m })}>
        {m}
      </span>
    );
  });
  const drawerRows = map(range(rows), (n) => {
    const rowDrawers = map(range(cols), (m) => {
      const p = { n, m };
      const label = labelOf(p);
      const pickDrawer = () => onPick?.(p);
      const drawerKey = `${n}-${m}`;
      const drawerTitle = `⟨${n}, ${m}⟩`;
      return (
        <button
          key={drawerKey}
          type={BUTTON_TYPE}
          title={drawerTitle}
          disabled={!onPick}
          onClick={pickDrawer}
          className={pai.drawer({ tone: toneOf(p), clickable: Boolean(onPick) })}
        >
          <span>{label ?? " "}</span>
          <span className={pai.pull()} />
        </button>
      );
    });
    const rowKey = `r${n}`;
    return (
      <React.Fragment key={rowKey}>
        <span className={pai.head({ lit: lit.n === n })}>{n}</span>
        {rowDrawers}
      </React.Fragment>
    );
  });
  return (
    <div className={pai.cabinet()}>
      <div className={pai.axisCaption()}>
        <RichMathText text={names.rowsCaption} /> ↓ · <RichMathText text={names.colsCaption} /> →
      </div>
      <div className={pai.grid()} style={gridStyle}>
        <span />
        {columnHeads}
        {drawerRows}
      </div>
    </div>
  );
}
