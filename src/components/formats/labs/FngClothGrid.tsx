"use client";

import React from "react";
import { map, reverse } from "lodash-es";
import { match } from "ts-pattern";
import type { FngMember } from "@/data/schema/function-graphs-lab";
import { fng } from "./FunctionGraphsLabs.styles";

export type ColumnTone = "plain" | "ok" | "bad" | "chosen" | "out";
export type RowTone = "plain" | "hit";
export type DotState = "wax" | "warn" | "ghost" | "none";

interface FngClothGridProps {
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly corner: string;
  readonly columnsCaption: string;
  readonly rowsCaption: string;
  readonly dotState: (x: string, y: string) => DotState;
  readonly columnTone?: (x: string) => ColumnTone;
  readonly rowTone?: (y: string) => RowTone;
  readonly onCell?: (x: string, y: string) => void;
  readonly onColumn?: (x: string) => void;
}

const cellColumn = (tone: ColumnTone) =>
  match(tone)
    .with("bad", () => "bad" as const)
    .with("out", () => "out" as const)
    .otherwise(() => "plain" as const);

/**
 * The batik cloth as a grid: one column per member of the daerah asal (along the bottom, like the
 * x-axis of a graph) and one row per member of the daerah kawan (first member at the bottom).
 * A wax dot in column x, row y is the pair ⟨x, y⟩.
 */
export function FngClothGrid({ domain, codomain, corner, columnsCaption, rowsCaption, dotState, columnTone, rowTone, onCell, onColumn }: FngClothGridProps) {
  const toneOf = (x: string) => columnTone?.(x) ?? "plain";
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(3.2rem, auto) repeat(${domain.length}, minmax(2.6rem, 1fr))` };
  const clothRows = map(reverse([...codomain]), ({ id, name }) => {
    const rowCells = map(domain, (col) => {
      const state = dotState(col.id, id);
      const isDyed = state === "wax" || state === "warn";
      const clickCell = () => onCell?.(col.id, id);
      return (
        <button
          key={`${col.id}-${id}`}
          type="button"
          title={`⟨${col.id}, ${id}⟩`}
          aria-pressed={isDyed}
          disabled={!onCell}
          onClick={clickCell}
          className={fng.cell({ column: cellColumn(toneOf(col.id)), clickable: Boolean(onCell) })}
        >
          <span className={fng.dot({ state })} />
        </button>
      );
    });
    return (
      <React.Fragment key={`r-${id}`}>
        <div className={fng.rowHead({ tone: rowTone?.(id) ?? "plain" })} title={name}>{id}</div>
        {rowCells}
      </React.Fragment>
    );
  });
  const columnHeads = map(domain, ({ id, name }) => {
    const clickColumn = () => onColumn?.(id);
    return onColumn ? (
      <button key={`c-${id}`} type="button" onClick={clickColumn} className={fng.colHead({ tone: toneOf(id), clickable: true })} title={name}>
        {id}
      </button>
    ) : (
      <div key={`c-${id}`} className={fng.colHead({ tone: toneOf(id) })} title={name}>{id}</div>
    );
  });
  return (
    <div className={fng.cloth()}>
      <div className={fng.axisCaption({ className: "mb-2 text-left" })}>{rowsCaption}</div>
      <div className={fng.grid()} style={gridStyle}>
        {clothRows}
        <div className={fng.corner()}>{corner}</div>
        {columnHeads}
      </div>
      <div className={fng.axisCaption({ className: "mt-2" })}>{columnsCaption}</div>
    </div>
  );
}
