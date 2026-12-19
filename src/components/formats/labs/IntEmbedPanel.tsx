"use client";

import React from "react";
import { map } from "lodash-es";
import type { IntCalcConfig, IntTex } from "@/data/schema/integers-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { embedTexes } from "./int-calc-tex";
import { ZigStepper } from "./ZigStepper";
import { int } from "./IntegersLabs.styles";

interface IntEmbedPanelProps {
  readonly config: IntCalcConfig;
  readonly tex: IntTex;
  readonly m: number;
  readonly n: number;
  readonly setM: (v: number) => void;
  readonly setN: (v: number) => void;
}

/**
 * The embed tab: choose natural numbers m and n, see m_ℤ = [m, 0] and n_ℤ = [n, 0], and check the three
 * conditions (sums, products, order) side by side: the left line is computed in ℕ first, the right line in ℤ.
 */
export function IntEmbedPanel({ config, tex, m, n, setM, setN }: IntEmbedPanelProps) {
  const words = config.embed;
  const t = embedTexes(tex, m, n);
  const rows = [t.add, t.mul, t.leq];
  const conditionRows = map(rows, (lines, i) => {
    const conditionBoxes = map(lines, (l) => <div key={l} className={int.texBox()}><MathTex tex={l} /></div>);
    return (
      <div key={i} className={int.condRow()}>
        <span className={int.stepHead()}>{words.conditions[i]}</span>
        <div className="space-y-1.5">
          {conditionBoxes}
        </div>
      </div>
    );
  });
  return (
    <div className={int.panel()}>
      <div className={int.row()}>
        <ZigStepper label={words.mLabel} value={m} max={config.max} onChange={setM} />
        <ZigStepper label={words.nLabel} value={n} max={config.max} onChange={setN} />
      </div>
      {conditionRows}
      <p className={int.verdict({ ok: true })}><RichMathText text={words.okLine} /></p>
      <p className={int.note()}><RichMathText text={fill(words.notIntegerLine, { n })} /></p>
    </div>
  );
}
