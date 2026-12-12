"use client";

import React from "react";
import { includes, map, range } from "lodash-es";
import { cellKey } from "./relset-math";
import { relSet as s } from "./RelSetLabs.styles";

export type GridCell = { i: number; j: number } | null;

interface RelSetPairGridProps {
  /** Labels of A; rows and columns both run over this same list. */
  labels: string[];
  onKeys: string[];
  cornerLabel: string;
  focus: GridCell;
  density?: "roomy" | "dense";
  onFocus: (cell: GridCell) => void;
  onToggle?: (i: number, j: number) => void;
}

/**
 * The woven mat A × A: row x, column y holds the pair ⟨x, y⟩. Dyed cells are the pairs in the
 * relation; the diagonal ⟨x, x⟩ carries a thin gold thread. Cells dye with a staggered delay so a
 * new rule visibly sweeps across the mat.
 */
export function RelSetPairGrid({ labels, onKeys, cornerLabel, focus, density = "roomy", onFocus, onToggle }: RelSetPairGridProps) {
  const n = labels.length;
  const minCol = density === "roomy" ? "3.4rem" : "1.6rem";
  return (
    <div
      className={s.grid()}
      style={{ gridTemplateColumns: `minmax(2.2rem, auto) repeat(${n}, minmax(${minCol}, 1fr))` }}
      onMouseLeave={() => onFocus(null)}
    >
      <div className={s.corner()}>{cornerLabel}</div>
      {map(labels, (y) => (
        <div key={`h-${y}`} className={s.head()}>{y}</div>
      ))}
      {map(range(n), (i) => (
        <React.Fragment key={`r-${labels[i]}`}>
          <div className={s.head()}>{labels[i]}</div>
          {map(range(n), (j) => {
            const on = includes(onKeys, cellKey(i, j));
            return (
              <button
                key={cellKey(i, j)}
                type="button"
                title={`⟨${labels[i]}, ${labels[j]}⟩`}
                onMouseEnter={() => onFocus({ i, j })}
                onFocus={() => onFocus({ i, j })}
                onClick={() => (onToggle ? onToggle(i, j) : onFocus({ i, j }))}
                style={{ transitionDelay: `${(i + j) * 22}ms` }}
                className={s.cell({
                  on,
                  diagonal: i === j,
                  focus: focus?.i === i && focus?.j === j,
                  density,
                })}
              >
                {density === "roomy" ? `⟨${labels[i]}, ${labels[j]}⟩` : <span className={s.dot({ on })} />}
              </button>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
