"use client";

import React from "react";
import { ArrowLeftRight, Eraser } from "lucide-react";
import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntCompareConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CntArrowSvg } from "./CntArrowSvg";
import { fill } from "./inv-math";
import type { useCntBench } from "./use-cnt-bench";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";
import type { CntPairPreset } from "@/data/schema/cantor-lab-bench";

type Bench = ReturnType<typeof useCntBench>;

/** The verdict of the drawn arrows (finite sets), as the lines to show and whether they prove A ⪯ B. */
function verdictLines(config: CntCompareConfig, bench: Bench) {
  const { report, verdict, crowded } = bench.report;
  const sizes = { a: bench.a.length, b: bench.b.length };
  return match(verdict)
    .with("tooMany", () => ({ ok: false, lines: [fill(config.tooManyLine, sizes)] }))
    .with("many", () => ({ ok: false, lines: [fill(config.manyLine, { who: join(report.many, ", ") })] }))
    .with("missing", () => ({ ok: false, lines: [fill(config.missingLine, { who: join(report.missing, ", ") })] }))
    .with("crowded", () => ({ ok: false, lines: [fill(config.crowdedLine, { who: join(crowded, ", ") })] }))
    .with("equal", () => ({ ok: true, lines: [config.injectionLine, fill(config.equalLine, sizes)] }))
    .with("smaller", () => ({ ok: true, lines: [config.injectionLine, fill(config.smallerLine, sizes)] }))
    .exhaustive();
}

const CNT_COMPARE_PANEL = {
  goldStep: { className: cnt.step({ tone: "gold" }) },
  okVerdict: { className: cnt.verdict({ ok: true }) },
} as const;

interface ArrowBoardProps {
  readonly state: Bench["state"];
  readonly preset: CntPairPreset;
  readonly isFixed: boolean;
  readonly config: CntCompareConfig;
  readonly bench: Bench;
}

/** The two sets and the arrows drawn between them. */
function ArrowBoard({ state, preset, isFixed, config, bench }: ArrowBoardProps) {
  const aLabel = (state.isSwapped ? preset?.bLabel : preset?.aLabel) ?? "";
  const bLabel = (state.isSwapped ? preset?.aLabel : preset?.bLabel) ?? "";
  const pickHint = !isFixed ? <p className={LAB_LOOKS.centredLabel}>{config.pickHint}</p> : null;
  return (
    <div className={cnt.panel()}>
      <CntArrowSvg
        a={bench.a}
        b={bench.b}
        arrows={state.arrows}
        aLabel={aLabel}
        bLabel={bLabel}
        many={bench.report.report.many}
        crowded={bench.report.crowded}
        reached={bench.report.report.range}
        picked={state.picked}
        isFixed={isFixed}
        onPickA={bench.pickA}
        onPickB={bench.pickB}
      />
      {pickHint}
    </div>
  );
}

/**
 * Babe Sanip's comparing bench: pick a member of A, then a member of B, to draw an arrow. An injection shows
 * A ⪯ B; swapping the sets tests whether ⪯ turns round; infinite sets come with fixed arrows and a told verdict.
 */
export function CntComparePanel({ config, bench }: { readonly config: CntCompareConfig; readonly bench: Bench }) {
  const { preset, state, isFixed } = bench;
  const told = preset?.infinite;
  const said = verdictLines(config, bench);

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => bench.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: preset?.id === id })}>
        <RichMathText text={label} />
      </button>
    );
  });

  const verdictBody = told ? (
    <>
      <RichLine className={CNT_COMPARE_PANEL.goldStep.className} text={told.rule} />
      <RichLine className={CNT_COMPARE_PANEL.okVerdict.className} text={told.verdict} />
      <RichLine className={cnt.note()} text={told.note} />
    </>
  ) : (
    map(said.lines, (line, i) => {
      const lineClassName = i === 0 ? cnt.step({ tone: said.ok ? "ok" : "warn" }) : cnt.verdict({ ok: said.ok });
      return <RichLine key={i} className={lineClassName} text={line} />;
    })
  );
  const swapButtonClassName = lab.toggle({ active: state.isSwapped, outlined: true });
  return (
    <div className={cnt.panel()}>
      <RichLine className={lab.label()} text={config.hint} />
      <LabelledRow className={cnt.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <div className={cnt.row()}>
        <LabAction icon={ArrowLeftRight} label={config.swapLabel} onClick={bench.swap} disabled={isFixed} className={swapButtonClassName} />
        <LabAction icon={Eraser} label={config.clearLabel} onClick={bench.clear} disabled={isFixed} />
      </div>
      <div className={cnt.layout()}>
        <ArrowBoard state={state} preset={preset} isFixed={isFixed} config={config} bench={bench} />
        <div className={cnt.panel()}>
          {verdictBody}
          <RichLine className={cnt.note()} text={config.propertiesNote} />
        </div>
      </div>
    </div>
  );
}
