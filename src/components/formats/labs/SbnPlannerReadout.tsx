"use client";

import React from "react";
import { isEmpty } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnNames, SbnPairPreset, SbnPlannerConfig, SbnRuleOption } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { nameOf, texOf } from "./sbn-math";
import { berthsIn, type SbnCrossingView } from "./sbn-plan";
import { listOf } from "./sbn-presets";
import { sbn } from "./SchroderLabs.styles";

interface SbnPlannerReadoutProps {
  readonly config: SbnPlannerConfig;
  readonly names: SbnNames;
  readonly pair: SbnPairPreset;
  readonly fOpt: SbnRuleOption;
  readonly gOpt: SbnRuleOption;
  readonly fView: SbnCrossingView;
  readonly gView: SbnCrossingView;
  readonly isSmall: boolean;
}

/** Whether a berthing is one-to-one (with its reason) or which two boats share a berth. */
function MapLine({
  config,
  name,
  view,
  why,
}: {
  readonly config: SbnPlannerConfig;
  readonly name: string;
  readonly view: SbnCrossingView;
  readonly why: string;
}) {
  const { clash } = view;
  const clashClassName = sbn.step({ tone: clash ? "warn" : "ok" });
  const clashText = clash
    ? fill(config.collisionLine, { name, a: nameOf(clash.a), b: nameOf(clash.b), target: texOf(clash.target) })
    : fill(config.injectiveLine, { name });
  const whyNote = why ? (
    <span className={sbn.why()}>
      <RichMathText text={why} />
    </span>
  ) : null;
  return (
    <p className={clashClassName}>
      <RichMathText text={clashText} />
      {whyNote}
    </p>
  );
}

/** Which berths of a harbour no boat takes, and which are taken by boats from beyond the view. */
function HarbourLine({
  config,
  harbour,
  view,
}: {
  readonly config: SbnPlannerConfig;
  readonly harbour: string;
  readonly view: SbnCrossingView;
}) {
  const empty = berthsIn(view, "empty");
  const far = berthsIn(view, "beyond");
  const emptyClassName = sbn.step({ tone: isEmpty(empty) ? "plain" : "gold" });
  const emptyText = isEmpty(empty) ? fill(config.fullLine, { harbour }) : fill(config.emptyLine, { harbour, list: listOf(empty) });
  const beyondNote = !isEmpty(far) ? (
    <span className={sbn.why()}>
      <RichMathText text={fill(config.fromBeyondLine, { harbour, list: listOf(far) })} />
    </span>
  ) : null;
  return (
    <p className={emptyClassName}>
      <RichMathText text={emptyText} />
      {beyondNote}
    </p>
  );
}

const SBN_PLANNER_READOUT = {
  forthLine: { name: "f" },
  backLine: { name: "g" },
} as const;

/** The planner's reading: each berthing checked, the empty berths, the verdict by Schröder–Bernstein, and for small fleets a count. */
export function SbnPlannerReadout({ config, names, pair, fOpt, gOpt, fView, gView, isSmall }: SbnPlannerReadoutProps) {
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const isBoth = fView.isInjective && gView.isInjective;
  const verdict = match({ wasFolded: fView.isInjective, wasGathered: gView.isInjective })
    .with({ wasFolded: true, wasGathered: true }, () => config.verdictBoth)
    .with({ wasFolded: true, wasGathered: false }, () => config.verdictForth)
    .with({ wasFolded: false, wasGathered: true }, () => config.verdictBack)
    .otherwise(() => config.verdictNone);
  const sizes = { a: pair.ternate.size ?? 0, b: pair.tidore.size ?? 0 };

  const forthWhy = fOpt.rule.kind === "table" ? "" : fOpt.why;
  const backWhy = gOpt.rule.kind === "table" ? "" : gOpt.why;
  const theoremLine = isBoth ? <FormulaBox className={sbn.texBox()} tex={names.theoremTex} /> : null;
  const trustNote = isBoth ? <RichLine className={sbn.note()} text={config.trustNote} /> : null;
  const countClassName = sbn.step({ tone: sizes.a === sizes.b ? "ok" : "warn" });
  const countText = sizes.a === sizes.b ? config.countAgree : config.countDiffer;
  const countLine = isSmall ? (
    <p className={countClassName}>
      <RichMathText text={fill(config.countLine, sizes)} />
      <span className={sbn.why()}>
        <RichMathText text={countText} />
      </span>
    </p>
  ) : null;
  return (
    <div className={sbn.panel()}>
      <MapLine config={config} {...SBN_PLANNER_READOUT.forthLine} view={fView} why={forthWhy} />
      <MapLine config={config} {...SBN_PLANNER_READOUT.backLine} view={gView} why={backWhy} />
      <HarbourLine config={config} harbour={names.tidore} view={fView} />
      <HarbourLine config={config} harbour={names.ternate} view={gView} />
      <RichLine className={sbn.verdict({ ok: isBoth })} text={fill(verdict, slots)} />
      {theoremLine}
      {trustNote}
      {countLine}
    </div>
  );
}
