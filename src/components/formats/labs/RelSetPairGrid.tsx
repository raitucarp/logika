"use client";

import React from "react";
import { includes, map, range } from "lodash-es";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { cellKey } from "./relset-math";
import { relSet as s } from "./RelSetLabs.styles";

export type GridCell = { i: number; j: number } | null;

interface RelSetPairGridProps {
  /** Labels of A; rows and columns both run over this same list. */
  readonly labels: string[];
  readonly onKeys: string[];
  readonly cornerLabel: string;
  readonly focus: GridCell;
  readonly density?: "roomy" | "dense";
  readonly onFocus: (cell: GridCell) => void;
  readonly onToggle?: (i: number, j: number) => void;
}

/**
 * The woven mat A × A: row x, column y holds the pair ⟨x, y⟩. Dyed cells are the pairs in the
 * relation; the diagonal ⟨x, x⟩ carries a thin gold thread. Cells dye with a staggered delay so a
 * new rule visibly sweeps across the mat.
 */
export function RelSetPairGrid({ labels, onKeys, cornerLabel, focus, density = "roomy", onFocus, onToggle }: RelSetPairGridProps) {
  const n = labels.length;
  const minCol = density === "roomy" ? "3.4rem" : "1.6rem";
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(2.2rem, auto) repeat(${n}, minmax(${minCol}, 1fr))` };
  const clearFocus = () => onFocus(null);
  const columnHeads = map(labels, (y) => {
    const columnKey = `h-${y}`;
    return (
      <div key={columnKey} className={s.head()}>
        {y}
      </div>
    );
  });
  const gridRows = map(range(n), (i) => {
    const rowCells = map(range(n), (j) => {
      const isOn = includes(onKeys, cellKey(i, j));
      const hoverCell = () => onFocus({ i, j });
      const focusCell = () => onFocus({ i, j });
      const clickCell = () => (onToggle ? onToggle(i, j) : onFocus({ i, j }));
      const cellStyle: React.CSSProperties = { transitionDelay: `${(i + j) * 22}ms` };
      const cellMark = density === "roomy" ? `⟨${labels[i]}, ${labels[j]}⟩` : <span className={s.dot({ on: isOn })} />;
      const cellTitle = `⟨${labels[i]}, ${labels[j]}⟩`;
      return (
        <button
          key={cellKey(i, j)}
          type={BUTTON_TYPE}
          title={cellTitle}
          onMouseEnter={hoverCell}
          onFocus={focusCell}
          onClick={clickCell}
          style={cellStyle}
          className={s.cell({
            on: isOn,
            diagonal: i === j,
            focus: focus?.i === i && focus?.j === j,
            density,
          })}
        >
          {cellMark}
        </button>
      );
    });
    const rowKey = `r-${labels[i]}`;
    return (
      <React.Fragment key={rowKey}>
        <div className={s.head()}>{labels[i]}</div>
        {rowCells}
      </React.Fragment>
    );
  });
  return (
    <div className={s.grid()} style={gridStyle} onMouseLeave={clearFocus}>
      <div className={s.corner()}>{cornerLabel}</div>
      {columnHeads}
      {gridRows}
    </div>
  );
}
