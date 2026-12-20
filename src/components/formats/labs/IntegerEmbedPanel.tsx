"use client";

import React from "react";
import { map } from "lodash-es";
import type { IntegerCalculateConfiguration, IntegerTex } from "@/data/schema/integers-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { embedTexes } from "./integer-calculate-tex";
import { ZigStepper } from "./ZigStepper";
import { LAB_STACKS } from "./lab-looks";
import { integer } from "./IntegersLabs.styles";

interface IntegerEmbedPanelProps {
  readonly configuration: IntegerCalculateConfiguration;
  readonly tex: IntegerTex;
  readonly firstNumber: number;
  readonly secondNumber: number;
  readonly setFirstNumber: (number: number) => void;
  readonly setSecondNumber: (number: number) => void;
}

const INTEGER_EMBED_PANEL_OK_VERDICT = { className: integer.verdict({ ok: true }) } as const;

const renderConditionBox = (line: string) => <FormulaBox key={line} className={integer.texBox()} tex={line} />;

/**
 * The embed tab: choose natural numbers m and n, see m_ℤ = [m, 0] and n_ℤ = [n, 0], and check the three
 * conditions (sums, products, order) side by side: the left line is computed in ℕ first, the right line in ℤ.
 */
export function IntegerEmbedPanel({
  configuration,
  tex,
  firstNumber,
  secondNumber,
  setFirstNumber,
  setSecondNumber,
}: IntegerEmbedPanelProps) {
  const words = configuration.embed;
  const conditionTexes = embedTexes(tex, firstNumber, secondNumber);
  const rows = [conditionTexes.add, conditionTexes.multiply, conditionTexes.lessOrEqual];
  const renderConditionRow = (lines: string[], index: number) => {
    const conditionBoxes = map(lines, renderConditionBox);
    return (
      <LabelledRow
        key={index}
        className={integer.condRow()}
        label={words.conditions[index]}
        labelClassName={integer.stepHead()}
      >
        <div className={LAB_STACKS.close}>{conditionBoxes}</div>
      </LabelledRow>
    );
  };
  const conditionRows = map(rows, renderConditionRow);
  return (
    <div className={integer.panel()}>
      <div className={integer.row()}>
        <ZigStepper
          label={words.firstNumberLabel}
          value={firstNumber}
          max={configuration.max}
          onChange={setFirstNumber}
        />
        <ZigStepper
          label={words.secondNumberLabel}
          value={secondNumber}
          max={configuration.max}
          onChange={setSecondNumber}
        />
      </div>
      {conditionRows}
      <RichLine className={INTEGER_EMBED_PANEL_OK_VERDICT.className} text={words.okLine} />
      <RichLine className={integer.note()} text={fill(words.notIntegerLine, { n: secondNumber })} />
    </div>
  );
}
