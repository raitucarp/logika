"use client";

import React from "react";
import type { ReflSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { isMember } from "./refl-membership-math";
import { refl as s } from "./ReflectionsLabs.styles";

/** Rows are x, columns are y; a lit cell means x ∈ y. */
export function ReflMembershipGrid({ fence, cornerTex }: { fence: ReflSetItem[]; cornerTex: string }) {
  return (
    <div
      className={s.grid()}
      style={{ gridTemplateColumns: `minmax(3.4rem, auto) repeat(${fence.length}, minmax(3.4rem, 1fr))` }}
    >
      <div className={s.gridHead()}><MathTex tex={cornerTex} /></div>
      {fence.map((y) => (
        <div key={`head-${y.id}`} className={s.gridHead()}><MathTex tex={y.tex} /></div>
      ))}
      {fence.map((x) => (
        <React.Fragment key={`row-${x.id}`}>
          <div className={s.gridHead()}><MathTex tex={x.tex} /></div>
          {fence.map((y) => {
            const member = isMember(x, y);
            return (
              <div key={`${x.id}-${y.id}`} className={s.gridCell({ member })}>
                <MathTex tone={mathToneOn(member)} tex={member ? "\\in" : "\\notin"} />
              </div>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
