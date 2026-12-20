"use client";

import React from "react";
import { find } from "lodash-es";
import type { OpsMember, OpsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy, PropertiesArrow } from "@/data/schema/properties-lab";
import { FormulaBox } from "./FormulaBox";
import { PropArrowGraph } from "./PropArrowGraph";
import { pairsTex } from "./ops-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { prop } from "./PropertiesLabs.styles";

interface RelationGraphProps {
  readonly copy: PropertiesGraphCopy;
  readonly names: OpsRelationNames;
  readonly r: ReturnType<typeof usePropRelation>;
  readonly s: ReturnType<typeof usePropRelation>;
  readonly members: OpsMember[];
  readonly active: {
    rel: PropertiesArrow[];
    selected: string | null;
    clickNode: (id: string) => PropertiesArrow[] | null;
    replace: (next: PropertiesArrow[]) => void;
  };
  readonly draw: (id: string) => void;
}

/** The relation being drawn, as arrows and as a set. */
export function RelationGraph({ copy, names, r, s, members, active, draw }: RelationGraphProps) {
  const selectedName = find(members, { id: active.selected ?? "" })?.name;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const firstTex = `${names.first} = ${pairsTex(r.rel)}`;
  const secondTex = `${names.second} = ${pairsTex(s.rel)}`;
  return (
    <div className={prop.graphFrame()}>
      <PropArrowGraph stalls={members} rel={active.rel} selected={active.selected} onNodeClick={draw} />
      <p className={prop.graphHint()}>{graphHint}</p>
      <div className={prop.relationBox()}>
        <FormulaBox tex={firstTex} />
        <FormulaBox tex={secondTex} />
      </div>
    </div>
  );
}
