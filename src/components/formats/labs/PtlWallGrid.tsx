"use client";

import React from "react";
import { find, map, reverse } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlSignal, PtlTableCopy } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { hasEntry, type BookReading, type Entry, type SignalStatus } from "./ptl-book-math";
import { ptl } from "./PartialLabs.styles";

interface PtlWallGridProps {
  readonly signals: PtlSignal[];
  readonly replies: PtlMember[];
  readonly entries: Entry[];
  readonly reading: BookReading;
  readonly copy: PtlTableCopy;
  readonly onCell?: (x: string, y: string) => void;
}

const markOf = ({ definedMark, undefinedMark, clashMark }: PtlTableCopy, status: SignalStatus) =>
  match(status)
    .with("defined", () => definedMark)
    .with("undefined", () => undefinedMark)
    .otherwise(() => clashMark);

const columnOf = (status: SignalStatus) =>
  match(status)
    .with("defined", () => "plain" as const)
    .with("undefined", () => "dark" as const)
    .otherwise(() => "clash" as const);

const dotOf = (isOn: boolean, status: SignalStatus) =>
  match({ isOn, status })
    .with({ isOn: false }, () => "off" as const)
    .with({ status: "clash" }, () => "clash" as const)
    .otherwise(() => "on" as const);

/**
 * Nurul's chalk wall: one column per signal of A (its lantern glass along the bottom), one row per reply
 * of B (first reply lowest). A chalk dot in column x, row y is the pair ⟨x, y⟩; under every column the
 * wall says f(x)↓, f(x)↑, or that the column holds two dots.
 */
export function PtlWallGrid({ signals, replies, entries, reading, copy, onCell }: PtlWallGridProps) {
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(3rem, auto) repeat(${signals.length}, minmax(2.4rem, 1fr))` };
  const wallRows = map(reverse([...replies]), ({ id, name }) => {
    const rowCells = map(signals, (s) => {
      const isOn = hasEntry(entries, s.id, id);
      const status = statusOf(s.id);
      const clickCell = () => onCell?.(s.id, id);
      return (
        <button
          key={`${s.id}-${id}`}
          type="button"
          title={`⟨${s.id}, ${id}⟩`}
          aria-pressed={isOn}
          disabled={!onCell}
          onClick={clickCell}
          className={ptl.cell({ column: columnOf(status), clickable: Boolean(onCell) })}
        >
          <span className={ptl.dot({ state: dotOf(isOn, status) })} />
        </button>
      );
    });
    return (
      <React.Fragment key={`r-${id}`}>
        <div className={ptl.rowHead()} title={name}>{id}</div>
        {rowCells}
      </React.Fragment>
    );
  });
  const columnHeads = map(signals, ({ color, id, name }) => {
    const swatchStyle: React.CSSProperties = { backgroundColor: color };
    return (
      <div key={`c-${id}`} className={ptl.colHead({ tone: statusOf(id) })} style={swatchStyle} title={name}>
        {id}
      </div>
    );
  });
  const statusCells = map(signals, ({ id }) => (
    <div key={`m-${id}`} className={ptl.status({ tone: statusOf(id) })}>{markOf(copy, statusOf(id))}</div>
  ));
  return (
    <div className={ptl.wall()}>
      <div className={ptl.axisCaption({ className: "mb-2 text-left" })}><RichMathText text={copy.rowsCaption} /></div>
      <div className={ptl.grid()} style={gridStyle}>
        {wallRows}
        <div className={ptl.corner()}>{copy.corner}</div>
        {columnHeads}
        <div className={ptl.corner()}><RichMathText text={copy.statusHead} /></div>
        {statusCells}
      </div>
      <div className={ptl.axisCaption({ className: "mt-2" })}><RichMathText text={copy.columnsCaption} /></div>
    </div>
  );
}
