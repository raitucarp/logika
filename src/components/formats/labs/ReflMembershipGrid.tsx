"use client";

import React from "react";
import type { ReflSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { FormulaBox } from "./FormulaBox";
import { isMember } from "./refl-membership-math";
import { refl as s } from "./ReflectionsLabs.styles";

/** Rows are x, columns are y; a lit cell means x ∈ y. */
export function ReflMembershipGrid({ fence, cornerTex }: { readonly fence: ReflSetItem[]; readonly cornerTex: string }) {
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(3.4rem, auto) repeat(${fence.length}, minmax(3.4rem, 1fr))` };
  const columnHeads = fence.map(({ id, tex }) => {
    const headKey = `head-${id}`;
    return <FormulaBox key={headKey} className={s.gridHead()} tex={tex} />;
  });
  const gridRows = fence.map((x) => {
    const rowCells = fence.map((y) => {
      const isMemberCell = isMember(x, y);
      const membershipSign = isMemberCell ? "\\in" : "\\notin";
      const cellKey = `${x.id}-${y.id}`;
      return (
        <div key={cellKey} className={s.gridCell({ member: isMemberCell })}>
          <MathTex tone={mathToneOn(isMemberCell)} tex={membershipSign} />
        </div>
      );
    });
    const rowKey = `row-${x.id}`;
    return (
      <React.Fragment key={rowKey}>
        <FormulaBox className={s.gridHead()} tex={x.tex} />
        {rowCells}
      </React.Fragment>
    );
  });
  return (
    <div className={s.grid()} style={gridStyle}>
      <FormulaBox className={s.gridHead()} tex={cornerTex} />
      {columnHeads}
      {gridRows}
    </div>
  );
}
