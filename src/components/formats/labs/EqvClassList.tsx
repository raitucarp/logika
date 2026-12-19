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
  readonly classes: string[][] | null;
  readonly copy: EquivalenceClassCopy;
  /** House whose group is spotlighted (other groups fade). */
  readonly focus?: string | null;
  /** Called with a group's first member when its chip is clicked. */
  readonly onPick?: (id: string) => void;
}

/** Each kin group [x]_R as a coloured chip, then the whole quotient A/R. */
export function EqvClassList({ classes, copy, focus = null, onPick }: EqvClassListProps) {
  if (classes === null) return <p className={eqv.note()}><RichMathText text={copy.notYetNote} /></p>;

  const classChips = map(classes, (members, i) => {
    const isDimmed = focus !== null && !includes(members, focus);
    const style = { borderColor: classHex(i), background: classTint(i, 14) };
    const pickClass = () => onPick?.(members[0]);
    const classLabelTex = classTex(focus !== null && includes(members, focus) ? focus : members[0], members);
    return (
      <button
        key={members.join("")}
        type="button"
        disabled={!onPick}
        onClick={pickClass}
        className={eqv.classChip({ dim: isDimmed, pickable: Boolean(onPick) })}
        style={style}
      >
        <MathTex tex={classLabelTex} />
      </button>
    );
  });
  return (
    <div className={eqv.panel()}>
      <span className={lab.label()}>{copy.classesLabel}</span>
      <div className={eqv.classGrid()}>
        {classChips}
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
