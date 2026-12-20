"use client";

import React from "react";
import { match, P } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { pairTex } from "./pairs-math";
import { productGrid as productGridStyles } from "./ProductGridCard.styles";

type Axis = "setA" | "setB";

/** The cell the reader points at. */
export interface Hit {
  readonly row: number;
  readonly column: number;
}

const whenNothingPointed = () => "idle" as const;
const whenPointedCell = () => "hit" as const;
const whenSameLane = () => "lane" as const;

const cellState = (hit: Hit | null, row: number, column: number) =>
  match(hit)
    .with(null, whenNothingPointed)
    .with({ row, column }, whenPointedCell)
    .with(P.union({ row }, { column }), whenSameLane)
    .otherwise(whenNothingPointed);

interface ProductGridTableProps {
  readonly rows: (readonly [string, string])[][];
  readonly rowSet: string[];
  readonly columnSet: string[];
  readonly rowAxis: Axis;
  readonly columnAxis: Axis;
  readonly columnName: string;
  readonly corner: string;
  readonly hit: Hit | null;
  readonly onHit: (hit: Hit | null) => void;
}

const PRODUCT_GRID_TABLE_ROW_MEMBER = { tone: "inherit" } as const;

/** The product as a table: one row per first member, one column per second member. */
export function ProductGridTable({
  rows,
  rowSet,
  columnSet,
  rowAxis,
  columnAxis,
  columnName,
  corner,
  hit,
  onHit,
}: ProductGridTableProps) {
  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `minmax(3.5rem, auto) repeat(${columnSet.length}, minmax(4.5rem, 1fr))`,
  };
  const clearHit = () => onHit(null);
  const renderColumnHead = (y: string) => {
    const columnKey = `h-${y}`;
    return (
      <div key={columnKey} className={productGridStyles.head({ axis: columnAxis })}>
        {y}
      </div>
    );
  };
  const columnHeads = columnSet.map(renderColumnHead);
  const renderTableRow = (row: (readonly [string, string])[], index: number) => {
    const renderRowCell = ([x, y]: readonly [string, string], otherIndex: number) => {
      const markHit = () => onHit({ row: index, column: otherIndex });
      const cellKey = `${x}-${y}`;
      return (
        <button
          key={cellKey}
          type={BUTTON_TYPE}
          onMouseEnter={markHit}
          onFocus={markHit}
          className={productGridStyles.cell({ state: cellState(hit, index, otherIndex) })}
        >
          <MathTex tex={pairTex(x, y)} />
        </button>
      );
    };
    const rowCells = row.map(renderRowCell);
    const rowKey = `r-${rowSet[index]}`;
    const rowMemberTex = `${columnName}_{${rowSet[index]}}`;
    return (
      <React.Fragment key={rowKey}>
        <div className={productGridStyles.head({ axis: rowAxis })}>
          <MathTex {...PRODUCT_GRID_TABLE_ROW_MEMBER} tex={rowMemberTex} />
        </div>
        {rowCells}
      </React.Fragment>
    );
  };
  const tableRows = rows.map(renderTableRow);
  return (
    <div className={productGridStyles.grid()} style={gridStyle} onMouseLeave={clearHit}>
      <div className={productGridStyles.corner()}>{corner}</div>
      {columnHeads}
      {tableRows}
    </div>
  );
}
