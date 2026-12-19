"use client";

import React from "react";
import { FastForward, Hash, Minus, Plus, RotateCcw } from "lucide-react";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PalSeatStrip } from "./PalSeatStrip";
import { PalSourceArray } from "./PalSourceArray";
import { PalBenchReadout } from "./PalBenchReadout";
import { usePalBench } from "./use-pal-bench";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

/**
 * Lab 1 · Atuk Umar seats the jalur. Clan 0 takes every other empty seat from the bow, clan 1 every other
 * seat still empty, and so on; the source's array fills beside the canoe, row n holding the 2ⁿ × odd seats.
 */
export function PalBenchCard({ config, names }: { readonly config: PalBenchConfig; readonly names: PalNames }) {
  const bench = usePalBench(config);
  const { count, total, last, clan } = bench;

  const countLess = () => bench.setCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => bench.setCount(Number(target.value));
  const countMore = () => bench.setCount(count + 1);
  const resetCount = () => bench.setCount(0);
  const codeModeLabel = bench.isCodeMode ? config.seatModeLabel : config.codeModeLabel;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <PalSeatStrip config={config} names={names} bySeat={bench.bySeat} count={count} clan={clan} />
      <div className={pal.legend()}>
        <span className={pal.legendItem()}><span className={pal.swatch()} />{config.nextLegend}</span>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</span>
        <div className={pal.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={countLess} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={0} max={total} value={count} onChange={changeCount} className={pal.slider()} aria-label={config.countLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={countMore} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className={pal.row()}>
          <span className={pal.value()}>{count}</span>
          <button type="button" onClick={bench.nextClan} disabled={count >= total} className={lab.toggle({ active: true })}>
            <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.clanLabel}
          </button>
          <button type="button" onClick={resetCount} className={lab.toggle({ outlined: true })}>
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
          </button>
          <button type="button" onClick={bench.toggleCode} className={lab.toggle({ active: bench.isCodeMode, outlined: true })}>
            <Hash className="mr-1 inline h-3.5 w-3.5" />{codeModeLabel}
          </button>
        </div>
      </div>
      <div className={pal.texBox()}><MathTex tex={names.formulaTex} /></div>

      <div className={pal.layout()}>
        <div className={pal.panel()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.arrayTitle}</span>
          <PalSourceArray config={config} names={names} bySeat={bench.bySeat} count={count} isCodeMode={bench.isCodeMode} lit={last?.n ?? clan} />
        </div>
        <div className={pal.panel()}>
          <PalBenchReadout config={config} names={names} plan={bench.plan} count={count} last={last} clan={clan} upcoming={bench.upcoming} />
        </div>
      </div>
    </section>
  );
}
