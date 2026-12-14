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
export function CntComparePanel({ config, bench }: { config: CntCompareConfig; bench: Bench }) {
  const { preset, state, fixed } = bench;
  const told = preset?.infinite;
  const said = verdictLines(config, bench);
  const aLabel = (state.swapped ? preset?.bLabel : preset?.aLabel) ?? "";
  const bLabel = (state.swapped ? preset?.aLabel : preset?.bLabel) ?? "";

  return (
    <div className={cnt.panel()}>
      <p className={lab.label()}><RichMathText text={config.hint} /></p>
      <div className={cnt.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => bench.choose(p.id)} className={lab.toggle({ active: preset?.id === p.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      <div className={cnt.row()}>
        <button type="button" onClick={bench.swap} disabled={fixed} className={lab.toggle({ active: state.swapped, outlined: true })}>
          <ArrowLeftRight className="mr-1 inline h-3.5 w-3.5" />{config.swapLabel}
        </button>
        <button type="button" onClick={bench.clear} disabled={fixed} className={lab.toggle({ outlined: true })}>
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
            fixed={fixed}
            onPickA={bench.pickA}
            onPickB={bench.pickB}
          />
          {!fixed && <p className={lab.label({ className: "text-center" })}>{config.pickHint}</p>}
        </div>
        <div className={cnt.panel()}>
          {told ? (
            <>
              <p className={cnt.step({ tone: "gold" })}><RichMathText text={told.rule} /></p>
              <p className={cnt.verdict({ ok: true })}><RichMathText text={told.verdict} /></p>
              <p className={cnt.note()}><RichMathText text={told.note} /></p>
            </>
          ) : (
            map(said.lines, (line, i) => (
              <p key={i} className={i === 0 ? cnt.step({ tone: said.ok ? "ok" : "warn" }) : cnt.verdict({ ok: said.ok })}>
                <RichMathText text={line} />
              </p>
            ))
          )}
          <p className={cnt.note()}><RichMathText text={config.propertiesNote} /></p>
        </div>
      </div>
    </div>
  );
}
