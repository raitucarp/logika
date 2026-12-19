"use client";

import React, { useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import type { OpsBenchConfig, OpsMember, OpsOperationCopy } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { PropArrowGraph } from "./PropArrowGraph";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey } from "./relset-math";
import type { BenchOutcome } from "./ops-bench-outcome";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsBenchResultProps {
  readonly config: OpsBenchConfig;
  readonly members: OpsMember[];
  readonly operation: OpsOperationCopy;
  readonly outcome: BenchOutcome;
}

/** Right side of the bench: the result as arrows (and as a grid), its listing, and where each output came from. */
export function OpsBenchResult({ config, members, operation, outcome }: OpsBenchResultProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [cell, setCell] = useState<GridCell>(null);
  const ids = map(members, "id");
  const chosen = find(outcome.items, { key: picked ?? "" });
  const focus = chosen?.pair ? { present: [chosen.pair], missing: [], isHolding: false } : outcome.focus;
  const onKeys = map(outcome.drawn, ([x, y]) => cellKey(ids.indexOf(x), ids.indexOf(y)));
  const hasCut = operation.id === "restrict" && !isEmpty(outcome.focus?.missing);

  const texRows = map(outcome.texLines, (tex) => (
    <div key={tex}><MathTex tex={tex} /></div>
  ));
  const cutNote = hasCut ? <p className={prop.note()}><RichMathText text={config.cutNote} /></p> : null;
  const gridPanel = outcome.isRelation ? (
    <div className={prop.panel()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.gridLabel}</span>
      <RelSetPairGrid labels={ids} onKeys={onKeys} cornerLabel={config.gridCorner} focus={cell} density="dense" onFocus={setCell} />
    </div>
  ) : null;
  const itemButtons = map(outcome.items, ({ key, lines, tex }) => {
    const togglePicked = () => setPicked(picked === key ? null : key);
    const itemLines = map(lines, (line) => (
      <RichMathText key={line} text={line} />
    ));
    return (
      <button
        key={key}
        type="button"
        onClick={togglePicked}
        className={ops.item({ active: picked === key })}
      >
        <span className={ops.itemTex()}><MathTex tex={tex} /></span>
        <span className={ops.itemLines()}>
          {itemLines}
        </span>
      </button>
    );
  });
  const resultItems = outcome.isEmptyResult ? (
    <p className={prop.detail({ tone: "idle" })}><RichMathText text={operation.emptyNote} /></p>
  ) : (
    <div className={ops.items()}>
      {itemButtons}
    </div>
  );
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.resultLabel}</span>
      <div className={prop.graphFrame()}>
        <PropArrowGraph stalls={members} rel={outcome.drawn} focus={focus} />
        <div className={ops.texStack()}>
          {texRows}
        </div>
      </div>
      {cutNote}

      {gridPanel}

      <span className={lab.label()}>{config.producersLabel}</span>
      {resultItems}
    </div>
  );
}
