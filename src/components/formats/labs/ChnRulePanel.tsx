"use client";

import React from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { map } from "lodash-es";
import type { ChnPropertyConfig, ChnTheoremCopy } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { looseness, ruleStatus, type ChainKinds } from "./chn-property-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { chn } from "./ChainLabs.styles";

const CHN_RULE_PANEL = {
  heldIcon: { className: "mt-0.5 h-4 w-4 shrink-0 text-secondary" },
  openIcon: { className: "mt-0.5 h-4 w-4 shrink-0 text-ink-muted" },
  ruleLine: { className: "flex items-start gap-2" },
  goldVerdict: { className: chn.verdict({ tone: "gold" }) },
  okVerdict: { className: chn.verdict({ tone: "ok" }) },
} as const;

/** The source's problems as three rules that light up when their hypotheses hold, plus what does not carry back. */
export function ChnRulePanel({ config, kinds }: { readonly config: ChnPropertyConfig; readonly kinds: ChainKinds }) {
  const status = ruleStatus(kinds);
  const loose = looseness(kinds);
  const rules: { key: keyof typeof status; copy: ChnTheoremCopy }[] = [
    { key: "injective", copy: config.injectiveRule },
    { key: "surjective", copy: config.surjectiveRule },
    { key: "bijective", copy: config.bijectiveRule },
  ];

  const ruleRows = map(rules, ({ key, copy }) => {
    const isActive = status[key].isActive;
    const ruleIcon = isActive ? <CheckCircle2 {...CHN_RULE_PANEL.heldIcon} /> : <CircleDashed {...CHN_RULE_PANEL.openIcon} />;
    const ruleText = isActive ? copy.active : copy.idle;
    return (
      <div key={key} className={chn.rule({ active: isActive })}>
        <div {...CHN_RULE_PANEL.ruleLine}>
          {ruleIcon}
          <span className={chn.ruleHead()}>
            <RichMathText text={copy.statement} />
          </span>
        </div>
        <RichLine text={ruleText} />
        <RichLine className={chn.ruleProof()} text={copy.proof} />
      </div>
    );
  });
  const looseGNote = loose.isGLoose ? <RichLine className={CHN_RULE_PANEL.goldVerdict.className} text={config.looseGNote} /> : null;
  const looseFNote = loose.isFLoose ? <RichLine className={CHN_RULE_PANEL.goldVerdict.className} text={config.looseFNote} /> : null;
  const inverseNote = status.bijective.isActive ? (
    <RichLine className={CHN_RULE_PANEL.okVerdict.className} text={config.inverseNote} />
  ) : null;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.rulesLabel} labelClassName={LAB_LOOKS.capsLabel}>
      {ruleRows}
      {looseGNote}
      {looseFNote}
      {inverseNote}
    </LabelledRow>
  );
}
