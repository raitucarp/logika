"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { map } from "lodash-es";
import type { InvMember, InvProofConfig } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { fill, nameOf, texOf } from "./inv-math";
import type { ChainFacts, ChainStep } from "./inv-proof-math";
import { inv } from "./InversesLabs.styles";

interface InvProofChainProps {
  readonly config: InvProofConfig;
  readonly facts: ChainFacts;
  readonly steps: ChainStep[];
  /** How many lines are uncovered so far. */
  readonly shown: number;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

const INV_PROOF_CHAIN_LINE_NUMBER = { className: "font-mono-code text-xs font-bold text-ink-muted" } as const;

/** The proof for one spelling, line by line: each uncovered line says why it holds or where it breaks. */
export function InvProofChain({ config, facts, steps, shown, signs, spellings }: InvProofChainProps) {
  const texSlots = {
    y: texOf(spellings, facts.y),
    x: texOf(signs, facts.x),
    fx: texOf(spellings, facts.fx),
    gfx: texOf(signs, facts.gfx),
    gy: texOf(signs, facts.gy),
  };
  const textSlots = {
    y: facts.y,
    x: facts.x ?? "?",
    fx: facts.fx ?? "?",
    gfx: facts.gfx ?? "?",
    gy: facts.gy ?? "?",
    yName: nameOf(spellings, facts.y),
    xName: nameOf(signs, facts.x),
    fxName: nameOf(spellings, facts.fx),
    gfxName: nameOf(signs, facts.gfx),
    gyName: nameOf(signs, facts.gy),
  };

  const stepItems = map(steps, ({ key, isOk }, i) => {
    const copy = config.steps[key];
    const isOpen = i < shown;
    const Icon = isOk ? CheckCircle2 : XCircle;
    const judgedState = isOk ? "ok" : "broken";
    const stepClassName = inv.step({ state: isOpen ? judgedState : "hidden" });
    const stepMark = isOpen ? <Icon className={inv.tripMark({ ok: isOk })} /> : null;
    const reasonText = fill(isOk ? copy.reason : copy.broken, textSlots);
    const stepReason = isOpen ? <RichMathText text={reasonText} /> : null;
    return (
      <li key={key} className={stepClassName} aria-live={POLITE_UPDATES}>
        <div className={inv.stepHead()}>
          <span {...INV_PROOF_CHAIN_LINE_NUMBER}>{i + 1}.</span>
          <MathTex tex={fill(copy.tex, texSlots)} />
          {stepMark}
        </div>
        {stepReason}
      </li>
    );
  });
  return <ol className={inv.chain()}>{stepItems}</ol>;
}
