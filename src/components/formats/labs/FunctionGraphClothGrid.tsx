"use client";

import React from "react";
import { map, reverse } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { functionGraph } from "./FunctionGraphsLabs.styles";

export type ColumnTone = "plain" | "ok" | "bad" | "chosen" | "out";
export type RowTone = "plain" | "hit";
export type DotState = "wax" | "warn" | "ghost" | "none";

interface FunctionGraphClothGridProps {
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly corner: string;
  readonly columnsCaption: string;
  readonly rowsCaption: string;
  readonly dotState: (x: string, y: string) => DotState;
  readonly columnTone?: (x: string) => ColumnTone;
  readonly rowTone?: (y: string) => RowTone;
  readonly onCell?: (x: string, y: string) => void;
  readonly onColumn?: (x: string) => void;
}

const whenBad = () => "bad" as const;
const whenOut = () => "out" as const;
const otherwisePlain = () => "plain" as const;

const cellColumn = (tone: ColumnTone) =>
  match(tone).with("bad", whenBad).with("out", whenOut).otherwise(otherwisePlain);

const FUNCTION_GRAPH_CLOTH_GRID = {
  rowsCaption: { className: functionGraph.axisCaption({ className: "mb-2 text-left" }) },
  columnsCaption: { className: functionGraph.axisCaption({ className: "mt-2" }) },
} as const;

/**
 * The batik cloth as a grid: one column per member of the daerah asal (along the bottom, like the
 * x-axis of a graph) and one row per member of the daerah kawan (first member at the bottom).
 * A wax dot in column x, row y is the pair ⟨x, y⟩.
 */
export function FunctionGraphClothGrid({
  domain,
  codomain,
  corner,
  columnsCaption,
  rowsCaption,
  dotState,
  columnTone,
  rowTone,
  onCell,
  onColumn,
}: FunctionGraphClothGridProps) {
  const toneOf = (x: string) => columnTone?.(x) ?? "plain";
  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `minmax(3.2rem, auto) repeat(${domain.length}, minmax(2.6rem, 1fr))`,
  };
  const renderClothRow = ({ id, name }: FunctionGraphMember) => {
    const renderRowCell = (column: FunctionGraphMember) => {
      const state = dotState(column.id, id);
      const isDyed = state === "wax" || state === "warn";
      const clickCell = () => onCell?.(column.id, id);
      const cellKey = `${column.id}-${id}`;
      const cellTitle = `⟨${column.id}, ${id}⟩`;
      return (
        <button
          key={cellKey}
          type={BUTTON_TYPE}
          title={cellTitle}
          aria-pressed={isDyed}
          disabled={!onCell}
          onClick={clickCell}
          className={functionGraph.cell({ column: cellColumn(toneOf(column.id)), clickable: Boolean(onCell) })}
        >
          <span className={functionGraph.dot({ state })} />
        </button>
      );
    };
    const rowCells = map(domain, renderRowCell);
    const rowKey = `r-${id}`;
    const rowHeadClassName = functionGraph.rowHead({ tone: rowTone?.(id) ?? "plain" });
    return (
      <React.Fragment key={rowKey}>
        <div className={rowHeadClassName} title={name}>
          {id}
        </div>
        {rowCells}
      </React.Fragment>
    );
  };
  const clothRows = map(reverse([...codomain]), renderClothRow);
  const createColumnHead = ({ id, name }: FunctionGraphMember) => {
    const clickColumn = () => onColumn?.(id);
    const columnButtonKey = `c-${id}`;
    const columnButtonClassName = functionGraph.columnHead({ tone: toneOf(id), clickable: true });
    const columnKey = `c-${id}`;
    return onColumn ? (
      <button
        key={columnButtonKey}
        type={BUTTON_TYPE}
        onClick={clickColumn}
        className={columnButtonClassName}
        title={name}
      >
        {id}
      </button>
    ) : (
      <div key={columnKey} className={functionGraph.columnHead({ tone: toneOf(id) })} title={name}>
        {id}
      </div>
    );
  };
  const columnHeads = map(domain, createColumnHead);
  return (
    <div className={functionGraph.cloth()}>
      <div {...FUNCTION_GRAPH_CLOTH_GRID.rowsCaption}>{rowsCaption}</div>
      <div className={functionGraph.grid()} style={gridStyle}>
        {clothRows}
        <div className={functionGraph.corner()}>{corner}</div>
        {columnHeads}
      </div>
      <div {...FUNCTION_GRAPH_CLOTH_GRID.columnsCaption}>{columnsCaption}</div>
    </div>
  );
}
