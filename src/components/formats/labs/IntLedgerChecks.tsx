"use client";

import React from "react";
import { filter, join, map, size as countOf } from "lodash-es";
import type { IntLedgerConfig, IntPropertyWords, IntSlip } from "@/data/schema/integers-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { balanceOf, boxInWindow, boxText, checkTex, pairText, sameBox, signed, transTex } from "./int-math";
import { int } from "./IntegersLabs.styles";

const PICK_KEYS = ["a", "b", "c"] as const;
/** The pairs of picks whose check is shown: A–B, B–C, A–C. */
const PAIRS: [number, number][] = [[0, 1], [1, 2], [0, 2]];

interface ChecksProps {
  readonly config: IntLedgerConfig;
  readonly picks: IntSlip[];
}

const label = ({ pickNames }: IntLedgerConfig, picks: IntSlip[], i: number) => `${pickNames[i]} ${pairText(picks[i])}`;

/** One picked slip: its balance, its box, and the box's members inside the window. */
export function IntSlipLines({ config, picks }: ChecksProps) {
  if (countOf(picks) === 0) return <p className={int.step()}><RichMathText text={config.idleLine} /></p>;
  const pickLines = map(picks, (p, i) => (
    <p key={i} className={int.step()}>
      <span className={int.chip({ pick: PICK_KEYS[i] })}>{config.pickNames[i]}</span>
      <RichMathText text={fill(config.slipLine, { name: config.pickNames[i], pair: pairText(p), balance: signed(balanceOf(p), true), box: boxText(p) })} />
      <span className={int.why()}>
        <RichMathText text={fill(config.boxLine, { box: boxText(p), list: join(map(boxInWindow(p, config.size), pairText), ", ") })} />
      </span>
    </p>
  ));
  return (
    <div className={int.panel()}>
      {pickLines}
    </div>
  );
}

/** The check a + d = c + b for every two picked slips, with their numbers. */
export function IntPairChecks({ config, picks }: ChecksProps) {
  const shown = filter(PAIRS, ([i, j]) => i < countOf(picks) && j < countOf(picks));
  if (countOf(shown) === 0) return null;
  const checkRows = map(shown, ([i, j]) => {
    const isOk = sameBox(picks[i], picks[j]);
    const words = { x: label(config, picks, i), y: label(config, picks, j) };
    const checkText = fill(isOk ? config.sameLine : config.diffLine, words);
    return (
      <div key={`${i}${j}`} className={int.verdict({ ok: isOk })}>
        <div className={int.texBox()}><MathTex tex={checkTex(picks[i], picks[j])} /></div>
        <p className="mt-2"><RichMathText text={checkText} /></p>
      </div>
    );
  });
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.checksTitle}</span>
      {checkRows}
    </div>
  );
}

function Property({ words, tex, line }: { readonly words: IntPropertyWords; readonly tex: string[]; readonly line: string }) {
  const propertyClassName = int.step({ tone: tex.length > 0 ? "ok" : "plain" });
  const propertyBoxes = map(tex, (t) => <div key={t} className={int.texBox({ className: "mt-2" })}><MathTex tex={t} /></div>);
  return (
    <div className={propertyClassName}>
      <span className={int.stepHead()}>{words.label}</span>
      <div className={int.texBox()}><MathTex tex={words.claimTex} /></div>
      {propertyBoxes}
      <p className="mt-2"><RichMathText text={line} /></p>
    </div>
  );
}

/**
 * The proof that ∼ is an equivalence relation, run on the picked slips: reflexivity on A, symmetry on A and B
 * (when A ∼ B), transitivity on A, B and C (when A ∼ B and B ∼ C), with the sums of the proof in numbers.
 */
export function IntProperties({ config, picks }: ChecksProps) {
  const n = countOf(picks);
  const [a, b, c] = picks;
  const words = (i: number) => ({ x: n > i ? label(config, picks, i) : "", y: n > i + 1 ? label(config, picks, i + 1) : "", z: n > 2 ? label(config, picks, 2) : "" });
  const refl = n >= 1 ? [`${a.masuk} + ${a.keluar} = ${a.keluar} + ${a.masuk}`] : [];
  const isSymmetric = n >= 2 && sameBox(a, b);
  const isTransitive = n >= 3 && sameBox(a, b) && sameBox(b, c);
  const pick = ({ wait, ok, skip }: IntPropertyWords, need: number, isOk: boolean) => {
    if (n < need) return wait;
    return isOk ? ok : (skip ?? wait);
  };
  const symmetryTex = isSymmetric ? [checkTex(b, a)] : [];
  const transitivityTex = isTransitive ? transTex(a, b, c) : [];
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.propsTitle}</span>
      <Property words={config.refl} tex={refl} line={fill(pick(config.refl, 1, true), words(0))} />
      <Property words={config.sym} tex={symmetryTex} line={fill(pick(config.sym, 2, isSymmetric), words(0))} />
      <Property words={config.trans} tex={transitivityTex} line={fill(pick(config.trans, 3, isTransitive), words(0))} />
    </div>
  );
}
