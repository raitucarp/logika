"use client";

import React from "react";
import type { ReflSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { isMember } from "./refl-membership-math";
import { refl as s } from "./ReflectionsLabs.styles";

/** Rows are x, columns are y; a lit cell means x ∈ y. */
export function ReflMembershipGrid({ fence, cornerTex }: { readonly fence: ReflSetItem[]; readonly cornerTex: string }) {
  const gridStyle: React.CSSProperties = { gridTemplateColumns: `minmax(3.4rem, auto) repeat(${fence.length}, minmax(3.4rem, 1fr))` };
  const columnHeads = fence.map(({ id, tex }) => (
    <div key={`head-${id}`} className={s.gridHead()}><MathTex tex={tex} /></div>
  ));
  const gridRows = fence.map((x) => {
    const rowCells = fence.map((y) => {
      const isMemberCell = isMember(x, y);
      const membershipSign = isMemberCell ? "\\in" : "\\notin";
      return (
        <div key={`${x.id}-${y.id}`} className={s.gridCell({ member: isMemberCell })}>
          <MathTex tone={mathToneOn(isMemberCell)} tex={membershipSign} />
        </div>
      );
    });
    return (
      <React.Fragment key={`row-${x.id}`}>
        <div className={s.gridHead()}><MathTex tex={x.tex} /></div>
        {rowCells}
      </React.Fragment>
    );
  });
  return (
    <div
      className={s.grid()}
      style={gridStyle}
    >
      <div className={s.gridHead()}><MathTex tex={cornerTex} /></div>
      {columnHeads}
      {gridRows}
    </div>
  );
}
