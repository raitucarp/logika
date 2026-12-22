"use client";

import { PiCaretDoubleDownBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RealLineFloor } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RealLineSquaresSvg } from "./RealLineSquaresSvg";
import { RealLineSquaresReadout } from "./RealLineSquaresReadout";
import { useRealLineSquares } from "./use-real-line-squares";
import { fill, squareSlots } from "./real-line-math";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { realLine } from "./RealLineLabs.styles";
import type {
  Kind,
  RealLineLegendRowProps,
  RealLineSquaresCardProps,
  SquaresBoardProps,
} from "./real-line-squares-card-types";
import { REAL_LINE_SQUARES_CARD, Slider } from "./real-line-squares-card-parts";

const LEGEND_KINDS = ["floor", "firstPanel", "secondPanel", "overlap", "uncovered"] as const;

/** The colour key shared by the square picture and the 3D bench. */
export function RealLineLegendRow({ legend }: RealLineLegendRowProps) {
  const renderLegendItem = (kind: Kind) => (
    <LegendItem key={kind} className={realLine.legendItem()} swatch={realLine.swatch({ kind })} label={legend[kind]} />
  );
  const legendItems = map(LEGEND_KINDS, renderLegendItem);
  return <div className={realLine.legend()}>{legendItems}</div>;
}

/** The squares laid out, with the meaning of their colours. */
function SquaresBoard({ configuration, picture }: SquaresBoardProps) {
  const slots = squareSlots(picture);
  const tags = {
    floor: fill(configuration.tags.floor, slots),
    panel: fill(configuration.tags.panel, slots),
    overlap: fill(configuration.tags.overlap, slots),
    corner: fill(configuration.tags.corner, slots),
  };
  const gridNote =
    picture.floorSide <= 30 ? (
      <RichLine className={REAL_LINE_SQUARES_CARD.gridNote.className} text={configuration.gridNote} />
    ) : null;
  return (
    <div className={realLine.panel()}>
      <div className={realLine.board()}>
        <RealLineSquaresSvg squares={picture} tags={tags} />
      </div>
      <RealLineLegendRow legend={configuration.legend} />
      {gridNote}
    </div>
  );
}

/**
 * Lab 1 · Ne' Lai's carving board: two square panels of side n in opposite corners of a floor of side m. The overlap
 * (side 2n − m) and the two bare corners (side m − n) always differ by exactly what m² and 2n² differ by, and
 * Tennenbaum's step (m, n) ↦ (2n − m, m − n) walks down to ever smaller boards until it must stop.
 */
export function RealLineSquaresCard({ configuration }: RealLineSquaresCardProps) {
  const board = useRealLineSquares(configuration);
  const { now, picture } = board;
  const renderPresetButton = ({ floorSide, panelSide, label }: RealLineFloor) => {
    const choosePreset = () => board.choose(floorSide, panelSide);
    const startButtonKey = `${floorSide}-${panelSide}`;
    const startButtonClassName = lab.toggle({
      active: board.start.floorSide === floorSide && board.start.panelSide === panelSide,
      outlined: true,
    });
    return (
      <button key={startButtonKey} type={BUTTON_TYPE} onClick={choosePreset} className={startButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.presetsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={realLine.row()}>{presetButtons}</div>
      </LabelledRow>

      <div className={LAB_STACKS.regular}>
        <Slider
          label={configuration.floorSideLabel}
          min={configuration.floorSideRange.min}
          max={configuration.floorSideRange.max}
          value={now.floorSide}
          onChange={board.setFloorSide}
        />
        <Slider
          label={configuration.panelSideLabel}
          {...REAL_LINE_SQUARES_CARD.panelSlider}
          max={now.floorSide}
          value={now.panelSide}
          onChange={board.setPanelSide}
        />
      </div>

      <div className={realLine.row()}>
        <LabAction
          icon={PiCaretDoubleDownBold}
          label={configuration.stepLabel}
          onClick={board.step}
          disabled={!board.canStep}
          className={lab.toggle({ active: board.canStep })}
        />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={board.reset} />
      </div>

      <div className={realLine.layout()}>
        <SquaresBoard configuration={configuration} picture={picture} />
        <RealLineSquaresReadout configuration={configuration} picture={picture} trail={board.trail} at={board.at} />
      </div>
    </LabCard>
  );
}
