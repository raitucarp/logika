"use client";

import React, { useState } from "react";
import { find, includes, map, size } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquivalenceRemainderConfig } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EqvRemainderBins } from "./EqvRemainderBins";
import { congruenceTex, differenceTex, remainder, remainderBins, sameRemainder } from "./eqv-mod-math";
import { classTex, fillSlots } from "./eqv-format";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

/** Lab 2: "same remainder on division by n" sorts a window of ℕ into exactly n bins. */
export function EqvRemainderCard({ config }: { config: EquivalenceRemainderConfig }) {
  const [n, setN] = useState(config.startN);
  const [picked, setPicked] = useState<number[]>([]);
  const bins = remainderBins(config.windowSize, n);
  const cycle = find(config.cycles, { n });

  const pick = (x: number) =>
    setPicked((prev) =>
      match(prev)
        .when((p) => includes(p, x), (p) => p.filter((v) => v !== x))
        .when((p) => size(p) >= 2, () => [x])
        .otherwise((p) => [...p, x])
    );

  const classOfTex = (x: number) => classTex(x, [...bins[remainder(x, n)], "\\dots"], String(n));

  const verdict = match(picked)
    .with([P.number, P.number], ([x, y]) => {
      const same = sameRemainder(x, y, n);
      const slots = { x, y, n, r: remainder(x, n), s: remainder(y, n) };
      return {
        tone: same ? ("same" as const) : ("different" as const),
        lines: [congruenceTex(x, y, n), differenceTex(x, y, n), classOfTex(x), classOfTex(y)],
        note: fillSlots(same ? config.sameNote : config.differentNote, slots),
      };
    })
    .with([P.number], ([x]) => ({ tone: "idle" as const, lines: [classOfTex(x)], note: config.pickHint }))
    .otherwise(() => ({ tone: "idle" as const, lines: [] as string[], note: config.pickHint }));

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        {cycle && <span className={lab.badge({ tone: "hint" })}>{cycle.label}</span>}
      </div>

      <div className={eqv.sliderRow()}>
        <span className={lab.label()}>{config.sliderLabel}</span>
        <input
          type="range"
          min={config.minN}
          max={config.maxN}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className={eqv.slider()}
          aria-label={config.sliderLabel}
        />
        <span className={eqv.nValue()}>
          <MathTex tex={`n = ${n}`} />
        </span>
      </div>

      <EqvRemainderBins bins={bins} n={n} binPrefix={config.binPrefix} binNames={cycle?.binNames ?? []} picked={picked} onPick={pick} />

      <div className={eqv.verdict({ tone: verdict.tone })}>
        {map(verdict.lines, (tex) => (
          <div key={tex} className={eqv.relationBox()}><MathTex tex={tex} /></div>
        ))}
        <p><RichMathText text={verdict.note} /></p>
      </div>

      <div className={eqv.row()}>
        <p className={eqv.graphHint({ className: "flex-1 text-left" })}>
          <MathTex tex={`\\left| \\mathbb{N} / {\\equiv_{${n}}} \\right| = ${n}`} />{" "}
          <RichMathText text={fillSlots(config.countNote, { n })} />
        </p>
        <button type="button" onClick={() => setPicked([])} className={lab.toggle({ shape: "pill", outlined: true })}>
          {config.resetLabel}
        </button>
      </div>
    </section>
  );
}
