"use client";

import React from "react";
import { map } from "lodash-es";
import type { IntCalcConfig, IntTex } from "@/data/schema/integers-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { embedTexes } from "./int-calc-tex";
import { ZigStepper } from "./ZigStepper";
import { LAB_STACKS } from "./lab-looks";
import { int } from "./IntegersLabs.styles";

interface IntEmbedPanelProps {
  readonly config: IntCalcConfig;
  readonly tex: IntTex;
  readonly m: number;
  readonly n: number;
  readonly setM: (v: number) => void;
  readonly setN: (v: number) => void;
}

const INT_EMBED_PANEL_OK_VERDICT = { className: int.verdict({ ok: true }) } as const;

/**
 * The embed tab: choose natural numbers m and n, see m_ℤ = [m, 0] and n_ℤ = [n, 0], and check the three
 * conditions (sums, products, order) side by side: the left line is computed in ℕ first, the right line in ℤ.
 */
export function IntEmbedPanel({ config, tex, m, n, setM, setN }: IntEmbedPanelProps) {
  const words = config.embed;
  const t = embedTexes(tex, m, n);
  const rows = [t.add, t.mul, t.leq];
  const conditionRows = map(rows, (lines, i) => {
    const conditionBoxes = map(lines, (l) => <FormulaBox key={l} className={int.texBox()} tex={l} />);
    return (
      <LabelledRow key={i} className={int.condRow()} label={words.conditions[i]} labelClassName={int.stepHead()}>
        <div className={LAB_STACKS.close}>{conditionBoxes}</div>
      </LabelledRow>
    );
  });
  return (
    <div className={int.panel()}>
      <div className={int.row()}>
        <ZigStepper label={words.mLabel} value={m} max={config.max} onChange={setM} />
        <ZigStepper label={words.nLabel} value={n} max={config.max} onChange={setN} />
      </div>
      {conditionRows}
      <RichLine className={INT_EMBED_PANEL_OK_VERDICT.className} text={words.okLine} />
      <RichLine className={int.note()} text={fill(words.notIntegerLine, { n })} />
    </div>
  );
}
