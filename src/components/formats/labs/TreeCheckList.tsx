"use client";

import React from "react";
import { constant, find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesCheckerConfiguration } from "@/data/schema/trees-lab";
import { RichLine } from "./RichLine";
import { fillTemplate } from "./order-poset-math";
import { witnessSlots } from "./tree-witness-focus";
import { type ConditionVerdict } from "./tree-check-types";
import { tree } from "./TreesLabs.styles";

interface TreeCheckListProps {
  readonly configuration: TreesCheckerConfiguration;
  readonly verdicts: ConditionVerdict[];
  readonly root: string | null;
}

/** The three demands of the definition, checked one by one; the first that breaks names its witness. */
export function TreeCheckList({ configuration, verdicts, root }: TreeCheckListProps) {
  const renderConditionRow = ({ id, status, witness }: ConditionVerdict) => {
    const copy = find(configuration.conditions, { id });
    if (!copy) return null;
    const tag = match(status)
      .with("holds", constant(configuration.holdsTag))
      .with("breaks", constant(configuration.breaksTag))
      .with("pending", constant(configuration.pendingTag))
      .exhaustive();
    const whenHolds = () => fillTemplate(copy.holdsNote, { r: root ?? "" });
    const whenBreaks = () => fillTemplate(copy.breakNote, witnessSlots(witness));
    const note = match(status)
      .with("holds", whenHolds)
      .with("breaks", whenBreaks)
      .with("pending", constant(configuration.pendingNote))
      .exhaustive();
    return (
      <li key={id} className={tree.condition({ status })}>
        <div className={tree.conditionHead()}>
          <span className={tree.conditionName()}>{copy.name}</span>
          <span className={tree.statusTag({ status })}>{tag}</span>
        </div>
        <RichLine text={copy.definition} />
        <RichLine className={tree.conditionNote()} text={note} />
      </li>
    );
  };
  const conditionRows = map(verdicts, renderConditionRow);
  return <ol className={tree.conditionList()}>{conditionRows}</ol>;
}
