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
export function ChnRulePanel({ config, kinds }: { config: ChnPropertyConfig; kinds: ChainKinds }) {
  const status = ruleStatus(kinds);
  const loose = looseness(kinds);
  const rules: { key: keyof typeof status; copy: ChnTheoremCopy }[] = [
    { key: "injective", copy: config.injectiveRule },
    { key: "surjective", copy: config.surjectiveRule },
    { key: "bijective", copy: config.bijectiveRule },
  ];

  return (
    <div className="space-y-2">
      <span className={lab.label({ caps: true })}>{config.rulesLabel}</span>
      {map(rules, ({ key, copy }) => {
        const active = status[key].active;
        return (
          <div key={key} className={chn.rule({ active })}>
            <div className="flex items-start gap-2">
              {active ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /> : <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />}
              <span className={chn.ruleHead()}><RichMathText text={copy.statement} /></span>
            </div>
            <p><RichMathText text={active ? copy.active : copy.idle} /></p>
            <p className={chn.ruleProof()}><RichMathText text={copy.proof} /></p>
          </div>
        );
      })}
      {loose.looseG && <p className={chn.verdict({ tone: "gold" })}><RichMathText text={config.looseGNote} /></p>}
      {loose.looseF && <p className={chn.verdict({ tone: "gold" })}><RichMathText text={config.looseFNote} /></p>}
      {status.bijective.active && <p className={chn.verdict({ tone: "ok" })}><RichMathText text={config.inverseNote} /></p>}
    </div>
  );
}
