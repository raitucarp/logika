"use client";

import React from "react";
import { filter, join, map, size as countOf } from "lodash-es";
import type { IntLedgerConfig, IntPropertyWords, IntSlip } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { balanceOf, boxInWindow, boxText, checkTex, pairText, sameBox, signed, transTex } from "./int-math";
import { int } from "./IntegersLabs.styles";

const PICK_KEYS = ["a", "b", "c"] as const;
/** The pairs of picks whose check is shown: A–B, B–C, A–C. */
const PAIRS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 2],
];

interface ChecksProps {
  readonly config: IntLedgerConfig;
  readonly picks: IntSlip[];
}

const label = ({ pickNames }: IntLedgerConfig, picks: IntSlip[], i: number) => `${pickNames[i]} ${pairText(picks[i])}`;

/** One picked slip: its balance, its box, and the box's members inside the window. */
export function IntSlipLines({ config, picks }: ChecksProps) {
  if (countOf(picks) === 0) return <RichLine className={int.step()} text={config.idleLine} />;
  const pickLines = map(picks, (p, i) => {
    const slipText = fill(config.slipLine, {
      name: config.pickNames[i],
      pair: pairText(p),
      balance: signed(balanceOf(p), true),
      box: boxText(p),
    });
    const boxListText = fill(config.boxLine, { box: boxText(p), list: join(map(boxInWindow(p, config.size), pairText), ", ") });
    return (
      <p key={i} className={int.step()}>
        <span className={int.chip({ pick: PICK_KEYS[i] })}>{config.pickNames[i]}</span>
        <RichMathText text={slipText} />
        <span className={int.why()}>
          <RichMathText text={boxListText} />
        </span>
      </p>
    );
  });
  return <div className={int.panel()}>{pickLines}</div>;
}

const INT_PAIR_CHECKS_CHECK_LINE = { className: "mt-2" } as const;

/** The check a + d = c + b for every two picked slips, with their numbers. */
export function IntPairChecks({ config, picks }: ChecksProps) {
  const shown = filter(PAIRS, ([i, j]) => i < countOf(picks) && j < countOf(picks));
  if (countOf(shown) === 0) return null;
  const checkRows = map(shown, ([i, j]) => {
    const isOk = sameBox(picks[i], picks[j]);
    const words = { x: label(config, picks, i), y: label(config, picks, j) };
    const checkText = fill(isOk ? config.sameLine : config.diffLine, words);
    const checkKey = `${i}${j}`;
    return (
      <div key={checkKey} className={int.verdict({ ok: isOk })}>
        <FormulaBox className={int.texBox()} tex={checkTex(picks[i], picks[j])} />
        <RichLine className={INT_PAIR_CHECKS_CHECK_LINE.className} text={checkText} />
      </div>
    );
  });
  return (
    <LabelledRow className={int.panel()} label={config.checksTitle} labelClassName={int.stepHead()}>
      {checkRows}
    </LabelledRow>
  );
}

const PROPERTY = {
  propertyBox: { className: int.texBox({ className: "mt-2" }) },
  propertyLine: { className: "mt-2" },
} as const;

function Property({ words, tex, line }: { readonly words: IntPropertyWords; readonly tex: string[]; readonly line: string }) {
  const propertyClassName = int.step({ tone: tex.length > 0 ? "ok" : "plain" });
  const propertyBoxes = map(tex, (t) => <FormulaBox key={t} className={PROPERTY.propertyBox.className} tex={t} />);
  return (
    <LabelledRow className={propertyClassName} label={words.label} labelClassName={int.stepHead()}>
      <FormulaBox className={int.texBox()} tex={words.claimTex} />
      {propertyBoxes}
      <RichLine className={PROPERTY.propertyLine.className} text={line} />
    </LabelledRow>
  );
}

/**
 * The proof that ∼ is an equivalence relation, run on the picked slips: reflexivity on A, symmetry on A and B
 * (when A ∼ B), transitivity on A, B and C (when A ∼ B and B ∼ C), with the sums of the proof in numbers.
 */
export function IntProperties({ config, picks }: ChecksProps) {
  const n = countOf(picks);
  const [a, b, c] = picks;
  const words = (i: number) => ({
    x: n > i ? label(config, picks, i) : "",
    y: n > i + 1 ? label(config, picks, i + 1) : "",
    z: n > 2 ? label(config, picks, 2) : "",
  });
  const refl = n >= 1 ? [`${a.masuk} + ${a.keluar} = ${a.keluar} + ${a.masuk}`] : [];
  const isSymmetric = n >= 2 && sameBox(a, b);
  const isTransitive = n >= 3 && sameBox(a, b) && sameBox(b, c);
  const pick = ({ wait, ok, skip }: IntPropertyWords, need: number, isOk: boolean) => {
    if (n < need) return wait;
    return isOk ? ok : (skip ?? wait);
  };
  const symmetryTex = isSymmetric ? [checkTex(b, a)] : [];
  const transitivityTex = isTransitive ? transTex(a, b, c) : [];
  const reflexiveLine = fill(pick(config.refl, 1, true), words(0));
  const symmetricLine = fill(pick(config.sym, 2, isSymmetric), words(0));
  const transitiveLine = fill(pick(config.trans, 3, isTransitive), words(0));
  return (
    <LabelledRow className={int.panel()} label={config.propsTitle} labelClassName={int.stepHead()}>
      <Property words={config.refl} tex={refl} line={reflexiveLine} />
      <Property words={config.sym} tex={symmetryTex} line={symmetricLine} />
      <Property words={config.trans} tex={transitivityTex} line={transitiveLine} />
    </LabelledRow>
  );
}
