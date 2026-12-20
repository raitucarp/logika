"use client";

import React, { useState } from "react";
import { find, includes, map, size } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquivalenceRemainderConfig } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EqvRemainderBins } from "./EqvRemainderBins";
import { congruenceTex, differenceTex, remainder, remainderBins, sameRemainder } from "./eqv-mod-math";
import { classTex, fillSlots } from "./eqv-format";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface RemainderVerdict {
  readonly tone: "idle" | "same" | "different";
  readonly lines: string[];
  readonly note: string;
}

const EQV_REMAINDER_CARD_QUOTIENT_HINT = { className: eqv.graphHint({ className: "flex-1 text-left" }) } as const;

interface DivisorSliderProps {
  readonly n: number;
  readonly config: EquivalenceRemainderConfig;
  readonly changeN: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
}

/** Choose the divisor n. */
function DivisorSlider({ n, config, changeN }: DivisorSliderProps) {
  const modulusTex = `n = ${n}`;
  return (
    <LabelledRow className={eqv.sliderRow()} label={config.sliderLabel}>
      <input
        type={RANGE_TYPE}
        min={config.minN}
        max={config.maxN}
        value={n}
        onChange={changeN}
        className={eqv.slider()}
        aria-label={config.sliderLabel}
      />
      <span className={eqv.nValue()}>
        <MathTex tex={modulusTex} />
      </span>
    </LabelledRow>
  );
}

/** Lab 2: "same remainder on division by n" sorts a window of ℕ into exactly n bins. */
export function EqvRemainderCard({ config }: { readonly config: EquivalenceRemainderConfig }) {
  const [n, setN] = useState(config.startN);
  const [picked, setPicked] = useState<number[]>([]);
  const bins = remainderBins(config.windowSize, n);
  const cycle = find(config.cycles, { n });

  const pick = (x: number) =>
    setPicked((prev) =>
      match(prev)
        .when(
          (p) => includes(p, x),
          (p) => p.filter((v) => v !== x),
        )
        .when(
          (p) => size(p) >= 2,
          () => [x],
        )
        .otherwise((p) => [...p, x]),
    );

  const classOfTex = (x: number) => classTex(x, [...bins[remainder(x, n)], "\\dots"], String(n));

  const verdict = match(picked)
    .returnType<RemainderVerdict>()
    .with([P.number, P.number], ([x, y]) => {
      const isSame = sameRemainder(x, y, n);
      const slots = { x, y, n, r: remainder(x, n), s: remainder(y, n) };
      return {
        tone: isSame ? "same" : "different",
        lines: [congruenceTex(x, y, n), differenceTex(x, y, n), classOfTex(x), classOfTex(y)],
        note: fillSlots(isSame ? config.sameNote : config.differentNote, slots),
      };
    })
    .with([P.number], ([x]) => ({ tone: "idle", lines: [classOfTex(x)], note: config.pickHint }))
    .otherwise(() => ({ tone: "idle", lines: [], note: config.pickHint }));

  const cycleBadge = cycle ? <span className={LAB_BADGES.hint}>{cycle.label}</span> : null;
  const changeN = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setN(Number(target.value));
  const verdictLines = map(verdict.lines, (tex) => <FormulaBox key={tex} className={eqv.relationBox()} tex={tex} />);
  const clearPicked = () => setPicked([]);

  const quotientTex = `\\left| \\mathbb{N} / {\\equiv_{${n}}} \\right| = ${n}`;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.gold} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        {cycleBadge}
      </div>

      <DivisorSlider n={n} config={config} changeN={changeN} />

      <EqvRemainderBins bins={bins} n={n} binPrefix={config.binPrefix} binNames={cycle?.binNames ?? []} picked={picked} onPick={pick} />

      <div className={eqv.verdict({ tone: verdict.tone })}>
        {verdictLines}
        <RichLine text={verdict.note} />
      </div>

      <div className={eqv.row()}>
        <p {...EQV_REMAINDER_CARD_QUOTIENT_HINT}>
          <MathTex tex={quotientTex} /> <RichMathText text={fillSlots(config.countNote, { n })} />
        </p>
        <button type={BUTTON_TYPE} onClick={clearPicked} className={LAB_BUTTONS.outlined}>
          {config.resetLabel}
        </button>
      </div>
    </section>
  );
}
