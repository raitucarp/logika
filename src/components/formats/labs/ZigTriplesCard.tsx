"use client";

import React, { useMemo, useState } from "react";
import { PiPauseBold, PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import type { ZigTriplesConfiguration } from "@/data/schema/zigzag-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { ZigStepper } from "./ZigStepper";
import { ZigTriples3D } from "./ZigTriples3D";
import { ZigTriplesReadout } from "./ZigTriplesReadout";
import { useZigPlay } from "./use-zig-play";
import { fillSlots, panText, triangle, tripleCode, tripleRow, zigPan, type Triple } from "./zig-math";
import { LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

const ZIG_TRIPLES_CARD_STEP_SLIDER = {
  type: RANGE_TYPE,
  min: 0,
  className: zig.slider({ className: "max-w-60" }),
} as const;

interface ZigTriplesCardProps {
  readonly configuration: ZigTriplesConfiguration;
}

interface Cell {
  readonly row: number;
  readonly layer: number;
}

/** Lab 3 · triples in 3D: label the rows of a new field by the pairs in zig-zag order and the columns by k, then zig-zag again. */
export function ZigTriplesCard({ configuration }: ZigTriplesCardProps) {
  const { rows, columns } = configuration;
  const play = useZigPlay(triangle(Math.min(rows, columns)), 0, 520);
  const [triple, setTriple] = useState<Triple>(configuration.start);
  const row = tripleRow(triple);
  const isInView = row < rows && triple.third < columns;
  const view = useMemo(
    () => ({ rows, columns, count: play.steps, pick: isInView ? { row, column: triple.third } : null }),
    [rows, columns, play.steps, isInView, row, triple.third]
  );
  const tag = fillSlots(configuration.tagTemplate, {
    triple: `⟨${panText(triple.pair)}, ${triple.third}⟩`,
    code: tripleCode(triple),
  });
  const max = Math.max(rows, columns) - 1;

  const changeRow = (pairRow: number) => setTriple({ ...triple, pair: { ...triple.pair, row: pairRow } });
  const changeColumn = (pairColumn: number) => setTriple({ ...triple, pair: { ...triple.pair, column: pairColumn } });
  const changeLayer = (layer: number) => setTriple({ ...triple, third: layer });
  const playIcon = play.isRunning ? (
    <PiPauseBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiPlayBold className={LAB_LOOKS.leadingIcon} />
  );
  const restartSteps = () => play.setSteps(0);
  const changeSteps = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    play.setSteps(Number(target.value));
  const pickTriple = (cell: Cell) => setTriple({ pair: zigPan(cell.row), third: cell.layer });
  const playButtonClassName = lab.toggle({ active: play.isRunning, outlined: true });
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={zig.row()}>
        <ZigStepper label={configuration.pairRowLabel} value={triple.pair.row} max={max} onChange={changeRow} />
        <ZigStepper
          label={configuration.pairColumnLabel}
          value={triple.pair.column}
          max={max}
          onChange={changeColumn}
        />
        <ZigStepper label={configuration.columnLabel} value={triple.third} max={max} onChange={changeLayer} />
      </div>
      <div className={zig.row()}>
        <button type={BUTTON_TYPE} onClick={play.toggle} className={playButtonClassName}>
          {playIcon}
          {configuration.playLabel}
        </button>
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={restartSteps} />
        <span className={lab.label()}>{configuration.heapsLabel}</span>
        <input
          {...ZIG_TRIPLES_CARD_STEP_SLIDER}
          max={triangle(Math.min(rows, columns))}
          value={play.steps}
          onChange={changeSteps}
          aria-label={configuration.heapsLabel}
        />
      </div>

      <ZigTriples3D view={view} hint={configuration.stageHint} tag={tag} onPick={pickTriple} />
      <ZigTriplesReadout configuration={configuration} triple={triple} count={play.steps} />
    </LabCard>
  );
}
