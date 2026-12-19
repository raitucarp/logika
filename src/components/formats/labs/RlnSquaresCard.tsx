"use client";

import React from "react";
import { ChevronsDown, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { RlnLegend, RlnSquaresConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RlnSquaresSvg } from "./RlnSquaresSvg";
import { RlnSquaresReadout } from "./RlnSquaresReadout";
import { useRlnSquares } from "./use-rln-squares";
import { fill, squareSlots } from "./rln-math";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

function Slider({ label, min, max, value, onChange }: { readonly label: string; readonly min: number; readonly max: number; readonly value: number; readonly onChange: (v: number) => void }) {
  const changeValue = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onChange(Number(target.value));
  return (
    <label className={rln.sliderRow()}>
      <span className={lab.label()}><RichMathText text={label} /></span>
      <input type="range" min={min} max={max} value={value} onChange={changeValue} className={rln.slider()} />
      <span className={rln.value()}>{value}</span>
    </label>
  );
}

const LEGEND_KINDS = ["floor", "panelA", "panelB", "overlap", "uncovered"] as const;

/** The colour key shared by the square picture and the 3D bench. */
export function RlnLegendRow({ legend }: { readonly legend: RlnLegend }) {
  const legendItems = map(LEGEND_KINDS, (kind) => (
    <span key={kind} className={rln.legendItem()}>
      <span className={rln.swatch({ kind })} />
      {legend[kind]}
    </span>
  ));
  return (
    <div className={rln.legend()}>
      {legendItems}
    </div>
  );
}

/**
 * Lab 1 · Ne' Lai's carving board: two square panels of side n in opposite corners of a floor of side m. The overlap
 * (side 2n − m) and the two bare corners (side m − n) always differ by exactly what m² and 2n² differ by, and
 * Tennenbaum's step (m, n) ↦ (2n − m, m − n) walks down to ever smaller boards until it must stop.
 */
export function RlnSquaresCard({ config }: { readonly config: RlnSquaresConfig }) {
  const board = useRlnSquares(config);
  const { now, picture } = board;
  const slots = squareSlots(picture);
  const tags = {
    floor: fill(config.tags.floor, slots),
    panel: fill(config.tags.panel, slots),
    overlap: fill(config.tags.overlap, slots),
    corner: fill(config.tags.corner, slots),
  };

  const presetButtons = map(config.presets, ({ m, n, label }) => {
    const choosePreset = () => board.choose(m, n);
    return (
      <button key={`${m}-${n}`} type="button" onClick={choosePreset} className={lab.toggle({ active: board.start.m === m && board.start.n === n, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const gridNote = picture.m <= 30 ? <p className={text({ leading: "none", className: "text-xs" })}><RichMathText text={config.gridNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.presetsLabel}</span>
        <div className={rln.row()}>
          {presetButtons}
        </div>
      </div>

      <div className="space-y-2">
        <Slider label={config.mLabel} min={config.mRange.min} max={config.mRange.max} value={now.m} onChange={board.setM} />
        <Slider label={config.nLabel} min={1} max={now.m} value={now.n} onChange={board.setN} />
      </div>

      <div className={rln.row()}>
        <button type="button" onClick={board.step} disabled={!board.canStep} className={lab.toggle({ active: board.canStep })}>
          <ChevronsDown className="mr-1 inline h-3.5 w-3.5" />{config.stepLabel}
        </button>
        <button type="button" onClick={board.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <div className={rln.layout()}>
        <div className={rln.panel()}>
          <div className={rln.board()}><RlnSquaresSvg s={picture} tags={tags} /></div>
          <RlnLegendRow legend={config.legend} />
          {gridNote}
        </div>
        <RlnSquaresReadout config={config} picture={picture} trail={board.trail} at={board.at} />
      </div>
    </section>
  );
}
