"use client";

import React, { useMemo } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { cleanAfter, dedupSteps } from "./enm-dedup-math";
import { fill } from "./inv-math";
import type { EquTraysBench } from "./use-equ-trays";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * An endless, enumerable guest list is ≈ ℕ: walk the guest book and skip every name already seen; the k-th new
 * name becomes g(k − 1). The book never runs out of new names (the guests are endless), so g is a bijection ℕ → A.
 */
export function EquNatPanel({ config: c, bench }: { readonly config: EquTraysConfig; readonly bench: EquTraysBench }) {
  const w = c.nat;
  const done = bench.state.natDone;
  const steps = useMemo(() => dedupSteps(w.values), [w.values]);
  const clean = cleanAfter(steps, done);
  const last = steps[done - 1];
  const guest = (x: number) => fill(w.guestName, { x });
  const status = !last
    ? null
    : fill(last.kind === "new" ? w.newLine : w.repeatLine, { i: last.i, x: guest(last.x), k: last.j - 1 });

  const stepCells = map(steps, ({ kind, i, x }, idx) => {
    const tone = match({ isPending: idx >= done, kind })
      .with({ isPending: true }, () => "plain" as const)
      .with({ kind: "new" }, () => "new" as const)
      .otherwise(() => "repeat" as const);
    const stepClassName = equ.td({ tone });
    return (
      <td key={i} className={stepClassName}>{guest(x)}</td>
    );
  });
  const cleanCells = map(clean, (x, k) => <td key={k} className={equ.td({ tone: "hot" })}>{`${k} ↦ ${guest(x)}`}</td>);
  const statusClassName = equ.step({ tone: last?.kind === "new" ? "ok" : "plain" });
  const statusLine = status ? <p className={statusClassName}><RichMathText text={status} /></p> : null;
  const doneVerdict = done >= steps.length ? <p className={equ.verdict({ ok: true })}><RichMathText text={fill(w.doneLine, { list: join(take(map(clean, guest), 3), ", ") })} /></p> : null;
  return (
    <div className={equ.panel()}>
      <div className={equ.row()}>
        <button type="button" onClick={bench.natStep} disabled={done >= steps.length} className={lab.toggle({ active: done < steps.length })}>
          <StepForward className="mr-1 inline h-3.5 w-3.5" />{w.stepLabel}
        </button>
        <button type="button" onClick={bench.natRun} className={lab.toggle({ outlined: true })}>
          <FastForward className="mr-1 inline h-3.5 w-3.5" />{w.runLabel}
        </button>
        <button type="button" onClick={bench.natReset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{w.resetLabel}
        </button>
      </div>
      <div className={equ.scroll()}>
        <table className={equ.table()}>
          <tbody>
            <tr>
              <th className={equ.th()}><RichMathText text={w.rawLabel} /></th>
              {stepCells}
              <td className={equ.td({ tone: "plain" })}>{c.moreMark}</td>
            </tr>
            <tr>
              <th className={equ.th()}><RichMathText text={w.cleanLabel} /></th>
              {cleanCells}
              <td className={equ.td({ tone: "plain" })}>{c.moreMark}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {statusLine}
      {doneVerdict}
    </div>
  );
}
