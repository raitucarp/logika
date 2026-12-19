"use client";

import React from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesCheckerConfig } from "@/data/schema/trees-lab";
import { RichMathText } from "@/components/RichMathText";
import { fillTemplate } from "./ord-poset-math";
import { witnessSlots, type ConditionVerdict } from "./tre-check-math";
import { tre } from "./TreesLabs.styles";

interface TreCheckListProps {
  readonly config: TreesCheckerConfig;
  readonly verdicts: ConditionVerdict[];
  readonly root: string | null;
}

/** The three demands of the definition, checked one by one; the first that breaks names its witness. */
export function TreCheckList({ config, verdicts, root }: TreCheckListProps) {
  const conditionRows = map(verdicts, ({ id, status, witness }) => {
    const copy = find(config.conditions, { id });
    if (!copy) return null;
    const tag = match(status)
      .with("holds", () => config.holdsTag)
      .with("breaks", () => config.breaksTag)
      .with("pending", () => config.pendingTag)
      .exhaustive();
    const note = match(status)
      .with("holds", () => fillTemplate(copy.holdsNote, { r: root ?? "" }))
      .with("breaks", () => fillTemplate(copy.breakNote, witnessSlots(witness)))
      .with("pending", () => config.pendingNote)
      .exhaustive();
    return (
      <li key={id} className={tre.condition({ status })}>
        <div className={tre.conditionHead()}>
          <span className={tre.conditionName()}>{copy.name}</span>
          <span className={tre.statusTag({ status })}>{tag}</span>
        </div>
        <p><RichMathText text={copy.definition} /></p>
        <p className={tre.conditionNote()}><RichMathText text={note} /></p>
      </li>
    );
  });
  return (
    <ol className={tre.conditionList()}>
      {conditionRows}
    </ol>
  );
}
