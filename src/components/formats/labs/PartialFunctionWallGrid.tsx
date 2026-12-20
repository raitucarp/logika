"use client";

import React from "react";
import { constant, find, map, reverse } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionMember, PartialFunctionSignal, PartialFunctionTableCopy } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { type BookReading, type Entry, type SignalStatus } from "./partial-function-book-math";
import { partialFunction } from "./PartialLabs.styles";
import { WallRow } from "./partial-function-wall-grid-parts";

interface PartialFunctionWallGridProps {
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionMember[];
  readonly entries: Entry[];
  readonly reading: BookReading;
  readonly copy: PartialFunctionTableCopy;
  readonly onCell?: (x: string, y: string) => void;
}

const markOf = ({ definedMark, undefinedMark, clashMark }: PartialFunctionTableCopy, status: SignalStatus) =>
  match(status)
    .with("defined", constant(definedMark))
    .with("undefined", constant(undefinedMark))
    .otherwise(constant(clashMark));

const PARTIAL_FUNCTION_WALL_GRID = {
  rowsCaption: { className: partialFunction.axisCaption({ className: "mb-2 text-left" }) },
  columnsCaption: { className: partialFunction.axisCaption({ className: "mt-2" }) },
} as const;

/**
 * Nurul's chalk wall: one column per signal of A (its lantern glass along the bottom), one row per reply
 * of B (first reply lowest). A chalk dot in column x, row y is the pair ⟨x, y⟩; under every column the
 * wall says f(x)↓, f(x)↑, or that the column holds two dots.
 */
export function PartialFunctionWallGrid({
  signals,
  replies,
  entries,
  reading,
  copy,
  onCell,
}: PartialFunctionWallGridProps) {
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";
  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `minmax(3rem, auto) repeat(${signals.length}, minmax(2.4rem, 1fr))`,
  };
  const renderWallRow = ({ id, name }: PartialFunctionMember) => {
    const rowKey = `r-${id}`;
    return (
      <WallRow
        key={rowKey}
        signals={signals}
        entries={entries}
        id={id}
        statusOf={statusOf}
        onCell={onCell}
        name={name}
      />
    );
  };
  const wallRows = map(reverse([...replies]), renderWallRow);
  const renderColumnHead = ({ color, id, name }: PartialFunctionSignal) => {
    const swatchStyle: React.CSSProperties = { backgroundColor: color };
    const columnKey = `c-${id}`;
    return (
      <div
        key={columnKey}
        className={partialFunction.columnHead({ tone: statusOf(id) })}
        style={swatchStyle}
        title={name}
      >
        {id}
      </div>
    );
  };
  const columnHeads = map(signals, renderColumnHead);
  const renderStatusCell = ({ id }: PartialFunctionSignal) => {
    const markKey = `m-${id}`;
    return (
      <div key={markKey} className={partialFunction.status({ tone: statusOf(id) })}>
        {markOf(copy, statusOf(id))}
      </div>
    );
  };
  const statusCells = map(signals, renderStatusCell);
  return (
    <div className={partialFunction.wall()}>
      <div {...PARTIAL_FUNCTION_WALL_GRID.rowsCaption}>
        <RichMathText text={copy.rowsCaption} />
      </div>
      <div className={partialFunction.grid()} style={gridStyle}>
        {wallRows}
        <div className={partialFunction.corner()}>{copy.corner}</div>
        {columnHeads}
        <div className={partialFunction.corner()}>
          <RichMathText text={copy.statusHead} />
        </div>
        {statusCells}
      </div>
      <div {...PARTIAL_FUNCTION_WALL_GRID.columnsCaption}>
        <RichMathText text={copy.columnsCaption} />
      </div>
    </div>
  );
}
