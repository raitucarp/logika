"use client";

import React from "react";
import { filter, join, map, size as countOf } from "lodash-es";
import type { IntegerLedgerConfiguration, IntegerPropertyWords, IntegerSlip } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { balanceOf, boxInWindow, boxText, checkTex, pairText, sameBox, signed, transitiveTex } from "./integer-math";
import { integer } from "./IntegersLabs.styles";

const PICK_KEYS = ["a", "b", "c"] as const;
/** The pairs of picks whose check is shown: A–B, B–C, A–C. */
const PAIRS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 2],
];

interface ChecksProps {
  readonly configuration: IntegerLedgerConfiguration;
  readonly picks: IntegerSlip[];
}

const label = ({ pickNames }: IntegerLedgerConfiguration, picks: IntegerSlip[], index: number) =>
  `${pickNames[index]} ${pairText(picks[index])}`;

/** One picked slip: its balance, its box, and the box's members inside the window. */
export function IntegerSlipLines({ configuration, picks }: ChecksProps) {
  if (countOf(picks) === 0) return <RichLine className={integer.step()} text={configuration.idleLine} />;
  const renderPick = (pick: IntegerSlip, index: number) => {
    const slipText = fill(configuration.slipLine, {
      name: configuration.pickNames[index],
      pair: pairText(pick),
      balance: signed(balanceOf(pick), true),
      box: boxText(pick),
    });
    const boxListText = fill(configuration.boxLine, {
      box: boxText(pick),
      list: join(map(boxInWindow(pick, configuration.size), pairText), ", "),
    });
    return (
      <p key={index} className={integer.step()}>
        <span className={integer.chip({ pick: PICK_KEYS[index] })}>{configuration.pickNames[index]}</span>
        <RichMathText text={slipText} />
        <span className={integer.why()}>
          <RichMathText text={boxListText} />
        </span>
      </p>
    );
  };
  const pickLines = map(picks, renderPick);
  return <div className={integer.panel()}>{pickLines}</div>;
}

const INTEGER_PAIR_CHECKS_CHECK_LINE = { className: "mt-2" } as const;

/** The check a + d = c + b for every two picked slips, with their numbers. */
export function IntegerPairChecks({ configuration, picks }: ChecksProps) {
  const isPickedPair = ([index, innerIndex]: [number, number]) => index < countOf(picks) && innerIndex < countOf(picks);
  const shown = filter(PAIRS, isPickedPair);
  if (countOf(shown) === 0) return null;
  const renderPairCheck = ([index, innerIndex]: [number, number]) => {
    const isOk = sameBox(picks[index], picks[innerIndex]);
    const words = { x: label(configuration, picks, index), y: label(configuration, picks, innerIndex) };
    const checkText = fill(isOk ? configuration.sameLine : configuration.differentLine, words);
    const checkKey = `${index}${innerIndex}`;
    return (
      <div key={checkKey} className={integer.verdict({ ok: isOk })}>
        <FormulaBox className={integer.texBox()} tex={checkTex(picks[index], picks[innerIndex])} />
        <RichLine className={INTEGER_PAIR_CHECKS_CHECK_LINE.className} text={checkText} />
      </div>
    );
  };
  const checkRows = map(shown, renderPairCheck);
  return (
    <LabelledRow className={integer.panel()} label={configuration.checksTitle} labelClassName={integer.stepHead()}>
      {checkRows}
    </LabelledRow>
  );
}

const PROPERTY = {
  propertyBox: { className: integer.texBox({ className: "mt-2" }) },
  propertyLine: { className: "mt-2" },
} as const;

const renderPropertyBox = (propertyTex: string) => (
  <FormulaBox key={propertyTex} className={PROPERTY.propertyBox.className} tex={propertyTex} />
);

interface PropertyProps {
  readonly words: IntegerPropertyWords;
  readonly tex: string[];
  readonly line: string;
}

function Property({ words, tex, line }: PropertyProps) {
  const propertyClassName = integer.step({ tone: tex.length > 0 ? "ok" : "plain" });
  const propertyBoxes = map(tex, renderPropertyBox);
  return (
    <LabelledRow className={propertyClassName} label={words.label} labelClassName={integer.stepHead()}>
      <FormulaBox className={integer.texBox()} tex={words.claimTex} />
      {propertyBoxes}
      <RichLine className={PROPERTY.propertyLine.className} text={line} />
    </LabelledRow>
  );
}

/**
 * The proof that ∼ is an equivalence relation, run on the picked slips: reflexivity on A, symmetry on A and B
 * (when A ∼ B), transitivity on A, B and C (when A ∼ B and B ∼ C), with the sums of the proof in numbers.
 */
export function IntegerProperties({ configuration, picks }: ChecksProps) {
  const count = countOf(picks);
  const [firstSlip, secondSlip, thirdSlip] = picks;
  const words = (index: number) => ({
    x: count > index ? label(configuration, picks, index) : "",
    y: count > index + 1 ? label(configuration, picks, index + 1) : "",
    z: count > 2 ? label(configuration, picks, 2) : "",
  });
  const reflexive =
    count >= 1 ? [`${firstSlip.masuk} + ${firstSlip.keluar} = ${firstSlip.keluar} + ${firstSlip.masuk}`] : [];
  const isSymmetric = count >= 2 && sameBox(firstSlip, secondSlip);
  const isTransitive = count >= 3 && sameBox(firstSlip, secondSlip) && sameBox(secondSlip, thirdSlip);
  const pick = ({ wait, ok, skip }: IntegerPropertyWords, need: number, isOk: boolean) => {
    if (count < need) return wait;
    return isOk ? ok : (skip ?? wait);
  };
  const symmetryTex = isSymmetric ? [checkTex(secondSlip, firstSlip)] : [];
  const transitivityTex = isTransitive ? transitiveTex(firstSlip, secondSlip, thirdSlip) : [];
  const reflexiveLine = fill(pick(configuration.reflexive, 1, true), words(0));
  const symmetricLine = fill(pick(configuration.symmetric, 2, isSymmetric), words(0));
  const transitiveLine = fill(pick(configuration.transitive, 3, isTransitive), words(0));
  return (
    <LabelledRow className={integer.panel()} label={configuration.propsTitle} labelClassName={integer.stepHead()}>
      <Property words={configuration.reflexive} tex={reflexive} line={reflexiveLine} />
      <Property words={configuration.symmetric} tex={symmetryTex} line={symmetricLine} />
      <Property words={configuration.transitive} tex={transitivityTex} line={transitiveLine} />
    </LabelledRow>
  );
}
