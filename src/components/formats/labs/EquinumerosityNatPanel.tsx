"use client";

import React, { useMemo } from "react";
import { PiFastForwardBold, PiArrowCounterClockwiseBold, PiSkipForwardBold } from "react-icons/pi";
import { join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { cleanAfter, deduplicateSteps, type DeduplicateStep } from "./enumeration-deduplicate-math";
import { fill } from "./inverse-math-text";
import type { EquinumerosityTraysBench } from "./use-equinumerosity-trays";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityNatWords } from "@/data/schema/equinumerosity-lab-trays";

const EQUINUMEROSITY_NAT_PANEL = {
  hotCell: { className: equinumerosity.td({ tone: "hot" }) },
  okVerdict: { className: equinumerosity.verdict({ ok: true }) },
  plainCell: { className: equinumerosity.td({ tone: "plain" }) },
} as const;

interface NatTableProps {
  readonly steps: DeduplicateStep[];
  readonly done: number;
  readonly guest: (x: number) => string;
  readonly clean: number[];
  readonly words: EquinumerosityNatWords;
  readonly configuration: EquinumerosityTraysConfiguration;
}

const whenPending = () => "plain" as const;
const whenNew = () => "new" as const;
const otherwiseTone = () => "repeat" as const;

/** The numbers above, the elements they count below. */
function NatTable({ steps, done, guest, clean, words, configuration }: NatTableProps) {
  const renderStepCell = ({ kind, sourcePosition, x }: DeduplicateStep, stepIndex: number) => {
    const tone = match({ isPending: stepIndex >= done, kind })
      .with({ isPending: true }, whenPending)
      .with({ kind: "new" }, whenNew)
      .otherwise(otherwiseTone);
    const stepClassName = equinumerosity.td({ tone });
    return (
      <td key={sourcePosition} className={stepClassName}>
        {guest(x)}
      </td>
    );
  };
  const stepCells = map(steps, renderStepCell);
  const renderCleanCell = (x: number, index: number) => (
    <td key={index} {...EQUINUMEROSITY_NAT_PANEL.hotCell}>{`${index} ↦ ${guest(x)}`}</td>
  );
  const cleanCells = map(clean, renderCleanCell);
  return (
    <div className={equinumerosity.scroll()}>
      <table className={equinumerosity.table()}>
        <tbody>
          <tr>
            <th className={equinumerosity.th()}>
              <RichMathText text={words.rawLabel} />
            </th>
            {stepCells}
            <td {...EQUINUMEROSITY_NAT_PANEL.plainCell}>{configuration.moreMark}</td>
          </tr>
          <tr>
            <th className={equinumerosity.th()}>
              <RichMathText text={words.cleanLabel} />
            </th>
            {cleanCells}
            <td {...EQUINUMEROSITY_NAT_PANEL.plainCell}>{configuration.moreMark}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

interface NatButtonsProps {
  readonly words: EquinumerosityNatWords;
  readonly bench: EquinumerosityTraysBench;
  readonly done: number;
  readonly steps: DeduplicateStep[];
}

/** Count one step, run to the end, or start again. */
function NatButtons({ words, bench, done, steps }: NatButtonsProps) {
  return (
    <div className={equinumerosity.row()}>
      <LabAction
        icon={PiSkipForwardBold}
        label={words.stepLabel}
        onClick={bench.natStep}
        disabled={done >= steps.length}
        className={lab.toggle({ active: done < steps.length })}
      />
      <LabAction icon={PiFastForwardBold} label={words.runLabel} onClick={bench.natRun} />
      <LabAction icon={PiArrowCounterClockwiseBold} label={words.resetLabel} onClick={bench.natReset} />
    </div>
  );
}

interface EquinumerosityNatPanelProps {
  readonly configuration: EquinumerosityTraysConfiguration;
  readonly bench: EquinumerosityTraysBench;
}

/**
 * An endless, enumerable guest list is ≈ ℕ: walk the guest book and skip every name already seen; the k-th new
 * name becomes g(k − 1). The book never runs out of new names (the guests are endless), so g is a bijection ℕ → A.
 */
export function EquinumerosityNatPanel({ configuration, bench }: EquinumerosityNatPanelProps) {
  const words = configuration.nat;
  const done = bench.state.natDone;
  const steps = useMemo(() => deduplicateSteps(words.values), [words.values]);
  const clean = cleanAfter(steps, done);
  const last = steps[done - 1];
  const guest = (x: number) => fill(words.guestName, { x });
  const status = !last
    ? null
    : fill(last.kind === "new" ? words.newLine : words.repeatLine, {
        i: last.sourcePosition,
        x: guest(last.x),
        k: last.cleanPosition - 1,
      });

  const statusClassName = equinumerosity.step({ tone: last?.kind === "new" ? "ok" : "plain" });
  const statusLine = status ? <RichLine className={statusClassName} text={status} /> : null;
  const doneTextText = fill(words.doneLine, { list: join(take(map(clean, guest), 3), ", ") });
  const doneVerdict =
    done >= steps.length ? (
      <RichLine className={EQUINUMEROSITY_NAT_PANEL.okVerdict.className} text={doneTextText} />
    ) : null;
  return (
    <div className={equinumerosity.panel()}>
      <NatButtons words={words} bench={bench} done={done} steps={steps} />
      <NatTable steps={steps} done={done} guest={guest} clean={clean} words={words} configuration={configuration} />
      {statusLine}
      {doneVerdict}
    </div>
  );
}
