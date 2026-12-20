"use client";

import React from "react";
import { isEmpty, map, size, take } from "lodash-es";
import type { PairingDrawer, PairingRule, PairingTesterConfiguration } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import type { testRule, PairingClash } from "./pairing-math";
import { LAB_LOOKS } from "./lab-looks";
import { pairing } from "./PairingLabs.styles";

/** How many clashes the readout lists before it only counts the rest. */
const SHOWN = 5;

interface PairingTesterReadoutProps {
  readonly configuration: PairingTesterConfiguration;
  readonly rule: PairingRule | undefined;
  readonly report: ReturnType<typeof testRule>;
  readonly rows: number;
  readonly columns: number;
  readonly pairOf: (drawer: PairingDrawer) => string;
}

const PAIRING_TESTER_READOUT_MORE_CLASHES = { className: "text-ink-muted" } as const;

/** The tester's verdict on this cabinet, the clashing drawers, the unused numbers, and the verdict on all of ℕ × ℕ. */
export function PairingTesterReadout({
  configuration,
  rule,
  report,
  rows,
  columns,
  pairOf,
}: PairingTesterReadoutProps) {
  const isOk = isEmpty(report.clashes);
  const rest = size(report.clashes) - SHOWN;
  const gapText =
    report.gapCount === 0
      ? fill(configuration.gapNone, { max: report.top })
      : fill(configuration.gapLine, { max: report.top, count: report.gapCount, list: report.firstGaps.join(", ") });

  const verdictText = fill(isOk ? configuration.verdictYes : configuration.verdictNo, {
    rows,
    cols: columns,
    count: size(report.clashes),
  });
  const noClashLine = isOk ? <RichLine text={configuration.noClash} /> : null;
  const renderClashLine = ({ firstDrawer, secondDrawer, code }: PairingClash) => {
    const clashKey = `${firstDrawer.first}-${firstDrawer.second}-${secondDrawer.first}-${secondDrawer.second}`;
    return (
      <RichLine
        key={clashKey}
        text={fill(configuration.clashLine, { a: pairOf(firstDrawer), b: pairOf(secondDrawer), code })}
      />
    );
  };
  const clashLines = map(take(report.clashes, SHOWN), renderClashLine);
  const restLine =
    rest > 0 ? (
      <RichLine
        className={PAIRING_TESTER_READOUT_MORE_CLASHES.className}
        text={fill(configuration.clashMore, { count: rest })}
      />
    ) : null;
  const ruleNote = rule ? (
    <LabelledRow
      className={pairing.ruleNote()}
      label={configuration.allLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <RichLine text={rule.verdictAll} />
    </LabelledRow>
  ) : null;
  return (
    <div className={pairing.panel()}>
      <div className={pairing.verdict({ ok: isOk })}>
        <RichMathText text={verdictText} />
      </div>
      <LabelledRow
        className={pairing.clashList()}
        label={configuration.clashTitle}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {noClashLine}
        {clashLines}
        {restLine}
      </LabelledRow>
      <RichLine className={pairing.note()} text={gapText} />
      {ruleNote}
    </div>
  );
}
