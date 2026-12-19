"use client";

import React from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { map } from "lodash-es";
import type { ChnPropertyConfig, ChnTheoremCopy } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { looseness, ruleStatus, type ChainKinds } from "./chn-property-math";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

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
    const ruleIcon = isActive ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /> : <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />;
    const ruleText = isActive ? copy.active : copy.idle;
    return (
      <div key={key} className={chn.rule({ active: isActive })}>
        <div className="flex items-start gap-2">
          {ruleIcon}
          <span className={chn.ruleHead()}><RichMathText text={copy.statement} /></span>
        </div>
        <p><RichMathText text={ruleText} /></p>
        <p className={chn.ruleProof()}><RichMathText text={copy.proof} /></p>
      </div>
    );
  });
  const looseGNote = loose.isGLoose ? <p className={chn.verdict({ tone: "gold" })}><RichMathText text={config.looseGNote} /></p> : null;
  const looseFNote = loose.isFLoose ? <p className={chn.verdict({ tone: "gold" })}><RichMathText text={config.looseFNote} /></p> : null;
  const inverseNote = status.bijective.isActive ? <p className={chn.verdict({ tone: "ok" })}><RichMathText text={config.inverseNote} /></p> : null;
  return (
    <div className="space-y-2">
      <span className={lab.label({ caps: true })}>{config.rulesLabel}</span>
      {ruleRows}
      {looseGNote}
      {looseFNote}
      {inverseNote}
    </div>
  );
}
