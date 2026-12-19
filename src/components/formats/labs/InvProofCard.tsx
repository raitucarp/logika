"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { InvMember, InvProofConfig } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { InvProofChain } from "./InvProofChain";
import { fill, mapOf, nameOf, texOf, toTable, type Table } from "./inv-math";
import { CHAIN_KEYS, chainFacts, chainSteps, cycleAt } from "./inv-proof-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inv } from "./InversesLabs.styles";

interface InvProofCardProps {
  readonly config: InvProofConfig;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

interface ProofState {
  readonly h: Table;
  readonly focus: string;
  readonly shown: number;
}

/** Lab 2: Baso's left inverse g and Daeng Mappe's right inverse h, compared row by row along the proof that g = h. */
export function InvProofCard({ config, signs, spellings }: InvProofCardProps) {
  const m = useMemo(() => mapOf(config.table), [config.table]);
  const g = useMemo(() => toTable(m.spellings, config.table.back), [m, config.table.back]);
  const fresh = (): ProofState => ({ h: toTable(m.spellings, config.other), focus: m.spellings[0] ?? "", shown: 1 });
  const [state, setState] = useState<ProofState>(fresh);
  const facts = chainFacts(m, g, state.h, state.focus);
  const steps = chainSteps(facts);
  const differ = (y: string) => g[y] !== state.h[y];
  const firstDiff = find(m.spellings, differ);
  const summary = firstDiff === undefined
    ? config.agreeAll
    : fill(config.disagree, { y: firstDiff, yName: nameOf(spellings, firstDiff) });

  const focusOn = (y: string) => setState((s) => ({ ...s, focus: y, shown: s.focus === y ? s.shown : 1 }));
  const cycle = (y: string) => setState((s) => ({ ...s, focus: y, h: cycleAt(m.signs, s.h, y), shown: 1 }));
  const next = () => setState((s) => ({ ...s, shown: Math.min(CHAIN_KEYS.length, s.shown + 1) }));
  const cell = (id: string | undefined) => <MathTex tex={texOf(signs, id)} />;

  const spellingRows = map(m.spellings, (y) => {
    const focusThis = () => focusOn(y);
    const cycleThis = () => cycle(y);
    return (
      <tr key={y}>
        <td className={inv.td({ focus: y === state.focus })}>
          <button type="button" onClick={focusThis} className={inv.rowButton({ active: y === state.focus })}>{y}</button>
        </td>
        <td className={inv.td({ focus: y === state.focus })}>{cell(g[y])}</td>
        <td className={inv.td({ focus: y === state.focus })}>
          <button type="button" onClick={cycleThis} className={inv.cellButton({ differ: differ(y) })} aria-label={nameOf(spellings, y)}>
            {cell(state.h[y])}
          </button>
        </td>
      </tr>
    );
  });
  const restartProof = () => setState(fresh());
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <table className={inv.table()}>
            <thead>
              <tr>
                <th className={inv.th()}>{config.spellingHead}</th>
                <th className={inv.th()}><RichMathText text={config.leftCopyLabel} /></th>
                <th className={inv.th()}><RichMathText text={config.rightCopyLabel} /></th>
              </tr>
            </thead>
            <tbody>
              {spellingRows}
            </tbody>
          </table>
          <p className={prop.graphHint()}>{config.editHint}</p>
          <p className={inv.verdict({ ok: firstDiff === undefined })}><RichMathText text={summary} /></p>
        </div>

        <div className={prop.panel()}>
          <span className={lab.label({ size: "xs", caps: true })}>
            <RichMathText text={fill(config.chainTitle, { y: state.focus, yName: nameOf(spellings, state.focus) })} />
          </span>
          <InvProofChain config={config} facts={facts} steps={steps} shown={state.shown} signs={signs} spellings={spellings} />
          <div className={inv.buttons()}>
            <button type="button" onClick={next} disabled={state.shown >= CHAIN_KEYS.length} className={lab.toggle({ active: true, shape: "pill", className: "disabled:cursor-not-allowed disabled:opacity-40" })}>
              {config.nextLabel}
            </button>
            <button type="button" onClick={restartProof} className={lab.toggle({ shape: "pill", outlined: true })}>{config.resetLabel}</button>
          </div>
        </div>
      </div>
      <p className={prop.note()}><RichMathText text={config.closing} /></p>
    </section>
  );
}
