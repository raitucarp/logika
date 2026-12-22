"use client";

import React from "react";
import { PiCheckCircleBold, PiCircleDashedBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { ChainPropertyConfiguration, ChainTheoremCopy } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { looseness, ruleStatus, type ChainKinds } from "./chain-property-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { otherChain } from "./ChainLabs.styles";

interface RenderRuleRowInput {
  key: "injective" | "surjective" | "bijective";
  copy: ChainTheoremCopy;
}

const CHAIN_RULE_PANEL = {
  heldIcon: { className: "mt-0.5 h-4 w-4 shrink-0 text-secondary" },
  openIcon: { className: "mt-0.5 h-4 w-4 shrink-0 text-ink-muted" },
  ruleLine: { className: "flex items-start gap-2" },
  goldVerdict: { className: otherChain.verdict({ tone: "gold" }) },
  okVerdict: { className: otherChain.verdict({ tone: "ok" }) },
} as const;

interface ChainRulePanelProps {
  readonly configuration: ChainPropertyConfiguration;
  readonly kinds: ChainKinds;
}

/** The source's problems as three rules that light up when their hypotheses hold, plus what does not carry back. */
export function ChainRulePanel({ configuration, kinds }: ChainRulePanelProps) {
  const status = ruleStatus(kinds);
  const loose = looseness(kinds);
  const rules: { key: keyof typeof status; copy: ChainTheoremCopy }[] = [
    { key: "injective", copy: configuration.injectiveRule },
    { key: "surjective", copy: configuration.surjectiveRule },
    { key: "bijective", copy: configuration.bijectiveRule },
  ];
  const renderRuleRow = ({ key, copy }: RenderRuleRowInput) => {
    const isActive = status[key].isActive;
    const ruleIcon = isActive ? (
      <PiCheckCircleBold {...CHAIN_RULE_PANEL.heldIcon} />
    ) : (
      <PiCircleDashedBold {...CHAIN_RULE_PANEL.openIcon} />
    );
    const ruleText = isActive ? copy.active : copy.idle;
    return (
      <div key={key} className={otherChain.rule({ active: isActive })}>
        <div {...CHAIN_RULE_PANEL.ruleLine}>
          {ruleIcon}
          <span className={otherChain.ruleHead()}>
            <RichMathText text={copy.statement} />
          </span>
        </div>
        <RichLine text={ruleText} />
        <RichLine className={otherChain.ruleProof()} text={copy.proof} />
      </div>
    );
  };

  const ruleRows = map(rules, renderRuleRow);
  const looseSecondNote = loose.isSecondLoose ? (
    <RichLine className={CHAIN_RULE_PANEL.goldVerdict.className} text={configuration.looseSecondNote} />
  ) : null;
  const looseFirstNote = loose.isFirstLoose ? (
    <RichLine className={CHAIN_RULE_PANEL.goldVerdict.className} text={configuration.looseFirstNote} />
  ) : null;
  const inverseNote = status.bijective.isActive ? (
    <RichLine className={CHAIN_RULE_PANEL.okVerdict.className} text={configuration.inverseNote} />
  ) : null;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={configuration.rulesLabel} labelClassName={LAB_LOOKS.capsLabel}>
      {ruleRows}
      {looseSecondNote}
      {looseFirstNote}
      {inverseNote}
    </LabelledRow>
  );
}
