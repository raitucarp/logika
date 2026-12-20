"use client";

import React from "react";
import { ChevronsDown, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { RlnLegend, RlnSquaresConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RlnSquaresSvg } from "./RlnSquaresSvg";
import { RlnSquaresReadout } from "./RlnSquaresReadout";
import { useRlnSquares } from "./use-rln-squares";
import { fill, squareSlots, type Squares } from "./rln-math";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

function Slider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly value: number;
  readonly onChange: (v: number) => void;
}) {
  const changeValue = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onChange(Number(target.value));
  return (
    <label className={rln.sliderRow()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <input type={RANGE_TYPE} min={min} max={max} value={value} onChange={changeValue} className={rln.slider()} />
      <span className={rln.value()}>{value}</span>
    </label>
  );
}

const LEGEND_KINDS = ["floor", "panelA", "panelB", "overlap", "uncovered"] as const;

/** The colour key shared by the square picture and the 3D bench. */
export function RlnLegendRow({ legend }: { readonly legend: RlnLegend }) {
  const legendItems = map(LEGEND_KINDS, (kind) => (
    <LegendItem key={kind} className={rln.legendItem()} swatch={rln.swatch({ kind })} label={legend[kind]} />
  ));
  return <div className={rln.legend()}>{legendItems}</div>;
}

const RLN_SQUARES_CARD = {
  gridNote: { className: text({ leading: "none", className: "text-xs" }) },
  nSlider: { min: 1 },
} as const;

interface SquaresBoardProps {
  readonly config: RlnSquaresConfig;
  readonly picture: Squares;
}

/** The squares laid out, with the meaning of their colours. */
function SquaresBoard({ config, picture }: SquaresBoardProps) {
  const slots = squareSlots(picture);
  const tags = {
    floor: fill(config.tags.floor, slots),
    panel: fill(config.tags.panel, slots),
    overlap: fill(config.tags.overlap, slots),
    corner: fill(config.tags.corner, slots),
  };
  const gridNote = picture.m <= 30 ? <RichLine className={RLN_SQUARES_CARD.gridNote.className} text={config.gridNote} /> : null;
  return (
    <div className={rln.panel()}>
      <div className={rln.board()}>
        <RlnSquaresSvg s={picture} tags={tags} />
      </div>
      <RlnLegendRow legend={config.legend} />
      {gridNote}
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

  const presetButtons = map(config.presets, ({ m, n, label }) => {
    const choosePreset = () => board.choose(m, n);
    const startButtonKey = `${m}-${n}`;
    const startButtonClassName = lab.toggle({ active: board.start.m === m && board.start.n === n, outlined: true });
    return (
      <button key={startButtonKey} type={BUTTON_TYPE} onClick={choosePreset} className={startButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={LAB_STACKS.regular} label={config.presetsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={rln.row()}>{presetButtons}</div>
      </LabelledRow>

      <div className={LAB_STACKS.regular}>
        <Slider label={config.mLabel} min={config.mRange.min} max={config.mRange.max} value={now.m} onChange={board.setM} />
        <Slider label={config.nLabel} {...RLN_SQUARES_CARD.nSlider} max={now.m} value={now.n} onChange={board.setN} />
      </div>

      <div className={rln.row()}>
        <LabAction
          icon={ChevronsDown}
          label={config.stepLabel}
          onClick={board.step}
          disabled={!board.canStep}
          className={lab.toggle({ active: board.canStep })}
        />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={board.reset} />
      </div>

      <div className={rln.layout()}>
        <SquaresBoard config={config} picture={picture} />
        <RlnSquaresReadout config={config} picture={picture} trail={board.trail} at={board.at} />
      </div>
    </LabCard>
  );
}
