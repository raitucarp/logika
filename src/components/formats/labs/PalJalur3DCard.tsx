"use client";

import React from "react";
import { Drum, Minus, Plus, RotateCcw } from "lucide-react";
import type { PalJalurConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PalJalur3D } from "./PalJalur3D";
import { PalJalurReadout } from "./PalJalurReadout";
import { sitterAt } from "./pal-math";
import { usePalJalur } from "./use-pal-jalur";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

/** Lab 3 · the jalur in 3D: Sari calls a seat and its rower stands; under j = 2ⁿ3ᵐ many seats stay empty. */
export function PalJalur3DCard({ config, names }: { readonly config: PalJalurConfig; readonly names: PalNames }) {
  const jalur = usePalJalur(config);
  const { state } = jalur;
  const sitter = state.called === null ? null : sitterAt(state.mode, state.called);
  const tag = state.called === null ? null : `${config.calledPrefix} ${state.called} · ${sitter ? `⟨${sitter.n}, ${sitter.m}⟩` : config.emptyTag}`;

  const showH = () => jalur.setMode("h");
  const showJ = () => jalur.setMode("j");
  const previousSeat = () => jalur.setSeat(state.seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => jalur.setSeat(Number(target.value));
  const nextSeat = () => jalur.setSeat(state.seat + 1);
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pal.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={showH} className={lab.segmentItem({ active: state.mode === "h" })}>
            <RichMathText text={config.hModeLabel} />
          </button>
          <button type="button" onClick={showJ} className={lab.segmentItem({ active: state.mode === "j" })}>
            <RichMathText text={config.jModeLabel} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.seatLabel}</span>
        <div className={pal.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={previousSeat} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={1} max={config.seats} value={state.seat} onChange={changeSeat} className={pal.slider()} aria-label={config.seatLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={nextSeat} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className={pal.row()}>
          <span className={pal.value()}>{state.seat}</span>
          <button type="button" onClick={jalur.call} className={lab.toggle({ active: true })}>
            <Drum className="mr-1 inline h-3.5 w-3.5" />{config.callLabel}
          </button>
          <button type="button" onClick={jalur.sitAll} className={lab.toggle({ outlined: true })}>
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.sitLabel}
          </button>
        </div>
      </div>

      <PalJalur3D seats={config.seats} view={jalur.view} hint={config.stageHint} tag={tag} onPick={jalur.pick} />

      <PalJalurReadout config={config} names={names} mode={state.mode} called={state.called} />
    </section>
  );
}
