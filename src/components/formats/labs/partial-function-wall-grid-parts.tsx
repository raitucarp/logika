import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionSignal } from "@/data/schema/partial-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { hasEntry, type Entry, type SignalStatus } from "./partial-function-book-math";
import { partialFunction } from "./PartialLabs.styles";

const whenDefined = () => "plain" as const;

const whenUndefined = () => "dark" as const;

const otherwiseClash = () => "clash" as const;

const columnOf = (status: SignalStatus) =>
  match(status).with("defined", whenDefined).with("undefined", whenUndefined).otherwise(otherwiseClash);

const whenNotOn = () => "off" as const;

const otherwiseOn = () => "on" as const;

const dotOf = (isOn: boolean, status: SignalStatus) =>
  match({ isOn, status })
    .with({ isOn: false }, whenNotOn)
    .with({ status: "clash" }, otherwiseClash)
    .otherwise(otherwiseOn);

interface WallRowProps {
  readonly signals: PartialFunctionSignal[];
  readonly entries: Entry[];
  readonly id: string;
  readonly statusOf: (x: string) => SignalStatus;
  readonly onCell: ((x: string, y: string) => void) | undefined;
  readonly name: string;
}

/** One row of the wall. */
export function WallRow({ signals, entries, id, statusOf, onCell, name }: WallRowProps) {
  const renderRowCell = (signal: PartialFunctionSignal) => {
    const isOn = hasEntry(entries, signal.id, id);
    const status = statusOf(signal.id);
    const clickCell = () => onCell?.(signal.id, id);
    const cellKey = `${signal.id}-${id}`;
    const cellTitle = `⟨${signal.id}, ${id}⟩`;
    return (
      <button
        key={cellKey}
        type={BUTTON_TYPE}
        title={cellTitle}
        aria-pressed={isOn}
        disabled={!onCell}
        onClick={clickCell}
        className={partialFunction.cell({ column: columnOf(status), clickable: Boolean(onCell) })}
      >
        <span className={partialFunction.dot({ state: dotOf(isOn, status) })} />
      </button>
    );
  };
  const rowCells = map(signals, renderRowCell);
  return (
    <React.Fragment>
      <div className={partialFunction.rowHead()} title={name}>
        {id}
      </div>
      {rowCells}
    </React.Fragment>
  );
}
