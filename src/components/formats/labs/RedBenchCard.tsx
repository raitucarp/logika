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
export function RedBenchCard({ config }: { readonly config: RedBenchConfig }) {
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
  const slip = (a: (typeof config.arguments)[number], isPlaced: boolean) => {
    const isSlipRight = isPlaced ? bench.isRight(a) : null;
    return (
      <RedBenchSlip key={a.id} arg={a} isChosen={state.chosen === a.id} isRight={isSlipRight} onChoose={bench.choose} />
    );
  };

  const ruleLines = map(config.rulesTex, (tex) => <div key={tex} className={red.texBox()}><MathTex tex={tex} /></div>);
  const traySlips = bench.tray.length === 0 ? <span className={lab.label()}>{config.trayEmpty}</span> : map(bench.tray, (a) => slip(a, false));
  const binBoxes = map(config.bins, ({ id, label, note }) => {
    const clearHot = () => bench.setHot(null);
    const binSlips = map(bench.inBin(id), (a) => slip(a, true));
    return (
      <div key={id} onDragOver={over(id)} onDragLeave={clearHot} onDrop={drop(id)} className={red.bin({ tone: id, hot: state.hot === id })}>
        <p className="text-sm font-bold text-ink"><RichMathText text={label} /></p>
        <p className="text-xs text-ink-muted"><RichMathText text={note} /></p>
        <div className={red.row()}>{binSlips}</div>
      </div>
    );
  });
  const chosenDetail = chosen ? <RedBenchDetail config={config} arg={chosen} bin={state.placed[chosen.id] ?? null} isRight={bench.isRight(chosen)} onPlace={bench.place} onReturn={bench.unplace} /> : null;
  const scoreText = score.right === score.total ? config.allRightLine : fill(config.scoreLine, score);
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={red.note()}>
        <p className="mb-2 font-semibold text-ink"><RichMathText text={config.rulesTitle} /></p>
        <div className="space-y-1">{ruleLines}</div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.trayLabel}</span>
        <div className={red.tray()}>
          {traySlips}
        </div>
        <p className={lab.label({ className: "text-center" })}>{config.dragHint}</p>
      </div>

      <div className={red.layout()}>
        <div className={red.bins()}>
          {binBoxes}
        </div>
        {chosenDetail}
      </div>

      <div className={red.row()}>
        <p className={red.verdict({ ok: score.right === score.placed, className: "flex-1" })}>
          <RichMathText text={scoreText} />
        </p>
        <button type="button" onClick={bench.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>
    </section>
  );
}
