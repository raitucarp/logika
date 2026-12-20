"use client";

import React, { useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type { OpsBenchConfig, OpsMember, OpsOperationCopy } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey } from "./relset-math";
import type { BenchOutcome } from "./ops-bench-outcome";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsBenchResultProps {
  readonly config: OpsBenchConfig;
  readonly members: OpsMember[];
  readonly operation: OpsOperationCopy;
  readonly outcome: BenchOutcome;
}

const OPS_BENCH_RESULT = {
  grid: { density: "dense" },
  emptyDetail: { className: prop.detail({ tone: "idle" }) },
} as const;

/** Right side of the bench: the result as arrows (and as a grid), its listing, and where each output came from. */
export function OpsBenchResult({ config, members, operation, outcome }: OpsBenchResultProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [cell, setCell] = useState<GridCell>(null);
  const ids = map(members, "id");
  const chosen = find(outcome.items, { key: picked ?? "" });
  const focus = chosen?.pair ? { present: [chosen.pair], missing: [], isHolding: false } : outcome.focus;
  const onKeys = map(outcome.drawn, ([x, y]) => cellKey(ids.indexOf(x), ids.indexOf(y)));
  const hasCut = operation.id === "restrict" && !isEmpty(outcome.focus?.missing);

  const texRows = map(outcome.texLines, (tex) => <FormulaBox key={tex} tex={tex} />);
  const cutNote = hasCut ? <RichLine className={prop.note()} text={config.cutNote} /> : null;
  const gridPanel = outcome.isRelation ? (
    <LabelledRow className={prop.panel()} label={config.gridLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <RelSetPairGrid
        labels={ids}
        onKeys={onKeys}
        cornerLabel={config.gridCorner}
        focus={cell}
        {...OPS_BENCH_RESULT.grid}
        onFocus={setCell}
      />
    </LabelledRow>
  ) : null;
  const itemButtons = map(outcome.items, ({ key, lines, tex }) => {
    const togglePicked = () => setPicked(picked === key ? null : key);
    const itemLines = map(lines, (line) => <RichMathText key={line} text={line} />);
    return (
      <button key={key} type={BUTTON_TYPE} onClick={togglePicked} className={ops.item({ active: picked === key })}>
        <span className={ops.itemTex()}>
          <MathTex tex={tex} />
        </span>
        <span className={ops.itemLines()}>{itemLines}</span>
      </button>
    );
  });
  const resultItems = outcome.isEmptyResult ? (
    <RichLine className={OPS_BENCH_RESULT.emptyDetail.className} text={operation.emptyNote} />
  ) : (
    <div className={ops.items()}>{itemButtons}</div>
  );
  return (
    <LabelledRow className={prop.panel()} label={config.resultLabel}>
      <div className={prop.graphFrame()}>
        <PropArrowGraph stalls={members} rel={outcome.drawn} focus={focus} />
        <div className={ops.texStack()}>{texRows}</div>
      </div>
      {cutNote}
      {gridPanel}
      <span className={lab.label()}>{config.producersLabel}</span>
      {resultItems}
    </LabelledRow>
  );
}
