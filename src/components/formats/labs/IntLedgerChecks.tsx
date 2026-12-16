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
  config: IntLedgerConfig;
  picks: IntSlip[];
}

const label = (config: IntLedgerConfig, picks: IntSlip[], i: number) => `${config.pickNames[i]} ${pairText(picks[i])}`;

/** One picked slip: its balance, its box, and the box's members inside the window. */
export function IntSlipLines({ config, picks }: ChecksProps) {
  if (countOf(picks) === 0) return <p className={int.step()}><RichMathText text={config.idleLine} /></p>;
  return (
    <div className={int.panel()}>
      {map(picks, (p, i) => (
        <p key={i} className={int.step()}>
          <span className={int.chip({ pick: PICK_KEYS[i] })}>{config.pickNames[i]}</span>
          <RichMathText text={fill(config.slipLine, { name: config.pickNames[i], pair: pairText(p), balance: signed(balanceOf(p), true), box: boxText(p) })} />
          <span className={int.why()}>
            <RichMathText text={fill(config.boxLine, { box: boxText(p), list: join(map(boxInWindow(p, config.size), pairText), ", ") })} />
          </span>
        </p>
      ))}
    </div>
  );
}

/** The check a + d = c + b for every two picked slips, with their numbers. */
export function IntPairChecks({ config, picks }: ChecksProps) {
  const shown = filter(PAIRS, ([i, j]) => i < countOf(picks) && j < countOf(picks));
  if (countOf(shown) === 0) return null;
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.checksTitle}</span>
      {map(shown, ([i, j]) => {
        const ok = sameBox(picks[i], picks[j]);
        const words = { x: label(config, picks, i), y: label(config, picks, j) };
        return (
          <div key={`${i}${j}`} className={int.verdict({ ok })}>
            <div className={int.texBox()}><MathTex tex={checkTex(picks[i], picks[j])} /></div>
            <p className="mt-2"><RichMathText text={fill(ok ? config.sameLine : config.diffLine, words)} /></p>
          </div>
        );
      })}
    </div>
  );
}

function Property({ words, tex, line }: { words: IntPropertyWords; tex: string[]; line: string }) {
  return (
    <div className={int.step({ tone: tex.length > 0 ? "ok" : "plain" })}>
      <span className={int.stepHead()}>{words.label}</span>
      <div className={int.texBox()}><MathTex tex={words.claimTex} /></div>
      {map(tex, (t) => <div key={t} className={int.texBox({ className: "mt-2" })}><MathTex tex={t} /></div>)}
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
  const symOk = n >= 2 && sameBox(a, b);
  const transOk = n >= 3 && sameBox(a, b) && sameBox(b, c);
  const pick = (w: IntPropertyWords, need: number, ok: boolean) => (n < need ? w.wait : ok ? w.ok : (w.skip ?? w.wait));
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.propsTitle}</span>
      <Property words={config.refl} tex={refl} line={fill(pick(config.refl, 1, true), words(0))} />
      <Property words={config.sym} tex={symOk ? [checkTex(b, a)] : []} line={fill(pick(config.sym, 2, symOk), words(0))} />
      <Property words={config.trans} tex={transOk ? transTex(a, b, c) : []} line={fill(pick(config.trans, 3, transOk), words(0))} />
    </div>
  );
}
