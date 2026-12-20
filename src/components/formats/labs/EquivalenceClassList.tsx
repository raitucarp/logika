"use client";

import React from "react";
import { includes, map, size } from "lodash-es";
import type { EquivalenceClassCopy } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { classTex, fillSlots, quotientTex } from "./equivalence-format";
import { classHex, classTint } from "./equivalence-palette";
import { LAB_LOOKS } from "./lab-looks";
import { equivalence } from "./EquivalenceLabs.styles";

interface EquivalenceClassListProps {
  /** The kin groups, or `null` while the relation is not an equivalence. */
  readonly classes: string[][] | null;
  readonly copy: EquivalenceClassCopy;
  /** House whose group is spotlighted (other groups fade). */
  readonly focus?: string | null;
  /** Called with a group's first member when its chip is clicked. */
  readonly onPick?: (id: string) => void;
}

/** Each kin group [x]_R as a coloured chip, then the whole quotient A/R. */
export function EquivalenceClassList({ classes, copy, focus = null, onPick }: EquivalenceClassListProps) {
  if (classes === null) return <RichLine className={equivalence.note()} text={copy.notYetNote} />;
  const renderClassChip = (members: string[], index: number) => {
    const isDimmed = focus !== null && !includes(members, focus);
    const style = { borderColor: classHex(index), background: classTint(index, 14) };
    const pickClass = () => onPick?.(members[0]);
    const classLabelTex = classTex(focus !== null && includes(members, focus) ? focus : members[0], members);
    const memberClassKey = members.join("");
    return (
      <button
        key={memberClassKey}
        type={BUTTON_TYPE}
        disabled={!onPick}
        onClick={pickClass}
        className={equivalence.classChip({ dimension: isDimmed, pickable: Boolean(onPick) })}
        style={style}
      >
        <MathTex tex={classLabelTex} />
      </button>
    );
  };

  const classChips = map(classes, renderClassChip);
  return (
    <LabelledRow className={equivalence.panel()} label={copy.classesLabel}>
      <div className={equivalence.classGrid()}>{classChips}</div>
      <LabelledRow
        className={equivalence.relationBox()}
        label={copy.quotientLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {" "}
        <MathTex tex={quotientTex(classes)} />
      </LabelledRow>
      <RichLine className={equivalence.graphHint()} text={fillSlots(copy.countNote, { count: size(classes) })} />
    </LabelledRow>
  );
}
