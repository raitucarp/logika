"use client";

import React from "react";
import { Check } from "lucide-react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntHouse } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { fill } from "./inv-math";
import { differences, type Grid, type Members } from "./cnt-math";
import { cnt } from "./CantorLabs.styles";

interface CntListGridProps {
  readonly houses: CntHouse[];
  readonly grid: Grid;
  readonly bar: Members;
  readonly built: number;
  readonly compare: number | null;
  readonly cornerLabel: string;
  readonly listName: string;
  readonly barName: string;
  readonly onToggle: (x: number, y: number) => void;
  readonly onPickRow: (x: number) => void;
}

/** A decided place of the list nobody holds, the next one to decide, or one still blank. */
const barTone = (y: number, built: number, isOn: boolean) =>
  match({ isDecided: y < built, isOn })
    .with({ isDecided: false }, () => "blank" as const)
    .with({ isOn: true }, () => "on" as const)
    .otherwise(() => "off" as const);

interface BarRowProps {
  readonly bar: Members;
  readonly built: number;
  readonly barName: string;
}

/** The new list, built by changing every entry on the diagonal. */
function BarRow({ bar, built, barName }: BarRowProps) {
  const barCells = map(bar, (isOn, y) => {
    const barMark = y < built && isOn ? <Check className={ICON_SIZES.md} /> : null;
    return (
      <td key={y}>
        <span className={cnt.barCell({ tone: barTone(y, built, isOn), next: y === built })}>{barMark}</span>
      </td>
    );
  });
  return (
    <tr>
      <th className={cnt.barHead()}>
        <RichMathText text={barName} />
      </th>
      {barCells}
    </tr>
  );
}

interface ListRowProps {
  readonly onPickRow: (x: number) => void;
  readonly x: number;
  readonly row: boolean[];
  readonly onToggle: (x: number, y: number) => void;
  readonly houses: CntHouse[];
  readonly compare: number | null;
  readonly differ: number[];
  readonly listName: string;
}

/** One list of the table, its diagonal entry marked. */
function ListRow({ onPickRow, x, row, onToggle, houses, compare, differ, listName }: ListRowProps) {
  const pickThisRow = () => onPickRow(x);
  const listCells = map(row, (isOn, y) => {
    const toggleCell = () => onToggle(x, y);
    const cellAriaLabel = `${houses[x]?.short} → ${houses[y]?.short}`;
    return (
      <td key={y}>
        <button
          type={BUTTON_TYPE}
          aria-label={cellAriaLabel}
          aria-pressed={isOn}
          onClick={toggleCell}
          className={cnt.cell({ on: isOn, diag: x === y, differ: compare === x && includes(differ, y) })}
        >
          <Check className={ICON_SIZES.md} />
        </button>
      </td>
    );
  });
  const listNameText = fill(listName, { x: houses[x]?.short ?? "" });
  return (
    <tr>
      <th>
        <button type={BUTTON_TYPE} onClick={pickThisRow} aria-pressed={compare === x} className={cnt.rowHead({ active: compare === x })}>
          <RichMathText text={listNameText} />
        </button>
      </th>
      {listCells}
    </tr>
  );
}

/**
 * Mpok Romlah's sheet: row x is the guest list g(x) of house x, column y says whether house y is invited. The
 * diagonal (is x on its own list?) wears a gold ring; the last row is the list nobody holds, filled in house by
 * house; a compared row marks, with a dashed outline, the places where it and that list disagree.
 */
export function CntListGrid({ houses, grid, bar, built, compare, cornerLabel, listName, barName, onToggle, onPickRow }: CntListGridProps) {
  const isDone = built >= grid.length;
  const differ = compare !== null && isDone ? differences(grid, compare, bar) : [];
  const houseHeads = map(houses, ({ id, short }) => (
    <th key={id} className={cnt.head()}>
      {short}
    </th>
  ));
  const listRows = map(grid, (row, x) => (
    <ListRow
      key={houses[x]?.id ?? x}
      onPickRow={onPickRow}
      x={x}
      row={row}
      onToggle={onToggle}
      houses={houses}
      compare={compare}
      differ={differ}
      listName={listName}
    />
  ));

  return (
    <div className={cnt.sheet()}>
      <table className={cnt.table()}>
        <thead>
          <tr>
            <th className={cnt.corner()}>{cornerLabel}</th>
            {houseHeads}
          </tr>
        </thead>
        <tbody>
          {listRows}
          <BarRow bar={bar} built={built} barName={barName} />
        </tbody>
      </table>
    </div>
  );
}
