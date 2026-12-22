"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { InverseMember, InverseProofConfiguration } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { fill, nameOf, texOf } from "./inverse-math-text";
import type { ChainFacts, ChainStep } from "./inverse-proof-math";
import { inverse } from "./InversesLabs.styles";

interface InverseProofChainProps {
  readonly configuration: InverseProofConfiguration;
  readonly facts: ChainFacts;
  readonly steps: ChainStep[];
  /** How many lines are uncovered so far. */
  readonly shown: number;
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

const INVERSE_PROOF_CHAIN_LINE_NUMBER = { className: "font-mono-code text-xs font-bold text-ink-muted" } as const;

/** The proof for one spelling, line by line: each uncovered line says why it holds or where it breaks. */
export function InverseProofChain({ configuration, facts, steps, shown, signs, spellings }: InverseProofChainProps) {
  const texSlots = {
    y: texOf(spellings, facts.y),
    x: texOf(signs, facts.x),
    fx: texOf(spellings, facts.forwardImage),
    gfx: texOf(signs, facts.returnImage),
    gy: texOf(signs, facts.backwardImage),
  };
  const textSlots = {
    y: facts.y,
    x: facts.x ?? "?",
    fx: facts.forwardImage ?? "?",
    gfx: facts.returnImage ?? "?",
    gy: facts.backwardImage ?? "?",
    yName: nameOf(spellings, facts.y),
    xName: nameOf(signs, facts.x),
    fxName: nameOf(spellings, facts.forwardImage),
    gfxName: nameOf(signs, facts.returnImage),
    gyName: nameOf(signs, facts.backwardImage),
  };
  const renderStepItem = ({ key, isOk }: ChainStep, index: number) => {
    const copy = configuration.steps[key];
    const isOpen = index < shown;
    const Icon = isOk ? PiCheckCircleBold : PiXCircleBold;
    const judgedState = isOk ? "ok" : "broken";
    const stepClassName = inverse.step({ state: isOpen ? judgedState : "hidden" });
    const stepMark = isOpen ? <Icon className={inverse.tripMark({ ok: isOk })} /> : null;
    const reasonText = fill(isOk ? copy.reason : copy.broken, textSlots);
    const stepReason = isOpen ? <RichMathText text={reasonText} /> : null;
    return (
      <li key={key} className={stepClassName} aria-live={POLITE_UPDATES}>
        <div className={inverse.stepHead()}>
          <span {...INVERSE_PROOF_CHAIN_LINE_NUMBER}>{index + 1}.</span>
          <MathTex tex={fill(copy.tex, texSlots)} />
          {stepMark}
        </div>
        {stepReason}
      </li>
    );
  };

  const stepItems = map(steps, renderStepItem);
  return <ol className={inverse.chain()}>{stepItems}</ol>;
}
