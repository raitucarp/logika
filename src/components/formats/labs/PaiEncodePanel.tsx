"use client";

import React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { match } from "ts-pattern";
import type { PaiBenchConfig, PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { decode, encodeSteps, herbOf } from "./pai-math";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

interface PaiEncodePanelProps {
  readonly config: PaiBenchConfig;
  readonly names: PaiNames;
  readonly target: PaiDrawer;
  readonly count: number;
  readonly limit: number;
  readonly onCount: (count: number) => void;
}

/** Drawer → code in three short steps, then the same number reached by counting drawer after drawer along the zig-zag. */
export function PaiEncodePanel({ config, names, target, count, limit, onCount }: PaiEncodePanelProps) {
  const { s, sum, t, code } = encodeSteps(target);
  const pairOf = ({ n, m }: PaiDrawer) => fill(names.pairTemplate, { n, m });
  const pair = pairOf(target);
  const last = count - 1;
  const countNote = match(last)
    .when((k) => k < code, () => fill(config.countAhead, { left: code - last, pair }))
    .when((k) => k === code, () => fill(config.countMatch, { code, pair }))
    .otherwise(() => fill(config.countPast, { code, pair }));

  const countLess = () => onCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onCount(Number(target.value));
  const countMore = () => onCount(count + 1);
  const resetCount = () => onCount(0);
  const countLine = count > 0 ? <p className={pai.note()}><RichMathText text={fill(config.countLine, { k: last, pair: pairOf(decode(last)) })} /></p> : null;
  return (
    <>
      <div className={pai.steps()}>
        <div className={pai.step({ tone: "aisle" })}><RichMathText text={fill(config.diagonalStep, { n: target.n, m: target.m, s })} /></div>
        <div className={pai.step({ tone: "triangle" })}><RichMathText text={fill(config.triangleStep, { s, sum, t })} /></div>
        <div className={pai.step({ tone: "result" })}><RichMathText text={fill(config.shiftStep, { t, n: target.n, code, pair, herb: herbOf(names, target) })} /></div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</span>
        <div className={pai.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={countLess} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={0} max={limit} value={count} onChange={changeCount} className={pai.slider()} aria-label={config.countLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={countMore} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className={pai.row()}>
          <button type="button" onClick={resetCount} className={lab.toggle({ outlined: true })}>
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
          </button>
        </div>
        {countLine}
        <div className={pai.verdict({ ok: last === code })}><RichMathText text={countNote} /></div>
      </div>
    </>
  );
}
