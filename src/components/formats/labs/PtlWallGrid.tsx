"use client";

import React from "react";
import { find, map, reverse } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlSignal, PtlTableCopy } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { hasEntry, type BookReading, type Entry, type SignalStatus } from "./ptl-book-math";
import { ptl } from "./PartialLabs.styles";

interface PtlWallGridProps {
  signals: PtlSignal[];
  replies: PtlMember[];
  entries: Entry[];
  reading: BookReading;
  copy: PtlTableCopy;
  onCell?: (x: string, y: string) => void;
}

const markOf = (copy: PtlTableCopy, status: SignalStatus) =>
  match(status)
    .with("defined", () => copy.definedMark)
    .with("undefined", () => copy.undefinedMark)
    .otherwise(() => copy.clashMark);

const columnOf = (status: SignalStatus) =>
  match(status)
    .with("defined", () => "plain" as const)
    .with("undefined", () => "dark" as const)
    .otherwise(() => "clash" as const);

const dotOf = (on: boolean, status: SignalStatus) =>
  match({ on, status })
    .with({ on: false }, () => "off" as const)
    .with({ status: "clash" }, () => "clash" as const)
    .otherwise(() => "on" as const);

/**
 * Nurul's chalk wall: one column per signal of A (its lantern glass along the bottom), one row per reply
 * of B (first reply lowest). A chalk dot in column x, row y is the pair ⟨x, y⟩; under every column the
 * wall says f(x)↓, f(x)↑, or that the column holds two dots.
 */
export function PtlWallGrid({ signals, replies, entries, reading, copy, onCell }: PtlWallGridProps) {
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";
  return (
    <div className={ptl.wall()}>
      <div className={ptl.axisCaption({ className: "mb-2 text-left" })}><RichMathText text={copy.rowsCaption} /></div>
      <div className={ptl.grid()} style={{ gridTemplateColumns: `minmax(3rem, auto) repeat(${signals.length}, minmax(2.4rem, 1fr))` }}>
        {map(reverse([...replies]), (r) => (
          <React.Fragment key={`r-${r.id}`}>
            <div className={ptl.rowHead()} title={r.name}>{r.id}</div>
            {map(signals, (s) => {
              const on = hasEntry(entries, s.id, r.id);
              const status = statusOf(s.id);
              return (
                <button
                  key={`${s.id}-${r.id}`}
                  type="button"
                  title={`⟨${s.id}, ${r.id}⟩`}
                  aria-pressed={on}
                  disabled={!onCell}
                  onClick={() => onCell?.(s.id, r.id)}
                  className={ptl.cell({ column: columnOf(status), clickable: Boolean(onCell) })}
                >
                  <span className={ptl.dot({ state: dotOf(on, status) })} />
                </button>
              );
            })}
          </React.Fragment>
        ))}
        <div className={ptl.corner()}>{copy.corner}</div>
        {map(signals, (s) => (
          <div key={`c-${s.id}`} className={ptl.colHead({ tone: statusOf(s.id) })} style={{ backgroundColor: s.color }} title={s.name}>
            {s.id}
          </div>
        ))}
        <div className={ptl.corner()}><RichMathText text={copy.statusHead} /></div>
        {map(signals, (s) => (
          <div key={`m-${s.id}`} className={ptl.status({ tone: statusOf(s.id) })}>{markOf(copy, statusOf(s.id))}</div>
        ))}
      </div>
      <div className={ptl.axisCaption({ className: "mt-2" })}><RichMathText text={copy.columnsCaption} /></div>
    </div>
  );
}
