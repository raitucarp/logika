"use client";

import { PiCheckBold } from "react-icons/pi";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CountHouse } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { fill } from "./inverse-math-text";
import { differences } from "./count-math";
import { count } from "./CantorLabs.styles";
import type { BarRowProps, CountListGridProps, ListRowProps } from "./count-list-grid-types";

const whenNotDecided = () => "blank" as const;
const whenOn = () => "on" as const;
const otherwiseOff = () => "off" as const;

/** A decided place of the list nobody holds, the next one to decide, or one still blank. */
const barTone = (y: number, built: number, isOn: boolean) =>
  match({ isDecided: y < built, isOn })
    .with({ isDecided: false }, whenNotDecided)
    .with({ isOn: true }, whenOn)
    .otherwise(otherwiseOff);

/** The new list, built by changing every entry on the diagonal. */
function BarRow({ bar, built, barName }: BarRowProps) {
  const renderBarCell = (isOn: boolean, y: number) => {
    const barMark = y < built && isOn ? <PiCheckBold className={ICON_SIZES.md} /> : null;
    return (
      <td key={y}>
        <span className={count.barCell({ tone: barTone(y, built, isOn), next: y === built })}>{barMark}</span>
      </td>
    );
  };
  const barCells = map(bar, renderBarCell);
  return (
    <tr>
      <th className={count.barHead()}>
        <RichMathText text={barName} />
      </th>
      {barCells}
    </tr>
  );
}

/** One list of the table, its diagonal entry marked. */
function ListRow({ onPickRow, x, row, onToggle, houses, compare, differ, listName }: ListRowProps) {
  const pickThisRow = () => onPickRow(x);
  const renderIsOn = (isOn: boolean, y: number) => {
    const toggleCell = () => onToggle(x, y);
    const cellAriaLabel = `${houses[x]?.short} → ${houses[y]?.short}`;
    return (
      <td key={y}>
        <button
          type={BUTTON_TYPE}
          aria-label={cellAriaLabel}
          aria-pressed={isOn}
          onClick={toggleCell}
          className={count.cell({ on: isOn, diagonal: x === y, differ: compare === x && includes(differ, y) })}
        >
          <PiCheckBold className={ICON_SIZES.md} />
        </button>
      </td>
    );
  };
  const listCells = map(row, renderIsOn);
  const listNameText = fill(listName, { x: houses[x]?.short ?? "" });
  return (
    <tr>
      <th>
        <button
          type={BUTTON_TYPE}
          onClick={pickThisRow}
          aria-pressed={compare === x}
          className={count.rowHead({ active: compare === x })}
        >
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
export function CountListGrid({
  houses,
  grid,
  bar,
  built,
  compare,
  cornerLabel,
  listName,
  barName,
  onToggle,
  onPickRow,
}: CountListGridProps) {
  const isDone = built >= grid.length;
  const differ = compare !== null && isDone ? differences(grid, compare, bar) : [];
  const renderHouseHead = ({ id, short }: CountHouse) => (
    <th key={id} className={count.head()}>
      {short}
    </th>
  );
  const houseHeads = map(houses, renderHouseHead);
  const renderListRow = (row: boolean[], x: number) => {
    const rowKey = houses[x]?.id ?? x;
    return (
      <ListRow
        key={rowKey}
        onPickRow={onPickRow}
        x={x}
        row={row}
        onToggle={onToggle}
        houses={houses}
        compare={compare}
        differ={differ}
        listName={listName}
      />
    );
  };
  const listRows = map(grid, renderListRow);

  return (
    <div className={count.sheet()}>
      <table className={count.table()}>
        <thead>
          <tr>
            <th className={count.corner()}>{cornerLabel}</th>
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
