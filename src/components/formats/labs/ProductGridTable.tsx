"use client";

import React from "react";
import { match, P } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { pairTex } from "./pairs-math";
import { productGrid as s } from "./ProductGridCard.styles";

type Axis = "setA" | "setB";

/** The cell the reader points at. */
export interface Hit {
  readonly row: number;
  readonly col: number;
}

const cellState = (hit: Hit | null, row: number, col: number) =>
  match(hit)
    .with(null, () => "idle" as const)
    .with({ row, col }, () => "hit" as const)
    .with(P.union({ row }, { col }), () => "lane" as const)
    .otherwise(() => "idle" as const);

interface ProductGridTableProps {
  readonly rows: (readonly [string, string])[][];
  readonly rowSet: string[];
  readonly colSet: string[];
  readonly rowAxis: Axis;
  readonly colAxis: Axis;
  readonly colName: string;
  readonly corner: string;
  readonly hit: Hit | null;
  readonly onHit: (hit: Hit | null) => void;
}

/** The product as a table: one row per first member, one column per second member. */
export function ProductGridTable({ rows, rowSet, colSet, rowAxis, colAxis, colName, corner, hit, onHit }: ProductGridTableProps) {
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(3.5rem, auto) repeat(${colSet.length}, minmax(4.5rem, 1fr))` };
  const clearHit = () => onHit(null);
  const columnHeads = colSet.map((y) => (
    <div key={`h-${y}`} className={s.head({ axis: colAxis })}>{y}</div>
  ));
  const tableRows = rows.map((row, ri) => {
    const rowCells = row.map(([x, y], ci) => {
      const markHit = () => onHit({ row: ri, col: ci });
      return (
        <button
          key={`${x}-${y}`}
          type="button"
          onMouseEnter={markHit}
          onFocus={markHit}
          className={s.cell({ state: cellState(hit, ri, ci) })}
        >
          <MathTex tex={pairTex(x, y)} />
        </button>
      );
    });
    return (
      <React.Fragment key={`r-${rowSet[ri]}`}>
        <div className={s.head({ axis: rowAxis })}>
          <MathTex tone="inherit" tex={`${colName}_{${rowSet[ri]}}`} />
        </div>
        {rowCells}
      </React.Fragment>
    );
  });
  return (
    <div className={s.grid()} style={gridStyle} onMouseLeave={clearHit}>
      <div className={s.corner()}>{corner}</div>
      {columnHeads}
      {tableRows}
    </div>
  );
}
