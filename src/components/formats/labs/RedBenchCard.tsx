"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { RedBenchConfig, RedBinId } from "@/data/schema/reduction-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RedBenchSlip, SLIP_MIME } from "./RedBenchSlip";
import { RedBenchDetail } from "./RedBenchDetail";
import { fill } from "./inv-math";
import { useRedBench } from "./use-red-bench";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

/**
 * Lab 2 · Wak Dolah's direction bench: each slip is a claimed argument (a map between two sets). Sort it
 * into "proves non-enumerable" (a surjection onto a known non-enumerable set, or an injection out of one)
 * or "proves nothing" (the map runs the wrong way, or lacks the property it leans on).
 */
export function RedBenchCard({ config }: { config: RedBenchConfig }) {
  const bench = useRedBench(config.arguments);
  const { state, score, chosen } = bench;
  const drop = (bin: RedBinId) => (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData(SLIP_MIME);
    if (id) bench.place(id, bin);
  };
  const over = (bin: RedBinId) => (e: React.DragEvent) => {
    e.preventDefault();
    bench.setHot(bin);
  };
  const slip = (a: (typeof config.arguments)[number], placed: boolean) => (
    <RedBenchSlip key={a.id} arg={a} chosen={state.chosen === a.id} right={placed ? bench.isRight(a) : null} onChoose={bench.choose} />
  );

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={red.note()}>
        <p className="mb-2 font-semibold text-ink"><RichMathText text={config.rulesTitle} /></p>
        <div className="space-y-1">{map(config.rulesTex, (tex) => <div key={tex} className={red.texBox()}><MathTex tex={tex} /></div>)}</div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.trayLabel}</span>
        <div className={red.tray()}>
          {bench.tray.length === 0 ? <span className={lab.label()}>{config.trayEmpty}</span> : map(bench.tray, (a) => slip(a, false))}
        </div>
        <p className={lab.label({ className: "text-center" })}>{config.dragHint}</p>
      </div>

      <div className={red.layout()}>
        <div className={red.bins()}>
          {map(config.bins, (b) => (
            <div key={b.id} onDragOver={over(b.id)} onDragLeave={() => bench.setHot(null)} onDrop={drop(b.id)} className={red.bin({ tone: b.id, hot: state.hot === b.id })}>
              <p className="text-sm font-bold text-ink"><RichMathText text={b.label} /></p>
              <p className="text-xs text-ink-muted"><RichMathText text={b.note} /></p>
              <div className={red.row()}>{map(bench.inBin(b.id), (a) => slip(a, true))}</div>
            </div>
          ))}
        </div>
        {chosen && (
          <RedBenchDetail config={config} arg={chosen} bin={state.placed[chosen.id] ?? null} right={bench.isRight(chosen)} onPlace={bench.place} onReturn={bench.unplace} />
        )}
      </div>

      <div className={red.row()}>
        <p className={red.verdict({ ok: score.right === score.placed, className: "flex-1" })}>
          <RichMathText text={score.right === score.total ? config.allRightLine : fill(config.scoreLine, score)} />
        </p>
        <button type="button" onClick={bench.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>
    </section>
  );
}
