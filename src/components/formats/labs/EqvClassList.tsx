"use client";

import React from "react";
import { includes, map, size } from "lodash-es";
import type { EquivalenceClassCopy } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { classTex, fillSlots, quotientTex } from "./eqv-format";
import { classHex, classTint } from "./eqv-palette";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvClassListProps {
  /** The kin groups, or `null` while the relation is not an equivalence. */
  classes: string[][] | null;
  copy: EquivalenceClassCopy;
  /** House whose group is spotlighted (other groups fade). */
  focus?: string | null;
  /** Called with a group's first member when its chip is clicked. */
  onPick?: (id: string) => void;
}

/** Each kin group [x]_R as a coloured chip, then the whole quotient A/R. */
export function EqvClassList({ classes, copy, focus = null, onPick }: EqvClassListProps) {
  if (classes === null) return <p className={eqv.note()}><RichMathText text={copy.notYetNote} /></p>;

  return (
    <div className={eqv.panel()}>
      <span className={lab.label()}>{copy.classesLabel}</span>
      <div className={eqv.classGrid()}>
        {map(classes, (members, i) => {
          const dim = focus !== null && !includes(members, focus);
          const style = { borderColor: classHex(i), background: classTint(i, 14) };
          return (
            <button
              key={members.join("")}
              type="button"
              disabled={!onPick}
              onClick={() => onPick?.(members[0])}
              className={eqv.classChip({ dim, pickable: Boolean(onPick) })}
              style={style}
            >
              <MathTex tex={classTex(focus !== null && includes(members, focus) ? focus : members[0], members)} />
            </button>
          );
        })}
      </div>
      <div className={eqv.relationBox()}>
        <span className={lab.label({ size: "xs", caps: true })}>{copy.quotientLabel}</span>{" "}
        <MathTex tex={quotientTex(classes)} />
      </div>
      <p className={eqv.graphHint()}>
        <RichMathText text={fillSlots(copy.countNote, { count: size(classes) })} />
      </p>
    </div>
  );
}
