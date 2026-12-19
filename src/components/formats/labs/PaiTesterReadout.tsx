"use client";

import React from "react";
import { isEmpty, map, size, take } from "lodash-es";
import type { PaiDrawer, PaiRule, PaiTesterConfig } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import type { testRule } from "./pai-math";
import { lab } from "./lab.styles";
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

/** The tester's verdict on this cabinet, the clashing drawers, the unused numbers, and the verdict on all of ℕ × ℕ. */
export function PaiTesterReadout({ config, rule, report, rows, cols, pairOf }: PaiTesterReadoutProps) {
  const isOk = isEmpty(report.clashes);
  const rest = size(report.clashes) - SHOWN;
  const gapText = report.gapCount === 0
    ? fill(config.gapNone, { max: report.top })
    : fill(config.gapLine, { max: report.top, count: report.gapCount, list: report.firstGaps.join(", ") });

  const verdictText = fill(isOk ? config.verdictYes : config.verdictNo, { rows, cols, count: size(report.clashes) });
  const noClashLine = isOk ? <p><RichMathText text={config.noClash} /></p> : null;
  const clashLines = map(take(report.clashes, SHOWN), ({ a, b, code }) => (
    <p key={`${a.n}-${a.m}-${b.n}-${b.m}`}>
      <RichMathText text={fill(config.clashLine, { a: pairOf(a), b: pairOf(b), code })} />
    </p>
  ));
  const restLine = rest > 0 ? <p className="text-ink-muted"><RichMathText text={fill(config.clashMore, { count: rest })} /></p> : null;
  const ruleNote = rule ? (
    <div className={pai.ruleNote()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.allLabel}</span>
      <p><RichMathText text={rule.verdictAll} /></p>
    </div>
  ) : null;
  return (
    <div className={pai.panel()}>
      <div className={pai.verdict({ ok: isOk })}>
        <RichMathText text={verdictText} />
      </div>
      <div className={pai.clashList()}>
        <span className={lab.label({ size: "xs", caps: true })}>{config.clashTitle}</span>
        {noClashLine}
        {clashLines}
        {restLine}
      </div>
      <p className={pai.note()}><RichMathText text={gapText} /></p>
      {ruleNote}
    </div>
  );
}
