"use client";

import React from "react";
import type { ReflexiveSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { FormulaBox } from "./FormulaBox";
import { isMember } from "./reflexive-membership-math";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

interface ReflexiveMembershipGridProps {
  readonly fence: ReflexiveSetItem[];
  readonly cornerTex: string;
}

/** Rows are x, columns are y; a lit cell means x ∈ y. */
export function ReflexiveMembershipGrid({ fence, cornerTex }: ReflexiveMembershipGridProps) {
  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `minmax(3.4rem, auto) repeat(${fence.length}, minmax(3.4rem, 1fr))`,
  };
  const renderColumnHead = ({ id, tex }: ReflexiveSetItem) => {
    const headKey = `head-${id}`;
    return <FormulaBox key={headKey} className={otherReflexive.gridHead()} tex={tex} />;
  };
  const columnHeads = fence.map(renderColumnHead);
  const renderGridRow = (x: ReflexiveSetItem) => {
    const renderRowCell = (y: ReflexiveSetItem) => {
      const isMemberCell = isMember(x, y);
      const membershipSign = isMemberCell ? "\\in" : "\\notin";
      const cellKey = `${x.id}-${y.id}`;
      return (
        <div key={cellKey} className={otherReflexive.gridCell({ member: isMemberCell })}>
          <MathTex tone={mathToneOn(isMemberCell)} tex={membershipSign} />
        </div>
      );
    };
    const rowCells = fence.map(renderRowCell);
    const rowKey = `row-${x.id}`;
    return (
      <React.Fragment key={rowKey}>
        <FormulaBox className={otherReflexive.gridHead()} tex={x.tex} />
        {rowCells}
      </React.Fragment>
    );
  };
  const gridRows = fence.map(renderGridRow);
  return (
    <div className={otherReflexive.grid()} style={gridStyle}>
      <FormulaBox className={otherReflexive.gridHead()} tex={cornerTex} />
      {columnHeads}
      {gridRows}
    </div>
  );
}
