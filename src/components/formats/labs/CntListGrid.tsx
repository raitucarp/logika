"use client";

import React from "react";
import { Check } from "lucide-react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntHouse } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { differences, type Grid, type Members } from "./cnt-math";
import { cnt } from "./CantorLabs.styles";

interface CntListGridProps {
  houses: CntHouse[];
  grid: Grid;
  bar: Members;
  built: number;
  compare: number | null;
  cornerLabel: string;
  listName: string;
  barName: string;
  onToggle: (x: number, y: number) => void;
  onPickRow: (x: number) => void;
}

/** A decided place of the list nobody holds, the next one to decide, or one still blank. */
const barTone = (y: number, built: number, on: boolean) =>
  match({ decided: y < built, on })
    .with({ decided: false }, () => "blank" as const)
    .with({ on: true }, () => "on" as const)
    .otherwise(() => "off" as const);

/**
 * Mpok Romlah's sheet: row x is the guest list g(x) of house x, column y says whether house y is invited. The
 * diagonal (is x on its own list?) wears a gold ring; the last row is the list nobody holds, filled in house by
 * house; a compared row marks, with a dashed outline, the places where it and that list disagree.
 */
export function CntListGrid({ houses, grid, bar, built, compare, cornerLabel, listName, barName, onToggle, onPickRow }: CntListGridProps) {
  const done = built >= grid.length;
  const differ = compare !== null && done ? differences(grid, compare, bar) : [];
  return (
    <div className={cnt.sheet()}>
      <table className={cnt.table()}>
        <thead>
          <tr>
            <th className={cnt.corner()}>{cornerLabel}</th>
            {map(houses, (h) => <th key={h.id} className={cnt.head()}>{h.short}</th>)}
          </tr>
        </thead>
        <tbody>
          {map(grid, (row, x) => (
            <tr key={houses[x]?.id ?? x}>
              <th>
                <button type="button" onClick={() => onPickRow(x)} aria-pressed={compare === x} className={cnt.rowHead({ active: compare === x })}>
                  <RichMathText text={fill(listName, { x: houses[x]?.short ?? "" })} />
                </button>
              </th>
              {map(row, (on, y) => (
                <td key={y}>
                  <button
                    type="button"
                    aria-label={`${houses[x]?.short} → ${houses[y]?.short}`}
                    aria-pressed={on}
                    onClick={() => onToggle(x, y)}
                    className={cnt.cell({ on, diag: x === y, differ: compare === x && includes(differ, y) })}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th className={cnt.barHead()}><RichMathText text={barName} /></th>
            {map(bar, (on, y) => (
              <td key={y}>
                <span className={cnt.barCell({ tone: barTone(y, built, on), next: y === built })}>
                  {y < built && on && <Check className="h-4 w-4" />}
                </span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
