"use client";

import React from "react";
import { isEmpty } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnNames, SbnPairPreset, SbnPlannerConfig, SbnRuleOption } from "@/data/schema/schroder-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { nameOf, texOf } from "./sbn-math";
import { berthsIn, type SbnCrossingView } from "./sbn-plan";
import { listOf } from "./sbn-presets";
import { sbn } from "./SchroderLabs.styles";

interface SbnPlannerReadoutProps {
  config: SbnPlannerConfig;
  names: SbnNames;
  pair: SbnPairPreset;
  fOpt: SbnRuleOption;
  gOpt: SbnRuleOption;
  fView: SbnCrossingView;
  gView: SbnCrossingView;
  small: boolean;
}

/** Whether a berthing is one-to-one (with its reason) or which two boats share a berth. */
function MapLine({ config, name, view, why }: { config: SbnPlannerConfig; name: string; view: SbnCrossingView; why: string }) {
  const { clash } = view;
  return (
    <p className={sbn.step({ tone: clash ? "warn" : "ok" })}>
      <RichMathText text={clash ? fill(config.collisionLine, { name, a: nameOf(clash.a), b: nameOf(clash.b), target: texOf(clash.target) }) : fill(config.injectiveLine, { name })} />
      {why && <span className={sbn.why()}><RichMathText text={why} /></span>}
    </p>
  );
}

/** Which berths of a harbour no boat takes, and which are taken by boats from beyond the view. */
function HarbourLine({ config, harbour, view }: { config: SbnPlannerConfig; harbour: string; view: SbnCrossingView }) {
  const empty = berthsIn(view, "empty");
  const far = berthsIn(view, "beyond");
  return (
    <p className={sbn.step({ tone: isEmpty(empty) ? "plain" : "gold" })}>
      <RichMathText text={isEmpty(empty) ? fill(config.fullLine, { harbour }) : fill(config.emptyLine, { harbour, list: listOf(empty) })} />
      {!isEmpty(far) && <span className={sbn.why()}><RichMathText text={fill(config.fromBeyondLine, { harbour, list: listOf(far) })} /></span>}
    </p>
  );
}

/** The planner's reading: each berthing checked, the empty berths, the verdict by Schröder–Bernstein, and for small fleets a count. */
export function SbnPlannerReadout({ config, names, pair, fOpt, gOpt, fView, gView, small }: SbnPlannerReadoutProps) {
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const both = fView.injective && gView.injective;
  const verdict = match({ f: fView.injective, g: gView.injective })
    .with({ f: true, g: true }, () => config.verdictBoth)
    .with({ f: true, g: false }, () => config.verdictForth)
    .with({ f: false, g: true }, () => config.verdictBack)
    .otherwise(() => config.verdictNone);
  const sizes = { a: pair.ternate.size ?? 0, b: pair.tidore.size ?? 0 };

  return (
    <div className={sbn.panel()}>
      <MapLine config={config} name="f" view={fView} why={fOpt.rule.kind === "table" ? "" : fOpt.why} />
      <MapLine config={config} name="g" view={gView} why={gOpt.rule.kind === "table" ? "" : gOpt.why} />
      <HarbourLine config={config} harbour={names.tidore} view={fView} />
      <HarbourLine config={config} harbour={names.ternate} view={gView} />
      <p className={sbn.verdict({ ok: both })}><RichMathText text={fill(verdict, slots)} /></p>
      {both && <div className={sbn.texBox()}><MathTex tex={names.theoremTex} /></div>}
      {both && <p className={sbn.note()}><RichMathText text={config.trustNote} /></p>}
      {small && (
        <p className={sbn.step({ tone: sizes.a === sizes.b ? "ok" : "warn" })}>
          <RichMathText text={fill(config.countLine, sizes)} />
          <span className={sbn.why()}>
            <RichMathText text={sizes.a === sizes.b ? config.countAgree : config.countDiffer} />
          </span>
        </p>
      )}
    </div>
  );
}
