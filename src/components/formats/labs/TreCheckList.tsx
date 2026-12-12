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
  config: TreesCheckerConfig;
  verdicts: ConditionVerdict[];
  root: string | null;
}

/** The three demands of the definition, checked one by one; the first that breaks names its witness. */
export function TreCheckList({ config, verdicts, root }: TreCheckListProps) {
  return (
    <ol className={tre.conditionList()}>
      {map(verdicts, (v) => {
        const copy = find(config.conditions, { id: v.id });
        if (!copy) return null;
        const tag = match(v.status)
          .with("holds", () => config.holdsTag)
          .with("breaks", () => config.breaksTag)
          .with("pending", () => config.pendingTag)
          .exhaustive();
        const note = match(v.status)
          .with("holds", () => fillTemplate(copy.holdsNote, { r: root ?? "" }))
          .with("breaks", () => fillTemplate(copy.breakNote, witnessSlots(v.witness)))
          .with("pending", () => config.pendingNote)
          .exhaustive();
        return (
          <li key={v.id} className={tre.condition({ status: v.status })}>
            <div className={tre.conditionHead()}>
              <span className={tre.conditionName()}>{copy.name}</span>
              <span className={tre.statusTag({ status: v.status })}>{tag}</span>
            </div>
            <p><RichMathText text={copy.definition} /></p>
            <p className={tre.conditionNote()}><RichMathText text={note} /></p>
          </li>
        );
      })}
    </ol>
  );
}
