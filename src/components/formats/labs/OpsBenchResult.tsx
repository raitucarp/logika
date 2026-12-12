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
  config: OpsBenchConfig;
  members: OpsMember[];
  operation: OpsOperationCopy;
  outcome: BenchOutcome;
}

/** Right side of the bench: the result as arrows (and as a grid), its listing, and where each output came from. */
export function OpsBenchResult({ config, members, operation, outcome }: OpsBenchResultProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [cell, setCell] = useState<GridCell>(null);
  const ids = map(members, "id");
  const chosen = find(outcome.items, { key: picked ?? "" });
  const focus = chosen?.pair ? { present: [chosen.pair], missing: [], holds: false } : outcome.focus;
  const onKeys = map(outcome.drawn, ([x, y]) => cellKey(ids.indexOf(x), ids.indexOf(y)));
  const hasCut = operation.id === "restrict" && !isEmpty(outcome.focus?.missing);

  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.resultLabel}</span>
      <div className={prop.graphFrame()}>
        <PropArrowGraph stalls={members} rel={outcome.drawn} focus={focus} />
        <div className={ops.texStack()}>
          {map(outcome.texLines, (tex) => (
            <div key={tex}><MathTex tex={tex} /></div>
          ))}
        </div>
      </div>
      {hasCut && <p className={prop.note()}><RichMathText text={config.cutNote} /></p>}

      {outcome.isRelation && (
        <div className={prop.panel()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.gridLabel}</span>
          <RelSetPairGrid labels={ids} onKeys={onKeys} cornerLabel={config.gridCorner} focus={cell} density="dense" onFocus={setCell} />
        </div>
      )}

      <span className={lab.label()}>{config.producersLabel}</span>
      {outcome.empty ? (
        <p className={prop.detail({ tone: "idle" })}><RichMathText text={operation.emptyNote} /></p>
      ) : (
        <div className={ops.items()}>
          {map(outcome.items, (item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPicked(picked === item.key ? null : item.key)}
              className={ops.item({ active: picked === item.key })}
            >
              <span className={ops.itemTex()}><MathTex tex={item.tex} /></span>
              <span className={ops.itemLines()}>
                {map(item.lines, (line) => (
                  <RichMathText key={line} text={line} />
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
