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
  domain: FngMember[];
  codomain: FngMember[];
  corner: string;
  columnsCaption: string;
  rowsCaption: string;
  dotState: (x: string, y: string) => DotState;
  columnTone?: (x: string) => ColumnTone;
  rowTone?: (y: string) => RowTone;
  onCell?: (x: string, y: string) => void;
  onColumn?: (x: string) => void;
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
  return (
    <div className={fng.cloth()}>
      <div className={fng.axisCaption({ className: "mb-2 text-left" })}>{rowsCaption}</div>
      <div className={fng.grid()} style={{ gridTemplateColumns: `minmax(3.2rem, auto) repeat(${domain.length}, minmax(2.6rem, 1fr))` }}>
        {map(reverse([...codomain]), (row) => (
          <React.Fragment key={`r-${row.id}`}>
            <div className={fng.rowHead({ tone: rowTone?.(row.id) ?? "plain" })} title={row.name}>{row.id}</div>
            {map(domain, (col) => {
              const state = dotState(col.id, row.id);
              return (
                <button
                  key={`${col.id}-${row.id}`}
                  type="button"
                  title={`⟨${col.id}, ${row.id}⟩`}
                  aria-pressed={state === "wax" || state === "warn"}
                  disabled={!onCell}
                  onClick={() => onCell?.(col.id, row.id)}
                  className={fng.cell({ column: cellColumn(toneOf(col.id)), clickable: Boolean(onCell) })}
                >
                  <span className={fng.dot({ state })} />
                </button>
              );
            })}
          </React.Fragment>
        ))}
        <div className={fng.corner()}>{corner}</div>
        {map(domain, (col) =>
          onColumn ? (
            <button key={`c-${col.id}`} type="button" onClick={() => onColumn(col.id)} className={fng.colHead({ tone: toneOf(col.id), clickable: true })} title={col.name}>
              {col.id}
            </button>
          ) : (
            <div key={`c-${col.id}`} className={fng.colHead({ tone: toneOf(col.id) })} title={col.name}>{col.id}</div>
          )
        )}
      </div>
      <div className={fng.axisCaption({ className: "mt-2" })}>{columnsCaption}</div>
    </div>
  );
}
