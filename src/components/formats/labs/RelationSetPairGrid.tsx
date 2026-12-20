"use client";

import React from "react";
import { includes, map, range } from "lodash-es";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { cellKey } from "./relation-set-math";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";

export type GridCell = { row: number; column: number } | null;

interface RelationSetPairGridProps {
  /** Labels of A; rows and columns both run over this same list. */
  readonly labels: string[];
  readonly onKeys: string[];
  readonly cornerLabel: string;
  readonly focus: GridCell;
  readonly density?: "roomy" | "dense";
  readonly onFocus: (cell: GridCell) => void;
  readonly onToggle?: (index: number, innerIndex: number) => void;
}

const renderColumnHead = (y: string) => {
  const columnKey = `h-${y}`;
  return (
    <div key={columnKey} className={otherRelationSet.head()}>
      {y}
    </div>
  );
};

/**
 * The woven mat A × A: row x, column y holds the pair ⟨x, y⟩. Dyed cells are the pairs in the
 * relation; the diagonal ⟨x, x⟩ carries a thin gold thread. Cells dye with a staggered delay so a
 * new rule visibly sweeps across the mat.
 */
export function RelationSetPairGrid({
  labels,
  onKeys,
  cornerLabel,
  focus,
  density = "roomy",
  onFocus,
  onToggle,
}: RelationSetPairGridProps) {
  const length = labels.length;
  const minColumn = density === "roomy" ? "3.4rem" : "1.6rem";
  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `minmax(2.2rem, auto) repeat(${length}, minmax(${minColumn}, 1fr))`,
  };
  const clearFocus = () => onFocus(null);
  const columnHeads = map(labels, renderColumnHead);
  const renderGridRow = (index: number) => {
    const renderRowCell = (otherIndex: number) => {
      const isOn = includes(onKeys, cellKey(index, otherIndex));
      const hoverCell = () => onFocus({ row: index, column: otherIndex });
      const focusCell = () => onFocus({ row: index, column: otherIndex });
      const clickCell = () => (onToggle ? onToggle(index, otherIndex) : onFocus({ row: index, column: otherIndex }));
      const cellStyle: React.CSSProperties = { transitionDelay: `${(index + otherIndex) * 22}ms` };
      const cellMark =
        density === "roomy" ? (
          `⟨${labels[index]}, ${labels[otherIndex]}⟩`
        ) : (
          <span className={otherRelationSet.dot({ on: isOn })} />
        );
      const cellTitle = `⟨${labels[index]}, ${labels[otherIndex]}⟩`;
      return (
        <button
          key={cellKey(index, otherIndex)}
          type={BUTTON_TYPE}
          title={cellTitle}
          onMouseEnter={hoverCell}
          onFocus={focusCell}
          onClick={clickCell}
          style={cellStyle}
          className={otherRelationSet.cell({
            on: isOn,
            diagonal: index === otherIndex,
            focus: focus?.row === index && focus?.column === otherIndex,
            density,
          })}
        >
          {cellMark}
        </button>
      );
    };
    const rowCells = map(range(length), renderRowCell);
    const rowKey = `r-${labels[index]}`;
    return (
      <React.Fragment key={rowKey}>
        <div className={otherRelationSet.head()}>{labels[index]}</div>
        {rowCells}
      </React.Fragment>
    );
  };
  const gridRows = map(range(length), renderGridRow);
  return (
    <div className={otherRelationSet.grid()} style={gridStyle} onMouseLeave={clearFocus}>
      <div className={otherRelationSet.corner()}>{cornerLabel}</div>
      {columnHeads}
      {gridRows}
    </div>
  );
}
