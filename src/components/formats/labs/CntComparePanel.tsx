"use client";

import React from "react";
import { ArrowLeftRight, Eraser } from "lucide-react";
import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CntCompareConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { CntArrowSvg } from "./CntArrowSvg";
import { fill } from "./inv-math";
import type { useCntBench } from "./use-cnt-bench";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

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

/**
 * Babe Sanip's comparing bench: pick a member of A, then a member of B, to draw an arrow. An injection shows
 * A ⪯ B; swapping the sets tests whether ⪯ turns round; infinite sets come with fixed arrows and a told verdict.
 */
export function CntComparePanel({ config, bench }: { readonly config: CntCompareConfig; readonly bench: Bench }) {
  const { preset, state, isFixed } = bench;
  const told = preset?.infinite;
  const said = verdictLines(config, bench);
  const aLabel = (state.isSwapped ? preset?.bLabel : preset?.aLabel) ?? "";
  const bLabel = (state.isSwapped ? preset?.aLabel : preset?.bLabel) ?? "";

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => bench.choose(id);
    return (
      <button key={id} type="button" onClick={choosePreset} className={lab.toggle({ active: preset?.id === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const pickHint = !isFixed ? <p className={lab.label({ className: "text-center" })}>{config.pickHint}</p> : null;
  const verdictBody = told ? (
    <>
      <p className={cnt.step({ tone: "gold" })}><RichMathText text={told.rule} /></p>
      <p className={cnt.verdict({ ok: true })}><RichMathText text={told.verdict} /></p>
      <p className={cnt.note()}><RichMathText text={told.note} /></p>
    </>
  ) : (
    map(said.lines, (line, i) => {
      const lineClassName = i === 0 ? cnt.step({ tone: said.ok ? "ok" : "warn" }) : cnt.verdict({ ok: said.ok });
      return (
        <p key={i} className={lineClassName}>
          <RichMathText text={line} />
        </p>
      );
    })
  );
  return (
    <div className={cnt.panel()}>
      <p className={lab.label()}><RichMathText text={config.hint} /></p>
      <div className={cnt.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
      </div>
      <div className={cnt.row()}>
        <button type="button" onClick={bench.swap} disabled={isFixed} className={lab.toggle({ active: state.isSwapped, outlined: true })}>
          <ArrowLeftRight className="mr-1 inline h-3.5 w-3.5" />{config.swapLabel}
        </button>
        <button type="button" onClick={bench.clear} disabled={isFixed} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      <div className={cnt.layout()}>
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
        <div className={cnt.panel()}>
          {verdictBody}
          <p className={cnt.note()}><RichMathText text={config.propertiesNote} /></p>
        </div>
      </div>
    </div>
  );
}
