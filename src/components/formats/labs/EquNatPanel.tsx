"use client";

import React, { useMemo } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { cleanAfter, dedupSteps, type DedupStep } from "./enm-dedup-math";
import { fill } from "./inv-math";
import type { EquTraysBench } from "./use-equ-trays";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";
import type { EquNatWords } from "@/data/schema/equinumerosity-lab-trays";

const EQU_NAT_PANEL = {
  hotTd: { className: equ.td({ tone: "hot" }) },
  okVerdict: { className: equ.verdict({ ok: true }) },
  plainTd: { className: equ.td({ tone: "plain" }) },
} as const;

interface NatTableProps {
  readonly steps: DedupStep[];
  readonly done: number;
  readonly guest: (x: number) => string;
  readonly clean: number[];
  readonly w: EquNatWords;
  readonly c: EquTraysConfig;
}

/** The numbers above, the elements they count below. */
function NatTable({ steps, done, guest, clean, w, c }: NatTableProps) {
  const stepCells = map(steps, ({ kind, i, x }, idx) => {
    const tone = match({ isPending: idx >= done, kind })
      .with({ isPending: true }, () => "plain" as const)
      .with({ kind: "new" }, () => "new" as const)
      .otherwise(() => "repeat" as const);
    const stepClassName = equ.td({ tone });
    return (
      <td key={i} className={stepClassName}>
        {guest(x)}
      </td>
    );
  });
  const cleanCells = map(clean, (x, k) => <td key={k} {...EQU_NAT_PANEL.hotTd}>{`${k} ↦ ${guest(x)}`}</td>);
  return (
    <div className={equ.scroll()}>
      <table className={equ.table()}>
        <tbody>
          <tr>
            <th className={equ.th()}>
              <RichMathText text={w.rawLabel} />
            </th>
            {stepCells}
            <td {...EQU_NAT_PANEL.plainTd}>{c.moreMark}</td>
          </tr>
          <tr>
            <th className={equ.th()}>
              <RichMathText text={w.cleanLabel} />
            </th>
            {cleanCells}
            <td {...EQU_NAT_PANEL.plainTd}>{c.moreMark}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

interface NatButtonsProps {
  readonly w: EquNatWords;
  readonly bench: EquTraysBench;
  readonly done: number;
  readonly steps: DedupStep[];
}

/** Count one step, run to the end, or start again. */
function NatButtons({ w, bench, done, steps }: NatButtonsProps) {
  return (
    <div className={equ.row()}>
      <LabAction
        icon={StepForward}
        label={w.stepLabel}
        onClick={bench.natStep}
        disabled={done >= steps.length}
        className={lab.toggle({ active: done < steps.length })}
      />
      <LabAction icon={FastForward} label={w.runLabel} onClick={bench.natRun} />
      <LabAction icon={RotateCcw} label={w.resetLabel} onClick={bench.natReset} />
    </div>
  );
}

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
  const status = !last ? null : fill(last.kind === "new" ? w.newLine : w.repeatLine, { i: last.i, x: guest(last.x), k: last.j - 1 });

  const statusClassName = equ.step({ tone: last?.kind === "new" ? "ok" : "plain" });
  const statusLine = status ? <RichLine className={statusClassName} text={status} /> : null;
  const doneTextText = fill(w.doneLine, { list: join(take(map(clean, guest), 3), ", ") });
  const doneVerdict = done >= steps.length ? <RichLine className={EQU_NAT_PANEL.okVerdict.className} text={doneTextText} /> : null;
  return (
    <div className={equ.panel()}>
      <NatButtons w={w} bench={bench} done={done} steps={steps} />
      <NatTable steps={steps} done={done} guest={guest} clean={clean} w={w} c={c} />
      {statusLine}
      {doneVerdict}
    </div>
  );
}
