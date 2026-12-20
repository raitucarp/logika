"use client";

import { constant, isEmpty } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { nameOf, texOf } from "./schroeder-bernstein-math";
import { berthsIn } from "./schroeder-bernstein-plan";
import { listOf } from "./schroeder-bernstein-presets";
import { schroederBernstein } from "./SchroderLabs.styles";
import type {
  HarbourLineProps,
  MapLineProps,
  SchroederBernsteinPlannerReadoutProps,
} from "./schroeder-bernstein-planner-readout-types";

/** Whether a berthing is one-to-one (with its reason) or which two boats share a berth. */
function MapLine({ configuration, name, view, why }: MapLineProps) {
  const { clash } = view;
  const clashClassName = schroederBernstein.step({ tone: clash ? "warn" : "ok" });
  const clashText = clash
    ? fill(configuration.collisionLine, {
        name,
        a: nameOf(clash.firstElement),
        b: nameOf(clash.secondElement),
        target: texOf(clash.target),
      })
    : fill(configuration.injectiveLine, { name });
  const whyNote = why ? (
    <span className={schroederBernstein.why()}>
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
function HarbourLine({ configuration, harbour, view }: HarbourLineProps) {
  const empty = berthsIn(view, "empty");
  const far = berthsIn(view, "beyond");
  const emptyClassName = schroederBernstein.step({ tone: isEmpty(empty) ? "plain" : "gold" });
  const emptyText = isEmpty(empty)
    ? fill(configuration.fullLine, { harbour })
    : fill(configuration.emptyLine, { harbour, list: listOf(empty) });
  const beyondNote = !isEmpty(far) ? (
    <span className={schroederBernstein.why()}>
      <RichMathText text={fill(configuration.fromBeyondLine, { harbour, list: listOf(far) })} />
    </span>
  ) : null;
  return (
    <p className={emptyClassName}>
      <RichMathText text={emptyText} />
      {beyondNote}
    </p>
  );
}

const SCHROEDER_BERNSTEIN_PLANNER_READOUT = {
  forthLine: { name: "f" },
  backLine: { name: "g" },
} as const;

/** The planner's reading: each berthing checked, the empty berths, the verdict by Schröder–Bernstein, and for small fleets a count. */
export function SchroederBernsteinPlannerReadout({
  configuration,
  names,
  pair,
  forwardOption,
  backwardOption,
  forwardView,
  backwardView,
  isSmall,
}: SchroederBernsteinPlannerReadoutProps) {
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const isBoth = forwardView.isInjective && backwardView.isInjective;
  const verdict = match({ wasFolded: forwardView.isInjective, wasGathered: backwardView.isInjective })
    .with({ wasFolded: true, wasGathered: true }, constant(configuration.verdictBoth))
    .with({ wasFolded: true, wasGathered: false }, constant(configuration.verdictForth))
    .with({ wasFolded: false, wasGathered: true }, constant(configuration.verdictBack))
    .otherwise(constant(configuration.verdictNone));
  const sizes = { a: pair.ternate.size ?? 0, b: pair.tidore.size ?? 0 };

  const forthWhy = forwardOption.rule.kind === "table" ? "" : forwardOption.why;
  const backWhy = backwardOption.rule.kind === "table" ? "" : backwardOption.why;
  const theoremLine = isBoth ? <FormulaBox className={schroederBernstein.texBox()} tex={names.theoremTex} /> : null;
  const trustNote = isBoth ? <RichLine className={schroederBernstein.note()} text={configuration.trustNote} /> : null;
  const countClassName = schroederBernstein.step({ tone: sizes.a === sizes.b ? "ok" : "warn" });
  const countText = sizes.a === sizes.b ? configuration.countAgree : configuration.countDiffer;
  const countLine = isSmall ? (
    <p className={countClassName}>
      <RichMathText text={fill(configuration.countLine, sizes)} />
      <span className={schroederBernstein.why()}>
        <RichMathText text={countText} />
      </span>
    </p>
  ) : null;
  return (
    <div className={schroederBernstein.panel()}>
      <MapLine
        configuration={configuration}
        {...SCHROEDER_BERNSTEIN_PLANNER_READOUT.forthLine}
        view={forwardView}
        why={forthWhy}
      />
      <MapLine
        configuration={configuration}
        {...SCHROEDER_BERNSTEIN_PLANNER_READOUT.backLine}
        view={backwardView}
        why={backWhy}
      />
      <HarbourLine configuration={configuration} harbour={names.tidore} view={forwardView} />
      <HarbourLine configuration={configuration} harbour={names.ternate} view={backwardView} />
      <RichLine className={schroederBernstein.verdict({ ok: isBoth })} text={fill(verdict, slots)} />
      {theoremLine}
      {trustNote}
      {countLine}
    </div>
  );
}
