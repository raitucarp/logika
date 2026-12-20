"use client";

import React from "react";
import { map } from "lodash-es";
import type { SbnRuleOption } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";

const RULE_CHIPS_CUSTOM_TAG = { className: lab.toggle({ active: true, outlined: true, className: "cursor-default" }) } as const;

/** A row of chips for the berthings one way; for small fleets the hand-edited plan shows as its own chip. */
export function RuleChips({
  label,
  options,
  picked,
  isCustom,
  customLabel,
  onPick,
}: {
  readonly label: string;
  readonly options: SbnRuleOption[];
  readonly picked: string;
  readonly isCustom: boolean;
  readonly customLabel: string;
  readonly onPick: (id: string) => void;
}) {
  const optionButtons = map(options, ({ id, label }) => {
    const pickOption = () => onPick(id);
    const optionButtonClassName = lab.toggle({ active: !isCustom && id === picked, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickOption} className={optionButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const customTag = isCustom ? <span {...RULE_CHIPS_CUSTOM_TAG}>{customLabel}</span> : null;
  return (
    <div className={sbn.row()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      {optionButtons}
      {customTag}
    </div>
  );
}
