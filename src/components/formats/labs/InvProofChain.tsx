"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { map } from "lodash-es";
import type { InvMember, InvProofConfig } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill, nameOf, texOf } from "./inv-math";
import type { ChainFacts, ChainStep } from "./inv-proof-math";
import { inv } from "./InversesLabs.styles";

interface InvProofChainProps {
  config: InvProofConfig;
  facts: ChainFacts;
  steps: ChainStep[];
  /** How many lines are uncovered so far. */
  shown: number;
  signs: InvMember[];
  spellings: InvMember[];
}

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

  return (
    <ol className={inv.chain()}>
      {map(steps, (s, i) => {
        const copy = config.steps[s.key];
        const open = i < shown;
        const Icon = s.ok ? CheckCircle2 : XCircle;
        return (
          <li key={s.key} className={inv.step({ state: open ? (s.ok ? "ok" : "broken") : "hidden" })} aria-live="polite">
            <div className={inv.stepHead()}>
              <span className="font-mono-code text-xs font-bold text-ink-muted">{i + 1}.</span>
              <MathTex tex={fill(copy.tex, texSlots)} />
              {open && <Icon className={inv.tripMark({ ok: s.ok })} />}
            </div>
            {open && <RichMathText text={fill(s.ok ? copy.reason : copy.broken, textSlots)} />}
          </li>
        );
      })}
    </ol>
  );
}
