"use client";

import React from "react";
import { includes, map, size } from "lodash-es";
import type { EquivalenceClassCopy } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { classTex, fillSlots, quotientTex } from "./eqv-format";
import { classHex, classTint } from "./eqv-palette";
import { LAB_LOOKS } from "./lab-looks";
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
  if (classes === null) return <RichLine className={eqv.note()} text={copy.notYetNote} />;

  const classChips = map(classes, (members, i) => {
    const isDimmed = focus !== null && !includes(members, focus);
    const style = { borderColor: classHex(i), background: classTint(i, 14) };
    const pickClass = () => onPick?.(members[0]);
    const classLabelTex = classTex(focus !== null && includes(members, focus) ? focus : members[0], members);
    const memberClassKey = members.join("");
    return (
      <button
        key={memberClassKey}
        type={BUTTON_TYPE}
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
    <LabelledRow className={eqv.panel()} label={copy.classesLabel}>
      <div className={eqv.classGrid()}>{classChips}</div>
      <LabelledRow className={eqv.relationBox()} label={copy.quotientLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {" "}
        <MathTex tex={quotientTex(classes)} />
      </LabelledRow>
      <RichLine className={eqv.graphHint()} text={fillSlots(copy.countNote, { count: size(classes) })} />
    </LabelledRow>
  );
}
