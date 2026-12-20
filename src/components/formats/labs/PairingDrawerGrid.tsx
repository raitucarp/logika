"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { PairingDrawer, PairingNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { pairing } from "./PairingLabs.styles";

const NO_BREAK_SPACE = "\u00A0";

export type PairingTone = "idle" | "aisle" | "counted" | "current" | "target" | "head" | "clash" | "focus";

interface PairingDrawerGridProps {
  readonly rows: number;
  readonly columns: number;
  readonly names: PairingNames;
  readonly toneOf: (drawer: PairingDrawer) => PairingTone;
  /** The number painted on a drawer, or null for a blank front. */
  readonly labelOf: (drawer: PairingDrawer) => string | null;
  readonly onPick?: (drawer: PairingDrawer) => void;
  /** Row / column heads to light up (e.g. those of the chosen drawer). */
  readonly lit?: Partial<PairingDrawer>;
}

/**
 * The wall cabinet of Engkong Liong's shop as a grid: row n runs down from 0 at the top, column m runs
 * right from 0 at the left, so drawer ⟨n, m⟩ sits in row n and column m, as in Cantor's array.
 */
export function PairingDrawerGrid({ rows, columns, names, toneOf, labelOf, onPick, lit = {} }: PairingDrawerGridProps) {
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `2rem repeat(${columns}, minmax(max-content, 1fr))` };
  const renderColumnHead = (index: number) => {
    const columnKey = `c${index}`;
    return (
      <span key={columnKey} className={pairing.head({ lit: lit.second === index })}>
        {index}
      </span>
    );
  };
  const columnHeads = map(range(columns), renderColumnHead);
  const renderDrawerRow = (row: number) => {
    const renderRowDrawer = (index: number) => {
      const drawer = { first: row, second: index };
      const drawerText = labelOf(drawer) ?? NO_BREAK_SPACE;
      const pickDrawer = () => onPick?.(drawer);
      const drawerKey = `${row}-${index}`;
      const drawerTitle = `⟨${row}, ${index}⟩`;
      return (
        <button
          key={drawerKey}
          type={BUTTON_TYPE}
          title={drawerTitle}
          disabled={!onPick}
          onClick={pickDrawer}
          className={pairing.drawer({ tone: toneOf(drawer), clickable: Boolean(onPick) })}
        >
          <span>{drawerText}</span>
          <span className={pairing.pull()} />
        </button>
      );
    };
    const rowDrawers = map(range(columns), renderRowDrawer);
    const rowKey = `r${row}`;
    return (
      <React.Fragment key={rowKey}>
        <span className={pairing.head({ lit: lit.first === row })}>{row}</span>
        {rowDrawers}
      </React.Fragment>
    );
  };
  const drawerRows = map(range(rows), renderDrawerRow);
  return (
    <div className={pairing.cabinet()}>
      <div className={pairing.axisCaption()}>
        <RichMathText text={names.rowsCaption} /> ↓ · <RichMathText text={names.columnsCaption} /> →
      </div>
      <div className={pairing.grid()} style={gridStyle}>
        <span />
        {columnHeads}
        {drawerRows}
      </div>
    </div>
  );
}
