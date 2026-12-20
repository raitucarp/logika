"use client";

import React, { useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type {
  OperationsBenchConfiguration,
  OperationsMember,
  OperationsOperationCopy,
} from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { RelationSetPairGrid, type GridCell } from "./RelationSetPairGrid";
import { cellKey } from "./relation-set-math";
import type { BenchOutcome, BenchItem } from "./operations-bench-outcome";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { operations } from "./OperationsLabs.styles";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

interface OperationsBenchResultProps {
  readonly configuration: OperationsBenchConfiguration;
  readonly members: OperationsMember[];
  readonly operation: OperationsOperationCopy;
  readonly outcome: BenchOutcome;
}

const OPERATIONS_BENCH_RESULT = {
  grid: { density: "dense" },
  emptyDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

const renderTexRow = (tex: string) => <FormulaBox key={tex} tex={tex} />;
const renderItemLine = (line: string) => <RichMathText key={line} text={line} />;

/** Right side of the bench: the result as arrows (and as a grid), its listing, and where each output came from. */
export function OperationsBenchResult({ configuration, members, operation, outcome }: OperationsBenchResultProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [cell, setCell] = useState<GridCell>(null);
  const ids = map(members, "id");
  const chosen = find(outcome.items, { key: picked ?? "" });
  const focus = chosen?.pair ? { present: [chosen.pair], missing: [], isHolding: false } : outcome.focus;
  const createOnKey = ([x, y]: PropertiesArrow) => cellKey(ids.indexOf(x), ids.indexOf(y));
  const onKeys = map(outcome.drawn, createOnKey);
  const hasCut = operation.id === "restrict" && !isEmpty(outcome.focus?.missing);

  const texRows = map(outcome.texLines, renderTexRow);
  const cutNote = hasCut ? <RichLine className={prop.note()} text={configuration.cutNote} /> : null;
  const gridPanel = outcome.isRelation ? (
    <LabelledRow className={prop.panel()} label={configuration.gridLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <RelationSetPairGrid
        labels={ids}
        onKeys={onKeys}
        cornerLabel={configuration.gridCorner}
        focus={cell}
        {...OPERATIONS_BENCH_RESULT.grid}
        onFocus={setCell}
      />
    </LabelledRow>
  ) : null;
  const renderItemButton = ({ key, lines, tex }: BenchItem) => {
    const togglePicked = () => setPicked(picked === key ? null : key);
    const itemLines = map(lines, renderItemLine);
    return (
      <button
        key={key}
        type={BUTTON_TYPE}
        onClick={togglePicked}
        className={operations.item({ active: picked === key })}
      >
        <span className={operations.itemTex()}>
          <MathTex tex={tex} />
        </span>
        <span className={operations.itemLines()}>{itemLines}</span>
      </button>
    );
  };
  const itemButtons = map(outcome.items, renderItemButton);
  const resultItems = outcome.isEmptyResult ? (
    <RichLine className={OPERATIONS_BENCH_RESULT.emptyDetail.className} text={operation.emptyNote} />
  ) : (
    <div className={operations.items()}>{itemButtons}</div>
  );
  return (
    <LabelledRow className={prop.panel()} label={configuration.resultLabel}>
      <div className={prop.graphFrame()}>
        <PropArrowGraph stalls={members} relation={outcome.drawn} focus={focus} />
        <div className={operations.texStack()}>{texRows}</div>
      </div>
      {cutNote}
      {gridPanel}
      <span className={lab.label()}>{configuration.producersLabel}</span>
      {resultItems}
    </LabelledRow>
  );
}
