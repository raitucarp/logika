"use client";

import React, { useState } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { find, map, size } from "lodash-es";
import type { DgnNames, DgnSetsConfig, DgnSetsModeId } from "@/data/schema/diagonal-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { DgnSetsArray } from "./DgnSetsArray";
import { DgnSetsReadout } from "./DgnSetsReadout";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";

interface SetsState {
  modeId: DgnSetsModeId;
  asked: number;
  picked: number | null;
}

/**
 * Lab 2 · the same trick without a songbook. A song is also the set of beats it strikes, so a list of sets
 * Z_1, Z_2, … gets Z̄ = {n : n ∉ Z_n} by asking each row about its own number. Two variants from the
 * problems: ℘(ℕ) counted from 0, and functions ℤ⁺ → ℤ⁺ with f̄(n) = f_n(n) + 1.
 */
export function DgnSetsCard({ config, names }: { config: DgnSetsConfig; names: DgnNames }) {
  const [state, setState] = useState<SetsState>({ modeId: config.modes[0]?.id ?? "posInt", asked: 0, picked: null });
  const mode = find(config.modes, { id: state.modeId }) ?? config.modes[0];
  if (!mode) return null;
  const rows = size(mode.rows);
  const values = mode.id === "fun";

  const choose = (modeId: DgnSetsModeId) => setState({ modeId, asked: 0, picked: null });
  const ask = () => setState((s) => ({ ...s, asked: Math.min(rows, s.asked + 1) }));
  const askAll = () => setState((s) => ({ ...s, asked: rows }));
  const reset = () => setState((s) => ({ ...s, asked: 0, picked: null }));
  const pick = (k: number) => setState((s) => ({ ...s, picked: s.picked === k ? null : k }));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={lab.segment({ className: "w-fit flex-wrap" })}>
        {map(config.modes, (m) => (
          <button key={m.id} type="button" onClick={() => choose(m.id)} className={lab.segmentItem({ active: m.id === state.modeId })}>
            <RichMathText text={m.label} />
          </button>
        ))}
      </div>
      <div className={dgn.texBox()}><MathTex tex={mode.ruleTex} /></div>

      <div className={dgn.layout()}>
        <div className={dgn.panel()}>
          <DgnSetsArray mode={mode} values={values} asked={state.asked} picked={state.picked} onPick={pick} unknownMark={names.unknownMark} />
          <div className={dgn.row()}>
            <button type="button" onClick={ask} disabled={state.asked >= rows} className={lab.toggle({ active: true })}>
              <StepForward className="mr-1 inline h-3.5 w-3.5" /><RichMathText text={config.askLabel} />
            </button>
            <button type="button" onClick={askAll} className={lab.toggle({ outlined: true })}>
              <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.askAllLabel}
            </button>
            <button type="button" onClick={reset} className={lab.toggle({ outlined: true })}>
              <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
            </button>
          </div>
        </div>
        <DgnSetsReadout config={config} mode={mode} values={values} asked={state.asked} picked={state.picked} />
      </div>
    </section>
  );
}
