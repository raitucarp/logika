"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { ArithmetizationTex, ArithmetizationTwinConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { depthOf, integerNumber, naturalNumber, rationalNumber } from "./arithmetization-sets";
import { nodeKey, number } from "./arithmetization-keys";
import { embedTex, zerosTex } from "./arithmetization-odd-tex";
import { ZigStepper } from "./ZigStepper";
import type { ArithmetizationTwinState } from "./use-arithmetization-twin";
import { LAB_STACKS } from "./lab-looks";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";
import type { ArithmetizationNode } from "./arithmetization-set-types";
import type { ArithmetizationClaim } from "@/data/schema/arithmetic-reflections-lab-twin";

interface ArithmetizationOddPanelProps {
  readonly configuration: ArithmetizationTwinConfiguration;
  readonly tex: ArithmetizationTex;
  readonly state: ArithmetizationTwinState;
}

const createDepth = (x: ArithmetizationNode) => depthOf(x, "kuratowski");
const createKey = (x: ArithmetizationNode) => nodeKey(x, "kuratowski");

/** The natural n, the integer n_ℤ and the rational n_ℚ as nodes; the real n_ℝ is one brace above n_ℚ. */
function standIns(natural: number) {
  const nodes = [number(naturalNumber(natural)), number(integerNumber(natural)), number(rationalNumber(natural, 1))];
  const depths = map(nodes, createDepth);
  const keys = map(nodes, createKey);
  return { depths: [...depths, depths[2] + 1], isAllDifferent: uniq([...keys, `real-of-${keys[2]}`]).length === 4 };
}

const ARITHMETIZATION_ODD_PANEL = {
  conditions: { className: "min-w-0 space-y-1.5" },
  okVerdict: { className: arithmetization.verdict({ ok: true }) },
} as const;

const renderConditionBox = (conditionTex: string) => (
  <FormulaBox key={conditionTex} className={arithmetization.texBox()} tex={conditionTex} />
);

/**
 * The oddity tab: the natural n and the three objects built to stand for it, n_ℤ, n_ℚ and n_ℝ, are four different
 * sets at depths 0, 3, 6 and 7; so no natural number is an integer and ℕ ⊆ ℚ fails as written. What survives is the
 * embedding n ↦ n_ℚ, which keeps every sum, product and comparison.
 */
export function ArithmetizationOddPanel({ configuration, tex, state }: ArithmetizationOddPanelProps) {
  const words = configuration.odd;
  const lines = zerosTex(tex, state.secondNatural);
  const information = standIns(state.secondNatural);
  const checks = embedTex(tex, state.firstNatural, state.secondNatural);
  const rows = [checks.add, checks.multiply, checks.lessOrEqual];
  const renderRowLine = (line: string, index: number) => {
    const depthClassName = arithmetization.depth({ tone: index === 0 ? "teal" : "plain" });
    return (
      <div key={index} className={arithmetization.condRow()}>
        <span className={arithmetization.stepHead()}>
          {words.rowNames[index]}{" "}
          <span className={depthClassName}>{fill(words.depthTag, { d: information.depths[index] })}</span>
        </span>
        <FormulaBox className={arithmetization.texBox()} tex={line} />
      </div>
    );
  };

  const rowLines = map(lines, renderRowLine);
  const renderClaimItem = ({ holds, tex, why }: ArithmetizationClaim, index: number) => {
    const claimTag = holds ? words.trueTag : words.falseTag;
    return (
      <div key={index} className={arithmetization.claim()}>
        <MathTex tex={fill(tex, { n: state.secondNatural })} />
        <span className={arithmetization.claimTag({ holds })}>{claimTag}</span>
        <span className={arithmetization.why()}>
          <RichMathText text={fill(why, { n: state.secondNatural })} />
        </span>
      </div>
    );
  };
  const claimItems = map(words.claims, renderClaimItem);
  const renderConditionRow = (pair: string[], index: number) => {
    const conditionBoxes = map(pair, renderConditionBox);
    return (
      <LabelledRow
        key={index}
        className={arithmetization.condRow()}
        label={words.conditions[index]}
        labelClassName={arithmetization.stepHead()}
      >
        <div {...ARITHMETIZATION_ODD_PANEL.conditions}>{conditionBoxes}</div>
      </LabelledRow>
    );
  };
  const conditionRows = map(rows, renderConditionRow);
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arithmetization.row()}>
        <ZigStepper
          label={words.secondNumberLabel}
          value={state.secondNatural}
          max={configuration.max}
          onChange={state.setN}
        />
      </div>
      <div className={LAB_STACKS.regular}>{rowLines}</div>
      <RichLine
        className={arithmetization.verdict({ ok: !information.isAllDifferent })}
        text={fill(words.differLine, { n: state.secondNatural })}
      />

      <LabelledRow className={LAB_STACKS.regular} label={words.claimsTitle} labelClassName={arithmetization.stepHead()}>
        {claimItems}
      </LabelledRow>

      <LabelledRow className={LAB_STACKS.regular} label={words.embedTitle} labelClassName={arithmetization.stepHead()}>
        <ZigStepper
          label={words.firstNumberLabel}
          value={state.firstNatural}
          max={configuration.max}
          onChange={state.setM}
        />
        {conditionRows}
        <RichLine className={ARITHMETIZATION_ODD_PANEL.okVerdict.className} text={words.embedOkLine} />
      </LabelledRow>
    </div>
  );
}
