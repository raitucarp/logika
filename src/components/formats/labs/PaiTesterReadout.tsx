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
  config: PaiTesterConfig;
  rule: PaiRule | undefined;
  report: ReturnType<typeof testRule>;
  rows: number;
  cols: number;
  pairOf: (p: PaiDrawer) => string;
}

/** The tester's verdict on this cabinet, the clashing drawers, the unused numbers, and the verdict on all of ℕ × ℕ. */
export function PaiTesterReadout({ config, rule, report, rows, cols, pairOf }: PaiTesterReadoutProps) {
  const ok = isEmpty(report.clashes);
  const rest = size(report.clashes) - SHOWN;
  const gapText = report.gapCount === 0
    ? fill(config.gapNone, { max: report.top })
    : fill(config.gapLine, { max: report.top, count: report.gapCount, list: report.firstGaps.join(", ") });

  return (
    <div className={pai.panel()}>
      <div className={pai.verdict({ ok })}>
        <RichMathText text={fill(ok ? config.verdictYes : config.verdictNo, { rows, cols, count: size(report.clashes) })} />
      </div>
      <div className={pai.clashList()}>
        <span className={lab.label({ size: "xs", caps: true })}>{config.clashTitle}</span>
        {ok && <p><RichMathText text={config.noClash} /></p>}
        {map(take(report.clashes, SHOWN), (c) => (
          <p key={`${c.a.n}-${c.a.m}-${c.b.n}-${c.b.m}`}>
            <RichMathText text={fill(config.clashLine, { a: pairOf(c.a), b: pairOf(c.b), code: c.code })} />
          </p>
        ))}
        {rest > 0 && <p className="text-ink-muted"><RichMathText text={fill(config.clashMore, { count: rest })} /></p>}
      </div>
      <p className={pai.note()}><RichMathText text={gapText} /></p>
      {rule && (
        <div className={pai.ruleNote()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.allLabel}</span>
          <p><RichMathText text={rule.verdictAll} /></p>
        </div>
      )}
    </div>
  );
}
