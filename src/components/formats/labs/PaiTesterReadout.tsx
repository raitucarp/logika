"use client";

import React from "react";
import { isEmpty, map, size, take } from "lodash-es";
import type { PaiDrawer, PaiRule, PaiTesterConfig } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import type { testRule } from "./pai-math";
import { LAB_LOOKS } from "./lab-looks";
import { pai } from "./PairingLabs.styles";

/** How many clashes the readout lists before it only counts the rest. */
const SHOWN = 5;

interface PaiTesterReadoutProps {
  readonly config: PaiTesterConfig;
  readonly rule: PaiRule | undefined;
  readonly report: ReturnType<typeof testRule>;
  readonly rows: number;
  readonly cols: number;
  readonly pairOf: (p: PaiDrawer) => string;
}

const PAI_TESTER_READOUT_MORE_CLASHES = { className: "text-ink-muted" } as const;

/** The tester's verdict on this cabinet, the clashing drawers, the unused numbers, and the verdict on all of ℕ × ℕ. */
export function PaiTesterReadout({ config, rule, report, rows, cols, pairOf }: PaiTesterReadoutProps) {
  const isOk = isEmpty(report.clashes);
  const rest = size(report.clashes) - SHOWN;
  const gapText =
    report.gapCount === 0
      ? fill(config.gapNone, { max: report.top })
      : fill(config.gapLine, { max: report.top, count: report.gapCount, list: report.firstGaps.join(", ") });

  const verdictText = fill(isOk ? config.verdictYes : config.verdictNo, { rows, cols, count: size(report.clashes) });
  const noClashLine = isOk ? <RichLine text={config.noClash} /> : null;
  const clashLines = map(take(report.clashes, SHOWN), ({ a, b, code }) => {
    const clashKey = `${a.n}-${a.m}-${b.n}-${b.m}`;
    return <RichLine key={clashKey} text={fill(config.clashLine, { a: pairOf(a), b: pairOf(b), code })} />;
  });
  const restLine =
    rest > 0 ? <RichLine className={PAI_TESTER_READOUT_MORE_CLASHES.className} text={fill(config.clashMore, { count: rest })} /> : null;
  const ruleNote = rule ? (
    <LabelledRow className={pai.ruleNote()} label={config.allLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <RichLine text={rule.verdictAll} />
    </LabelledRow>
  ) : null;
  return (
    <div className={pai.panel()}>
      <div className={pai.verdict({ ok: isOk })}>
        <RichMathText text={verdictText} />
      </div>
      <LabelledRow className={pai.clashList()} label={config.clashTitle} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {noClashLine}
        {clashLines}
        {restLine}
      </LabelledRow>
      <RichLine className={pai.note()} text={gapText} />
      {ruleNote}
    </div>
  );
}
