"use client";

import React from "react";
import { find } from "lodash-es";
import type { OperationsMember, OperationsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy, PropertiesArrow } from "@/data/schema/properties-lab";
import { FormulaBox } from "./FormulaBox";
import { PropArrowGraph } from "./PropArrowGraph";
import { pairsTex } from "./operations-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { prop } from "./PropertiesLabs.styles";

interface RelationGraphProps {
  readonly copy: PropertiesGraphCopy;
  readonly names: OperationsRelationNames;
  readonly firstRelation: ReturnType<typeof usePropRelation>;
  readonly secondRelation: ReturnType<typeof usePropRelation>;
  readonly members: OperationsMember[];
  readonly active: {
    relation: PropertiesArrow[];
    selected: string | null;
    clickNode: (id: string) => PropertiesArrow[] | null;
    replace: (next: PropertiesArrow[]) => void;
  };
  readonly draw: (id: string) => void;
}

/** The relation being drawn, as arrows and as a set. */
export function RelationGraph({
  copy,
  names,
  firstRelation,
  secondRelation,
  members,
  active,
  draw,
}: RelationGraphProps) {
  const selectedName = find(members, { id: active.selected ?? "" })?.name;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const firstTex = `${names.first} = ${pairsTex(firstRelation.relation)}`;
  const secondTex = `${names.second} = ${pairsTex(secondRelation.relation)}`;
  return (
    <div className={prop.graphFrame()}>
      <PropArrowGraph stalls={members} relation={active.relation} selected={active.selected} onNodeClick={draw} />
      <p className={prop.graphHint()}>{graphHint}</p>
      <div className={prop.relationBox()}>
        <FormulaBox tex={firstTex} />
        <FormulaBox tex={secondTex} />
      </div>
    </div>
  );
}
